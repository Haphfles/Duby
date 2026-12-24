// The meeting place for Dublin in miniature. It keeps nothing: it passes on where each gull is,
// decides who holds the DART, the drone and the clockwork, and remembers how well the bonfire is burning.
import { DurableObject } from 'cloudflare:workers';

const FULL = 30, ISLANDS = 20, TICK = 100, STATE = 16;

export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname !== '/fly') return new Response('The gulls are out. Join them from the island.\n');
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only\n', { status: 426 });
    const from = req.headers.get('Origin') ?? 'null', ok = (env.SITES ?? '').split(',').map(s => s.trim()).filter(Boolean);
    if (from !== 'null' && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(from) && !ok.includes(from)) return new Response('Not from here\n', { status: 403 });
    // everyone on the first island that has room
    for (let i = 1; i <= ISLANDS; i++) { const r = await env.ISLAND.get(env.ISLAND.idFromName('dublin-' + i)).fetch(req); if (r.status !== 409) return r; }
    return new Response('Every island is full\n', { status: 503 });
  },
};

export class Island extends DurableObject {
  gulls = new Map(); // seat number -> { ws, state, phone, asleep, ... }
  host = 0; driver = 0; pilot = 0; drone = null; fire = { k: 1, out: 0, at: Date.now() }; last = 0; timer = 0; dirty = new Set();

  fetch(req) {
    const ip = req.headers.get('CF-Connecting-IP') ?? '';
    if (this.gulls.size >= FULL || (ip && [...this.gulls.values()].filter(g => g.ip === ip).length >= 25)) return new Response(null, { status: 409 });
    const [mine, theirs] = Object.values(new WebSocketPair()).reverse(); mine.accept(); mine.binaryType = 'arraybuffer';
    let id = 1; while (this.gulls.has(id)) id++;
    const g = { id, ws: mine, ip, state: null, phone: new URL(req.url).searchParams.has('phone'), asleep: false, since: Date.now(), beat: Date.now(), n: 0, sec: 0 };
    this.gulls.set(id, g);
    const bye = () => this.leave(g);
    mine.addEventListener('message', e => { try { this.hear(g, e.data); } catch { /* nonsense is ignored */ } }); mine.addEventListener('close', bye); mine.addEventListener('error', bye);
    this.elect(); this.burn();
    this.tell(g, { t: 'hi', id, here: [...this.gulls.keys()].filter(k => k !== id), host: this.host, driver: this.driver, pilot: this.pilot, drone: this.drone, fire: this.embers() });
    const old = [...this.gulls.values()].filter(o => o !== g && o.state); if (old.length) this.push(g, this.pack(old));
    this.all({ t: 'in', id }, id);
    return new Response(null, { status: 101, webSocket: theirs });
  }

  leave(g) { if (this.gulls.get(g.id) !== g) return; this.gulls.delete(g.id); this.dirty.delete(g.id); if (this.driver === g.id) this.driver = 0; if (this.pilot === g.id) this.pilot = 0; this.all({ t: 'out', id: g.id }); this.elect(true); }
  // one browser runs the traffic and the timetable for everybody: a computer if there is one, whoever has been here longest
  elect(force) { const up = [...this.gulls.values()].filter(g => !g.asleep), now = this.gulls.get(this.host); if (now && !now.asleep && !(now.phone && up.some(g => !g.phone)) && !force) return; const best = now && !now.asleep && !now.phone ? now : up.sort((a, b) => a.phone - b.phone || a.since - b.since)[0]; this.host = best?.id ?? 0; this.roles(); }
  roles() { this.all({ t: 'r', host: this.host, driver: this.driver, pilot: this.pilot }); }

  hear(g, d) {
    const now = Date.now(); if (now - g.sec > 1000) { g.sec = now; g.n = 0; } if (++g.n > 90) { if (g.n > 400) g.ws.close(1008, 'Too much squawking'); return; }
    if (typeof d !== 'string') {
      const b = new Uint8Array(d); if (b[0] === 1 && b.length === STATE + 1) { g.state = b.slice(1); this.dirty.add(g.id); this.flush(); }
      else if (b[0] === 2 && b.length <= 64 && g.id === (this.driver || this.host)) this.relay(d, g.id);
      else if (b[0] === 3 && b.length <= 1200 && g.id === this.host) { this.relay(d, g.id); }
      return;
    }
    if (d.length > 300) return; const m = JSON.parse(d);
    if (m.t === 'zz') { g.asleep = !!m.on; this.elect(); }
    else if (m.t === 'drive') { if (m.on ? !this.driver : this.driver === g.id) this.driver = m.on ? g.id : 0; this.roles(); }
    else if (m.t === 'pilot') { if (m.on ? !this.pilot : this.pilot === g.id) { this.pilot = m.on ? g.id : 0; if (!m.on && Array.isArray(m.p) && m.p.length === 4 && m.p.every(v => Number.isFinite(v) && Math.abs(v) < 700)) { this.drone = m.p; this.all({ t: 'drone', p: m.p }, g.id); } } this.roles(); }
    else if (m.t === 'f') { this.burn(); const f = this.fire; if (f.out) return; f.k -= Math.min(.6, Math.max(0, +m.n || 0)); const by = f.k <= 0 ? g.id : 0; if (by) { f.k = 0; f.out = now + 80000; } this.all({ t: 'f', ...this.embers(), by }); }
    else if (m.t === 'q') this.all({ t: 'q', id: g.id }, g.id);
    else if (m.t === 'p') this.all({ t: 'p', id: g.id, s: Math.min(1.2, Math.max(.2, +m.s || .6)), h: m.h ? 1 : 0 }, g.id);
    else if (m.t === 'g') { const o = this.gulls.get(m.to); if (o && o !== g) this.all({ t: 'g', id: g.id, to: o.id }, g.id); }
  }

  // the fire picks up again by itself, and is lit again eighty seconds after it goes out
  burn() { const f = this.fire, now = Date.now(); if (f.out && now >= f.out) { f.k = .06; f.at = f.out; f.out = 0; } if (!f.out) f.k = Math.min(1, f.k + (now - f.at) / 1000 * (f.k < .5 ? .05 : .025)); f.at = now; }
  embers() { return { k: +this.fire.k.toFixed(3), out: this.fire.out ? Math.max(.1, (this.fire.out - Date.now()) / 1000) : 0 }; }

  // positions go out together, ten times a second at most
  flush() { const wait = this.last + TICK - Date.now(); if (wait > 0) { this.timer ||= setTimeout(() => { this.timer = 0; this.flush(); }, wait); return; } this.last = Date.now(); const l = [...this.dirty].map(id => this.gulls.get(id)).filter(Boolean); this.dirty.clear(); if (this.gulls.size < 2 || !l.length) return; const b = this.pack(l); for (const g of this.gulls.values()) this.push(g, b); }
  pack(l) { const b = new Uint8Array(1 + l.length * (STATE + 1)); b[0] = 9; l.forEach((g, i) => { b[1 + i * (STATE + 1)] = g.id; b.set(g.state, 2 + i * (STATE + 1)); }); return b; }
  push(g, b) { try { g.ws.send(b); } catch { this.leave(g); } }
  relay(b, not) { for (const g of this.gulls.values()) if (g.id !== not) this.push(g, b); }
  tell(g, m) { this.push(g, JSON.stringify(m)); }
  all(m, not) { const s = JSON.stringify(m); for (const g of [...this.gulls.values()]) if (g.id !== not) this.push(g, s); }
}
