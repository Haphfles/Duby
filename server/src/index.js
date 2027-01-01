// The meeting place for Dublin in miniature. It keeps nothing: it passes on where each gull is,
// decides who holds the DART, the drone and the clockwork, and remembers how well the bonfire is burning.
import { weather } from './weather.js';
import { DurableObject } from 'cloudflare:workers';
import * as rules from './rules.js';
import { house } from './house.js';

const FULL = 30, ISLANDS = 20, WEEK = 7 * 864e5, MONTH = 30 * 864e5, SPOTS = ['bridge', 'hill', 'sea', 'light', 'mill', 'stack'], TICK = 100, STATE = 16;
const NAMES = ['Fionnuala', 'Cian', 'Aoife', 'Oisín', 'Saoirse', 'Dara', 'Niamh', 'Tadhg', 'Róisín', 'Fionn', 'Ciara', 'Senan', 'Gráinne', 'Cormac', 'Orla', 'Conor', 'Sinéad', 'Declan', 'Maeve', 'Eoin', 'Bríd', 'Ronan', 'Deirdre', 'Lorcan', 'Caoimhe', 'Donal', 'Eimear', 'Páidí', 'Nuala', 'Colm'];

// Names: letters, a few digits, fourteen at most, and nothing you would not say to a child. The list is scrambled so nobody has to read it
const rot = s => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97));
const NEVER = rot('shpx fuvg phag avttre avttn snttbg sntbg xvxr jrgonpx puvax cnxv ergneq encvfg uvgyre anmv cbea cravf intvan qvyqb juber fyhg ovgpu onfgneq jnax wvmm chffl crqb cnrqb genaal fcnfgvp pnenyub ohprgn ivnqb chgn cbeen sbqn cvebpn kbkbgn phmnb neebzonqb cvxrl').split(' '), WORDS = new Set(rot('nff nefr pbpx qvpx gvg gvgf phz snt fcvp pbba encr nany xxx ph tbbx qlxr xanpxre vfvf').split(' '));
function proper(raw) {
  const name = String(raw ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} '’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim();
  if (!/\p{L}{2}/u.test(name) || (name.match(/\p{N}/gu) ?? []).length > 3) return null;
  const plain = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[013457]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' })[c]), solid = plain.replace(/[^a-z]/g, ''), once = s => s.replace(/(.)\1+/g, '$1');
  if (NEVER.some(w => solid.includes(w) || once(solid).includes(once(w)))) return null;
  return WORDS.has(solid) || plain.split(/[^a-z]+/).some(w => WORDS.has(w)) ? null : name;
}

const digest = async key => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)))].map(b => b.toString(16).padStart(2, '0')).join('');

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url); if (pathname === '/here.svg' || pathname === '/house.svg') return new Response('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>', { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'no-store' } }); // the old address asks whether this one is up
    if (pathname === '/keep' && req.method === 'POST') { const k = (await req.text()).slice(0, 80), ok = /^[\w-]{16,64}$/.test(k); return new Response('', { status: ok ? 200 : 400, headers: ok ? { 'set-cookie': `gull=${k}; Path=/; Max-Age=34560000; Secure; SameSite=Lax` } : {} }); }
    // a shirt somebody drew: handed in by whoever drew it, and shown to others once the keeper has said yes
    if (pathname === '/design' && req.method === 'POST') { const H = { 'access-control-allow-origin': '*' }; if (+(req.headers.get('content-length') ?? 1e9) > 7e5) return new Response('', { status: 413, headers: H }); try { const { key, front, back } = JSON.parse(await req.text()); return new Response('', { status: await env.TOWN.get(env.TOWN.idFromName('dublin')).design(await digest(String(key)), front, back) ? 200 : 403, headers: H }); } catch { return new Response('', { status: 400, headers: H }); } }
    if (/^\/design\/[0-9a-f]{12}$/.test(pathname)) { const d = await env.TOWN.get(env.TOWN.idFromName('dublin')).drawn(pathname.slice(8)); return Response.json(d, { headers: { 'access-control-allow-origin': '*', 'cache-control': 'no-store' } }); }
    if (pathname === '/weather') return weather(req);
    if (pathname === '/scene') return new Response(JSON.stringify(await env.TOWN.get(env.TOWN.idFromName('dublin')).scene()), { headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'no-store' } });
    // the type apps, shown on the computers of the island as part of the same site, so the gull can see what you point at
    if (pathname.startsWith('/Typp/') && req.method === 'GET') { const r = await fetch('https://haphfles.github.io' + pathname + new URL(req.url).search, { cf: { cacheTtl: 300 } }); return new Response(r.body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') ?? 'application/octet-stream', 'cache-control': 'public, max-age=300' } }); }
    if (pathname !== '/fly') return (await house(req, env)) ?? new Response('The gulls are out. Join them from the island.\n');
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only\n', { status: 426 });
    const from = req.headers.get('Origin') ?? 'null', ok = (env.SITES ?? '').split(',').map(s => s.trim()).filter(Boolean);
    if (from !== 'null' && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(from) && !ok.includes(from)) return new Response('Not from here\n', { status: 403 });
    // everyone on the first island that has room
    for (let i = 1; i <= ISLANDS; i++) { const r = await env.ISLAND.get(env.ISLAND.idFromName('dublin-' + i)).fetch(req); if (r.status !== 409) return r; }
    return new Response('Every island is full\n', { status: 503 });
  },
};

// The register: one line for every gull, with its name and where it built its nest.
// A gull is known by a random key its browser keeps, and only a digest of that is stored here
export class Town extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.sql = ctx.storage.sql; this.sql.exec('CREATE TABLE IF NOT EXISTS gulls (id TEXT PRIMARY KEY, name TEXT, hue INTEGER, x REAL, y REAL, z REAL, a REAL, seen INTEGER)'); if (!this.sql.exec('PRAGMA table_info(gulls)').toArray().some(c => c.name === 'data')) this.sql.exec('ALTER TABLE gulls ADD COLUMN data TEXT'); if (!this.sql.exec('PRAGMA table_info(gulls)').toArray().some(c => c.name === 'spot')) this.sql.exec('ALTER TABLE gulls ADD COLUMN spot TEXT'); const has = this.sql.exec('PRAGMA table_info(gulls)').toArray().map(c => c.name); for (const [c, t] of [['no', 'INTEGER'], ['played', 'REAL'], ['born', 'INTEGER']]) if (!has.includes(c)) this.sql.exec(`ALTER TABLE gulls ADD COLUMN ${c} ${t}`); this.sql.exec('CREATE UNIQUE INDEX IF NOT EXISTS numbers ON gulls (no)'); this.sql.exec('CREATE TABLE IF NOT EXISTS extra (n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT, x REAL, y REAL, z REAL, a REAL, spot TEXT)'); this.fresh(); }
  // a new season clears the island: every gull, nest, friend and drawing goes, and everybody starts again. What was there is put aside, not thrown out
  fresh() { this.sql.exec('CREATE TABLE IF NOT EXISTS season (n INTEGER)'); const now = this.sql.exec('SELECT MAX(n) AS n FROM season').toArray()[0].n ?? 1; if (now >= rules.SEASON) return; this.real(''); this.designs(); this.ctx.storage.transactionSync(() => { for (const t of ['gulls', 'extra', 'alias', 'designs']) { this.sql.exec(`DROP TABLE IF EXISTS ${t}_s${now}`); this.sql.exec(`CREATE TABLE ${t}_s${now} AS SELECT * FROM ${t}`); this.sql.exec(`DELETE FROM ${t}`); } this.sql.exec('INSERT INTO season (n) VALUES (?)', rules.SEASON); }); }
  // a minute of playing earns a number, given once, drawn out of a hat, and never changed or handed on
  play(id, s) { this.sql.exec('UPDATE gulls SET played = COALESCE(played, 0) + ?, seen = ? WHERE id = ?', s, Date.now(), id); const r = this.row(id); if (!r || r.no || r.played < 60) return null; let no; do no = 10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000; while (this.sql.exec('SELECT id FROM gulls WHERE no = ?', no).toArray().length); this.sql.exec('UPDATE gulls SET no = ?, born = COALESCE(born, ?) WHERE id = ?', no, Date.now(), id); return no; }
  // what anybody may look up. Not where the nest is, or what is in it
  about(no) { const r = this.sql.exec('SELECT * FROM gulls WHERE no = ?', no).toArray()[0]; if (!r) return null; const p = this.purse(r); return { id: r.id, g: { name: r.name, hue: r.hue, born: r.born, played: r.played ?? 0, seen: r.seen, home: r.x === null ? 0 : 1 + this.more(r.id).length, rooms: (p.rooms ?? []).length, perches: p.perches.length, hats: p.hats.length, pals: (p.pals ?? []).length } }; }
  // a browser that lost its key can be told which gull it was: from then on its new key opens the old one
  real(id) { this.sql.exec('CREATE TABLE IF NOT EXISTS alias (id TEXT PRIMARY KEY, real TEXT)'); return this.sql.exec('SELECT real FROM alias WHERE id = ?', id).toArray()[0]?.real ?? id; }
  rejoin(now, k) { const r = this.find(k); if (!r || r.id === now) return false; this.real(now); this.sql.exec('UPDATE alias SET real = ? WHERE real = ?', r.id, now); this.sql.exec('INSERT OR REPLACE INTO alias (id, real) VALUES (?, ?)', now, r.id); const o = this.row(now); if (o && o.x === null && !this.more(now).length) this.sql.exec('DELETE FROM gulls WHERE id = ?', now); return true; }
  // drawings: 0 waits, 1 everybody may see, -1 only the one who drew it
  designs() { this.sql.exec('CREATE TABLE IF NOT EXISTS designs (id TEXT PRIMARY KEY, v INTEGER, front TEXT, back TEXT, ok INTEGER, at INTEGER)'); return this.sql; }
  design(id, front, back) { id = this.real(id); const good = t => t === '' || (typeof t === 'string' && t.length < 340000 && /^data:image\/(webp|png);base64,[A-Za-z0-9+/=]+$/.test(t)), r = this.row(id); if (!r || !good(front) || !good(back) || !(front || back) || !(this.purse(r).tops ?? []).includes('tee24')) return false; const o = this.designs().exec('SELECT * FROM designs WHERE id = ?', id).toArray()[0]; if (o && o.front === front && o.back === back) return true; this.sql.exec('INSERT OR REPLACE INTO designs (id, v, front, back, ok, at) VALUES (?, ?, ?, ?, 0, ?)', id, (o?.v ?? 0) + 1, front, back, Date.now()); return true; }
  drawn(k) { const r = this.find(k), o = r && this.designs().exec('SELECT * FROM designs WHERE id = ? AND ok = 1', r.id).toArray()[0]; return o ? { v: o.v, front: o.front, back: o.back } : null; }
  art(id) { const o = this.designs().exec('SELECT v, ok FROM designs WHERE id = ?', id).toArray()[0]; return o ? { v: o.v, ok: o.ok } : null; }
  waiting() { return this.designs().exec('SELECT d.id, d.v, d.front, d.back, g.name, g.no FROM designs d JOIN gulls g ON g.id = d.id WHERE d.ok = 0 ORDER BY d.at LIMIT 8').toArray().map(o => ({ k: o.id.slice(0, 12), v: o.v, front: o.front, back: o.back, name: o.name, no: o.no })); }
  judge(k, v, yes) { const r = this.find(k); if (!r) return null; this.designs().exec('UPDATE designs SET ok = ? WHERE id = ? AND v = ?', yes ? 1 : -1, r.id, v); return r.id; }
  // the keeper may have more than one nest
  more(id) { return this.sql.exec('SELECT * FROM extra WHERE id = ? ORDER BY n', id).toArray(); }
  // how the island is dressed, as the keeper left it
  scene() { this.sql.exec('CREATE TABLE IF NOT EXISTS scene (k TEXT PRIMARY KEY, v TEXT)'); return Object.fromEntries(this.sql.exec('SELECT k, v FROM scene').toArray().map(r => [r.k, r.v])); }
  dress(k, v) { const s = this.scene(); if (!Object.hasOwn(rules.SCENE, k) || !rules.SCENE[k].includes(v)) return s; this.sql.exec('INSERT OR REPLACE INTO scene (k, v) VALUES (?, ?)', k, v); s[k] = v; return s; }
  purse(r) { const p = r.data ? JSON.parse(r.data) : rules.fresh(); p.hue0 ??= r.hue; return p; }
  keep(id, p) { this.sql.exec('UPDATE gulls SET data = ? WHERE id = ?', JSON.stringify(p), id); }
  // one errand at a time: open the purse, apply a rule, put it back
  do(id, rule, ...args) { const r = this.row(id); if (!r) return null; const p = this.purse(r), out = rules[rule](p, ...args); this.keep(id, p); if (out?.hue !== undefined) this.sql.exec('UPDATE gulls SET hue = ? WHERE id = ?', out.hue, id); return { out, p }; }
  find(k) { k = String(k).split('+')[0]; return /^[0-9a-f]{12}$/.test(k) ? this.sql.exec('SELECT * FROM gulls WHERE substr(id, 1, 12) = ?', k).toArray()[0] : null; }
  peek(k) { const r = this.find(k); if (!r || r.x === null) return null; const p = this.purse(r); return { k, name: r.name, room: p.room, rooms: p.rooms ?? [], stash: p.stash }; }
  raid(id, k, by) { const v = this.find(k), t = this.row(id); if (!v || !t || v.id === id || v.x === null) return null; const a = this.purse(t), b = this.purse(v), out = rules.raid(a, b, k.split('+')[0], Date.now(), by); this.keep(id, a); this.keep(v.id, b); return { out, p: a, stash: b.stash }; }
  news(id) { const r = this.row(id), p = this.purse(r), n = p.news; if (n.length) { p.news = []; this.keep(id, p); } return n; }
  row(id) { return this.sql.exec('SELECT * FROM gulls WHERE id = ?', id).toArray()[0]; }
  who(id) {
    const r = this.row(id); if (r) { if (Date.now() - r.seen > 36e5) this.sql.exec('UPDATE gulls SET seen = ? WHERE id = ?', Date.now(), id); return r; }
    const n = parseInt(id.slice(0, 8), 16); this.sql.exec('INSERT INTO gulls (id, name, hue, seen, born) VALUES (?, ?, ?, ?, ?)', id, NAMES[n % NAMES.length], (n >> 5 & 0xffff) % 12, Date.now(), Date.now()); return this.row(id);
  }
  rename(id, name) { this.sql.exec('UPDATE gulls SET name = ? WHERE id = ?', name, id); }
  // once, and for good. Says why not, or nothing at all
  build(id, [x, y, z, a], spot, extra) {
    const r = this.row(id); if (!r || (r.x !== null && !spot && !extra)) return 'You already have a nest'; // but you can move to one of the special places
    const near = this.sql.exec('SELECT name FROM gulls WHERE x BETWEEN ? AND ? AND z BETWEEN ? AND ? AND y BETWEEN ? AND ? AND id != ? LIMIT 1', x - 3.4, x + 3.4, z - 3.4, z + 3.4, y - 4, y + 4, id).toArray()[0]; if (near) return `Too close to ${near.name}’s nest`; if (this.sql.exec('SELECT n FROM extra WHERE x BETWEEN ? AND ? AND z BETWEEN ? AND ? AND y BETWEEN ? AND ? LIMIT 1', x - 3.4, x + 3.4, z - 3.4, z + 3.4, y - 4, y + 4).toArray().length || (extra && Math.hypot(r.x - x, r.y - y, r.z - z) < 3.4)) return 'Too close to another nest';
    if (spot && (this.sql.exec('SELECT id FROM gulls WHERE spot = ? AND x IS NOT NULL', spot).toArray().length || this.sql.exec('SELECT n FROM extra WHERE spot = ?', spot).toArray().length)) return 'Somebody lives here'; if (extra) { if (this.more(id).length > 19) return 'That is enough nests, even for you'; this.sql.exec('INSERT INTO extra (id, x, y, z, a, spot) VALUES (?, ?, ?, ?, ?, ?)', id, x, y, z, a, spot); return { k: `${id.slice(0, 12)}+${this.sql.exec('SELECT MAX(n) AS n FROM extra').toArray()[0].n}` }; } if (!spot) { const p = this.purse(r), n = p.twigs ?? 0; if (n < rules.NEST) return `${rules.NEST - n} more twigs needed`; p.twigs = n - rules.NEST; this.keep(id, p); }
    this.sql.exec('UPDATE gulls SET x = ?, y = ?, z = ?, a = ?, spot = ? WHERE id = ?', x, y, z, a, spot, id); return '';
  }
  // a nest nobody has come home to for a week comes down. The gull keeps its name, chips and furniture, and can build again.
  // After a month away a gull that never earned a number is forgotten
  sweep() { this.sql.exec('DELETE FROM gulls WHERE no IS NULL AND seen < ?', Date.now() - MONTH); for (const r of this.sql.exec('SELECT * FROM gulls WHERE x IS NOT NULL AND seen < ? AND id NOT IN (SELECT id FROM extra)', Date.now() - WEEK).toArray()) this.fell(r); }
  fell(r) { const p = this.purse(r); p.lost = 1; this.keep(r.id, p); this.sql.exec('UPDATE gulls SET x = NULL, y = NULL, z = NULL, a = NULL, spot = NULL WHERE id = ?', r.id); }
  lost(id) { const r = this.row(id), p = this.purse(r); if (!p.lost) return false; delete p.lost; this.keep(id, p); return true; }
  // friends: both have to want it, and either can end it
  befriend(a, b) { const A = this.row(a), B = this.row(b); if (!A || !B || a === b) return false; for (const [r, k] of [[A, b.slice(0, 12)], [B, a.slice(0, 12)]]) { const p = this.purse(r); p.pals = [...(p.pals ?? []).filter(q => q !== k), k].slice(-60); this.keep(r.id, p); } return true; }
  unfriend(a, k) { const A = this.row(a), B = this.find(k); for (const [r, q] of [[A, k], [B, a.slice(0, 12)]]) if (r) { const p = this.purse(r); p.pals = (p.pals ?? []).filter(o => o !== q); this.keep(r.id, p); } return B?.id ?? null; }
  pals(id) { const r = this.row(id); return r ? (this.purse(r).pals ?? []).map(k => this.find(k)).filter(Boolean).map(o => ({ k: o.id.slice(0, 12), name: o.name, hue: o.hue })) : []; }
  // for whoever looks after the island
  survey() { return this.sql.exec('SELECT * FROM gulls WHERE x IS NOT NULL ORDER BY seen DESC LIMIT 300').toArray().map(r => ({ k: r.id.slice(0, 12), name: r.name, hue: r.hue, p: [r.x, r.y, r.z, r.a], seen: r.seen, stash: this.purse(r).stash })).concat(this.others()); }
  others() { return this.sql.exec('SELECT e.*, g.name AS name, g.hue AS hue, g.seen AS seen FROM extra e JOIN gulls g ON g.id = e.id').toArray().map(r => ({ k: `${r.id.slice(0, 12)}+${r.n}`, name: r.name, hue: r.hue, p: [r.x, r.y, r.z, r.a], seen: r.seen, stash: 0 })); }
  raze(k) { const n = k.split('+')[1]; if (n !== undefined) { const had = this.sql.exec('SELECT n FROM extra WHERE n = ?', n | 0).toArray().length; this.sql.exec('DELETE FROM extra WHERE n = ?', n | 0); return !!had; } const r = this.find(k); if (!r || r.x === null) return false; this.fell(r); return true; }
  nests() { this.sweep(); return this.sql.exec('SELECT * FROM gulls WHERE x IS NOT NULL ORDER BY seen DESC LIMIT 300').toArray().map(r => ({ k: r.id.slice(0, 12), name: r.name, hue: r.hue, p: [r.x, r.y, r.z, r.a] })).concat(this.others().map(({ k, name, hue, p }) => ({ k, name, hue, p }))); }
}

export class Island extends DurableObject {
  builds = new Map(); get town() { return this.env.TOWN.get(this.env.TOWN.idFromName('dublin')); }
  gulls = new Map(); // seat number -> { ws, state, phone, asleep, ... }
  host = 0; driver = 0; pilot = 0; santa = 0; drone = null; fire = { k: 1, out: 0, at: Date.now() }; last = 0; timer = 0; dirty = new Set();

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
    this.tell(g, { t: 'hi', id, here: [...this.gulls.values()].filter(o => o !== g).map(o => ({ id: o.id, name: o.name, hue: o.hue, hat: o.hat, fit: o.fit, art: o.art ?? 0, k: o.key?.slice(0, 12) })), host: this.host, driver: this.driver, pilot: this.pilot, santa: this.santa, drone: this.drone, fire: this.embers() });
    const old = [...this.gulls.values()].filter(o => o !== g && o.state); if (old.length) this.push(g, this.pack(old));
    this.all({ t: 'in', id }, id);
    return new Response(null, { status: 101, webSocket: theirs });
  }

  loot = new Map(); lootN = 0;
  // what you may know about your own purse
  mine(p) { return { carry: p.carry, stash: p.stash, bag: p.bag, gear: p.gear ?? [], twigs: p.twigs ?? 0, rooms: p.rooms ?? [], hats: p.hats, hat: p.hat, tops: p.tops ?? [], top: p.top ?? '', tint: p.tint ?? 3, ink: p.ink ?? {}, hues: p.hues, hue0: p.hue0, room: p.room, perches: p.perches }; }
  async errand(g, rule, ...args) { const r = await this.town.do(g.key, rule, ...args); if (!r) return null; g.hat = r.p.hat; g.fit = rules.fit(r.p); this.tell(g, { t: 'purse', rule, out: r.out, p: this.mine(r.p) }); return r.out; }
  bag(n, p, by) { const id = ++this.lootN % 60000, b = { id, n, p, by }; this.loot.set(id, b); this.all({ t: 'loot', ...b }); setTimeout(() => { if (this.loot.get(id) === b) { this.loot.delete(id); this.all({ t: 'gone', id }); } }, 150000); }
  card(g) { return { id: g.id, name: g.name, hue: g.hue, hat: g.hat ?? '', fit: g.fit ?? '', art: g.art ?? 0, k: g.key.slice(0, 12) }; }
  async meet(g, key) {
    if (!/^[\w-]{16,64}$/.test(key)) return; const id = await this.town.real(await digest(key)); await this.town.who(id); const nests = await this.town.nests(), r = await this.town.row(id), lost = await this.town.lost(id), news = await this.town.news(id), purse = (await this.town.do(id, 'pick', 0)).p;
    if (this.gulls.get(g.id) !== g) return; g.key = id; g.name = r.name; g.hue = r.hue; g.hat = purse.hat; g.fit = rules.fit(purse); g.nest = r.x === null ? null : [r.x, r.y, r.z, r.a]; g.spot = r.spot; g.no = r.no ?? 0; const art = await this.town.art(id); g.art = art?.ok === 1 ? art.v : 0;
    this.tell(g, { t: 'you', no: g.no, design: art, ...this.card(g), nest: g.nest, nests, pals: await this.town.pals(id), scene: await this.town.scene(), purse: this.mine(purse), news, lost, loot: [...this.loot.values()] }); this.all({ t: 'who', ...this.card(g) }, g.id);
  }

  leave(g) { if (this.gulls.get(g.id) !== g) return; this.gulls.delete(g.id); this.dirty.delete(g.id); if (this.driver === g.id) this.driver = 0; if (this.pilot === g.id) this.pilot = 0; if (this.santa === g.id) this.santa = 0; this.all({ t: 'out', id: g.id }); this.elect(true); if (g.key && g.play > 0) this.clock(g); }
  clock(g) { const s = g.play; g.play = 0; this.town.play(g.key, s).then(no => { if (no) { g.no = no; this.tell(g, { t: 'number', no }); } }).catch(() => { }); }
  // one browser runs the traffic and the timetable for everybody: a computer if there is one, whoever has been here longest
  elect(force) { const up = [...this.gulls.values()].filter(g => !g.asleep), now = this.gulls.get(this.host); if (now && !now.asleep && !(now.phone && up.some(g => !g.phone)) && !force) return; const best = now && !now.asleep && !now.phone ? now : up.sort((a, b) => a.phone - b.phone || a.since - b.since)[0]; this.host = best?.id ?? 0; this.roles(); }
  roles() { this.all({ t: 'r', host: this.host, driver: this.driver, pilot: this.pilot, santa: this.santa }); }

  hear(g, d) {
    const now = Date.now(); if (now - g.sec > 1000) { g.sec = now; g.n = 0; } if (++g.n > 90) { if (g.n > 400) g.ws.close(1008, 'Too much squawking'); return; }
    if (typeof d !== 'string') {
      const b = new Uint8Array(d); if (b[0] === 1 && b.length === STATE + 1) { const t = Date.now(); if (!g.asleep && ((g.state ?? b.slice(1))[0] !== 5 || g.indoors)) { g.play = (g.play ?? 0) + Math.min(20, (t - (g.moved ?? t)) / 1000); if (g.key && (g.play > 60 || (!g.no && g.play > 5))) this.clock(g); } g.moved = t; g.state = b.slice(1); this.dirty.add(g.id); this.flush(); }
      else if (b[0] === 2 && b.length <= 64 && g.id === (this.driver || this.host)) this.relay(d, g.id);
      else if (b[0] === 3 && b.length <= 1200 && g.id === this.host) { this.relay(d, g.id); }
      return;
    }
    if (d.length > 300) return; const m = JSON.parse(d);
    if (m.t === 'me') { if (!g.met) { g.met = true; this.meet(g, String(m.key ?? '')).catch(() => { g.met = false; }); } }
    else if (m.t === 'name') {
      if (!g.key || now - (g.named ?? 0) < 1000) return; g.named = now; const name = proper(m.name); if (!name) return this.tell(g, { t: 'no', what: 'name', why: 'Try another name' });
      g.name = name; this.town.rename(g.key, name).then(() => this.all({ t: 'who', ...this.card(g) })).catch(() => { });
    } else if (m.t === 'nest') {
      const n = this.builds.get(g.ip) ?? 0; const spot = SPOTS.includes(m.s) ? m.s : null; const extra = !!(g.nest && g.keeper); if (!g.key || (g.nest && !extra && (!spot || spot === g.spot)) || g.building || n > 20 || !Array.isArray(m.p) || m.p.length !== 4 || !m.p.every(v => Number.isFinite(v) && Math.abs(v) < 260)) return; g.building = true;
      this.town.build(g.key, m.p, spot, extra).then(why => { g.building = false; if (why?.k) return this.all({ t: 'nest', id: g.id, n: { ...this.card(g), k: why.k, p: m.p } }); if (why) return this.tell(g, { t: 'no', what: 'nest', why }); g.nest = m.p; g.spot = spot; this.errand(g, 'pick', 0).catch(() => { }); this.builds.set(g.ip, n + 1); this.all({ t: 'nest', id: g.id, n: { ...this.card(g), p: m.p } }); }).catch(() => { g.building = false; });
    } else if (m.t === 'zz') { g.asleep = !!m.on; this.elect(); }
    else if (m.t === 'drive') { if (m.on ? !this.driver : this.driver === g.id) this.driver = m.on ? g.id : 0; this.roles(); }
    else if (m.t === 'pilot') { if (m.on ? !this.pilot : this.pilot === g.id) { this.pilot = m.on ? g.id : 0; if (!m.on && Array.isArray(m.p) && m.p.length === 4 && m.p.every(v => Number.isFinite(v) && Math.abs(v) < 700)) { this.drone = m.p; this.all({ t: 'drone', p: m.p }, g.id); } } this.roles(); }
    else if (m.t === 'f') { this.burn(); const f = this.fire; if (f.out) return; f.k -= Math.min(.6, Math.max(0, +m.n || 0)); const by = f.k <= 0 ? g.id : 0; if (by) { f.k = 0; f.out = now + 80000; if (g.key) this.errand(g, 'earn', 'fire', now); } this.all({ t: 'f', ...this.embers(), by }); }
    else if (m.t === 'admin' || m.t === 'raze' || m.t === 'dress' || m.t === 'judge' || m.t === 'rejoin') this.keeper(g, m, now).catch(() => { });
    else if (m.t === 'reins') { if (m.on ? !this.santa : this.santa === g.id) this.santa = m.on ? g.id : 0; this.roles(); }
    else if (m.t === 'gift') { if (this.santa === g.id) this.all({ t: 'gift' }, g.id); }
    else if (m.t === 'q') this.all({ t: 'q', id: g.id }, g.id);
    else if (m.t === 'say') { const i = m.i | 0; if (i < 0 || i > 5 || now - (g.spoke ?? 0) < 700) return; g.spoke = now; this.all({ t: 'say', id: g.id, i }, g.id); }
    else if (m.t === 'pal' || m.t === 'unpal') this.pal(g, m, now).catch(() => { });
    else if (m.t === 'p') this.all({ t: 'p', id: g.id, s: Math.min(1.2, Math.max(.2, +m.s || .6)), h: m.h ? 1 : 0 }, g.id);
    else if (m.t === 'g') { const o = this.gulls.get(m.to); if (o && o !== g) { this.all({ t: 'g', id: g.id, to: o.id }, g.id); if (o.key && o.state && o.state[0] === 0 && now - (o.shook ?? 0) > 6000) { o.shook = now; const v = new DataView(o.state.buffer, o.state.byteOffset), p = [1, 3, 5].map(i => v.getInt16(i) / 64); this.town.do(o.key, 'spill', 4).then(r => { if (!r?.out) return; this.tell(o, { t: 'purse', rule: 'spill', out: { spilt: r.out }, p: this.mine(r.p) }); this.bag(r.out, p, o.id); }); } } }
    else if (g.key && g.state) this.trade(g, m, now).catch(() => { });
  }

  // the secret, whatever capitals or stray spaces it was saved with
  phrase() { const k = Object.keys(this.env).find(k => k.trim().toUpperCase() === 'ADMIN'), v = k ? this.env[k] : null; return typeof v === 'string' ? v.trim() : null; }
  // the keeper of the island knows the pass phrase kept in the ADMIN secret. With no secret set, nobody does
  async keeper(g, m, now) {
    if (m.t === 'admin') { if (now - (g.tried ?? 0) < 1500 || (g.tries ?? 0) > 6) return this.tell(g, { t: 'admin', no: (g.tries ?? 0) > 6 ? 'Too many tries. Reload and try again' : 'One moment, then try again' }); g.tried = now; const want = this.phrase(); if (want === null) return this.tell(g, { t: 'admin', no: 'The server has no variable called ADMIN' }); if (want.length < 8) return this.tell(g, { t: 'admin', no: 'ADMIN is there, but shorter than 8 characters' }); const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), a = await h(String(m.key ?? '').trim()), b = await h(want); let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; if (d) { g.tries = (g.tries ?? 0) + 1; return this.tell(g, { t: 'admin', no: 'That is not it' }); } g.keeper = true; }
    if (!g.keeper) return; if (m.t === 'raze') { const k = String(m.k); if (await this.town.raze(k)) { if (!k.includes('+')) for (const o of this.gulls.values()) if (o.key?.startsWith(k)) { o.nest = null; await this.town.lost(o.key); } this.all({ t: 'fell', k }); } }
    if (m.t === 'rejoin') { if (await this.town.rejoin(g.key, String(m.k))) { g.play = 0; g.key = null; this.tell(g, { t: 'again' }); } return; }
    if (m.t === 'judge') { const id = await this.town.judge(String(m.k), m.v | 0, !!m.yes), o = [...this.gulls.values()].find(o => o.key === id); if (o) { await this.shirt(o); this.tell(o, { t: 'judged', yes: !!m.yes }); } }
    if (m.t === 'dress') { const scene = await this.town.dress(String(m.k), String(m.v)); if (scene.sleigh === 'off' && this.santa) { this.santa = 0; this.roles(); } this.all({ t: 'scene', scene }); }
    this.tell(g, { t: 'admin', nests: await this.town.survey(), scene: await this.town.scene(), designs: await this.town.waiting() });
  }
  async shirt(g) { const a = await this.town.art(g.key); g.art = a?.ok === 1 ? a.v : 0; this.all({ t: 'who', ...this.card(g) }); }

  async pal(g, m, now) {
    if (!g.key) return; const list = async o => this.tell(o, { t: 'pals', pals: await this.town.pals(o.key) });
    if (m.t === 'unpal') { const k = String(m.k); if (!/^[0-9a-f]{12}$/.test(k)) return; const id = await this.town.unfriend(g.key, k); await list(g); const o = id && [...this.gulls.values()].find(o => o.key === id); if (o) await list(o); return; }
    const o = this.gulls.get(m.to); if (!o?.key || o.key === g.key) return; g.asks ??= new Map(); const back = now - (o.asks?.get(g.key) ?? 0) < 6e4;
    if (back) { o.asks.delete(g.key); g.asks.delete(o.key); if (await this.town.befriend(g.key, o.key)) for (const [a, b] of [[g, o], [o, g]]) { await list(a); this.tell(a, { t: 'pal', id: b.id, yes: 1 }); } return; }
    if (now - (g.asks.get(o.key) ?? 0) < 8000) return; g.asks.set(o.key, now); this.tell(o, { t: 'pal', id: g.id });
  }

  async trade(g, m, now) {
    if (m.t === 'earn') { if (['chip', 'fish', 'perch', 'granny', 'siren', 'dart', 'gift', 'santa'].includes(m.what) && (m.what !== 'dart' || this.driver === g.id) && (!['gift', 'santa'].includes(m.what) || this.santa === g.id)) await this.errand(g, 'earn', m.what, now, m.name); }
    else if (m.t === 'bank') { if (g.nest) await this.errand(g, 'bank'); }
    else if (m.t === 'buy') { const o = await this.errand(g, 'buy', String(m.kind), typeof m.id === 'number' ? m.id : String(m.id), m.p); if (o?.hue !== undefined) g.hue = o.hue; if (o && !('no' in o)) this.all({ t: 'who', ...this.card(g) }); }
    else if (m.t === 'gather') await this.errand(g, 'gather', m.n | 0, now);
    else if (m.t === 'grow') { if (g.nest && (!g.spot || g.keeper)) await this.errand(g, 'grow', m.i | 0); }
    else if (m.t === 'drawn') await this.shirt(g);
    else if (m.t === 'find') { if (now - (g.asked ?? 0) < 400) return; g.asked = now; const no = m.no | 0, r = no > 0 ? await this.town.about(no) : null; this.tell(g, { t: 'found', no, g: r && { ...r.g, here: [...this.gulls.values()].some(o => o.key === r.id) } }); }
    else if (m.t === 'move') await this.errand(g, 'move', m.i | 0, m.p);
    else if (m.t === 'sell') await this.errand(g, 'sell', m.i | 0);
    else if (m.t === 'peek') { const n = await this.town.peek(String(m.k)), o = [...this.gulls.values()].find(o => o.key?.startsWith(String(m.k).split('+')[0])); this.tell(g, { t: 'peek', n: n && { ...n, home: !!o?.indoors } }); if (n && o && !o.indoors) this.tell(o, { t: 'alarm', name: g.name }); }
    else if (m.t === 'indoors') g.indoors = !!m.on;
    else if (m.t === 'raid') { const k = String(m.k), r = await this.town.raid(g.key, k, g.name); if (!r) return; this.tell(g, { t: 'purse', rule: 'raid', out: r.out, p: this.mine(r.p), stash: r.stash }); if (r.out.got) { const o = [...this.gulls.values()].find(o => o.key?.startsWith(k.split('+')[0])); if (o) { const w = await this.town.do(o.key, 'pick', 0); await this.town.news(o.key); this.tell(o, { t: 'purse', rule: 'robbed', out: { by: g.name, n: r.out.got }, p: this.mine(w.p) }); } } }
    else if (m.t === 'spill') { if (now - (g.spilt ?? 0) < 400 || !Array.isArray(m.p) || m.p.length !== 3 || !m.p.every(v => Number.isFinite(v) && Math.abs(v) < 300) || this.loot.size > 80) return; g.spilt = now; const n = await this.errand(g, 'spill', 5); if (n) this.bag(n, m.p, g.id); }
    else if (m.t === 'grab') { const b = this.loot.get(m.id); if (!b) return; this.loot.delete(m.id); const n = await this.errand(g, 'pick', b.n); if (n < b.n) { b.n -= n; this.loot.set(b.id, b); this.all({ t: 'loot', ...b }); } else this.all({ t: 'gone', id: b.id, by: g.id }); }
    else if (m.t === 'shoo') { if (Array.isArray(m.c)) this.all({ t: 'shoo', c: m.c.slice(0, 8).map(c => c & 63) }, g.id); }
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
