// Everyone else on the island. Each browser says where its gull is, and draws the others a moment behind.
// Without a meeting place to call (see <meta name="islands"> in index.html) this does nothing and you have Dublin to yourself
import { BASE } from './live.js';
import { guest } from './wardrobe.js';
import { pictures } from './easel.js';
import * as THREE from 'three';
import { Bird, FEET } from './bird.js';
import { fishy } from './gull.js';
import { wear } from './goods.js';
import { TOP } from './drone.js';
import { inside, clamp, mix, roads } from './layout.js';
import { vehicleTop } from './rides.js';
import { G } from './studio.js';
const { sin, cos, PI, hypot, atan2, min, max, round, random, floor } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const HUES = ['#e8432e', '#2f7de1', '#ffc21f', '#23a35a', '#e0569b', '#7a4fd0', '#f08a24', '#1fb5b0', '#b8d433', '#f4f1ea', '#8c2f39', '#2b3a67'];
import { SEAT } from './santa.js';
import { dress } from './wardrobe.js';
import { PHRASES } from './talk.js';
const FLY = 0, PERCH = 1, WET = 2, DART = 3, CAR = 4, GONE = 5, DRONE = 6, SLEIGH = 7, LAG = .22, wrap = a => atan2(sin(a), cos(a));
const scarfG = new THREE.TorusGeometry(.104, .03, 9, 26).scale(1, 1.05, .8).rotateX(-.55).translate(0, .072, .31), tailG = new THREE.BoxGeometry(.055, .15, .022).translate(0, -.07, 0).rotateZ(.35).rotateX(-.2).translate(.075, .02, .375);
export function scarf(bird, sky, c) { const m = sky.haze(new THREE.MeshStandardMaterial({ color: c, roughness: .9 })); for (const g of [scarfG, tailG]) { const o = new THREE.Mesh(g, m); o.castShadow = true; bird.b.add(o); } return m; }

const FLEET = 82;
export class Net {
  pals = new Map(); shirts = new Map();
  constructor(w) { // w: what it needs from the game
    Object.assign(this, w); this.id = 0; this.others = new Map(); this.signs = new Map(); this.loot = new Map(); this.host = this.driver = this.pilot = 0; this.on = false; this.sent = 0; this.said = ''; this.drops = []; this.tries = 0; this.pend = 0; this.clock = 0; this.url = w.dev?.server ?? document.querySelector('meta[name=islands]')?.content.trim(); this.tags = document.getElementById('flock');
    const order = ['bus', 'hatch', 'saloon', 'suv', 'taxi', 'van', 'garda', 'amb', 'onibus2', 'hatch2', 'saloon2', 'suv2', 'taxi2', 'van2'], base = {}; let n = 0; [6, 9, 6, 6, 5, 4, 1, 1, 9, 12, 8, 6, 5, 4].forEach((k, i) => { base[order[i]] = n; n += k; }); this.cars = []; for (const c of w.traffic.c) this.cars[c.no = base[c.key] + c.i] = c; this.nodes = w.traffic.nodes; this.edges = roads.edges;
    document.addEventListener('visibilitychange', () => { clearTimeout(this.nap); if (document.hidden) { this.sleep(true); this.nap = setTimeout(() => this.ws?.close(), 90000); } else { this.sleep(false); this.join(); } });
  }
  get alone() { return !this.on || !this.others.size; }
  get runs() { return !this.on || this.host === this.id; } // this browser winds the clockwork
  get drives() { return !this.on || (this.driver || this.host) === this.id; }
  join() {
    if (!this.url || this.ws || document.hidden) return; clearTimeout(this.again); let ws; try { ws = new WebSocket(this.url.replace(/^http/, 'ws').replace(/\/+$/, '') + '/fly' + (this.phone ? '?phone' : '')); } catch { return; } this.ws = ws; ws.binaryType = 'arraybuffer';
    ws.onmessage = e => typeof e.data === 'string' ? this.hear(JSON.parse(e.data)) : this.look(new DataView(e.data));
    ws.onclose = () => { if (this.ws !== ws) return; this.ws = null; this.on = false; this.id = 0; this.host = this.driver = this.pilot = 0; this.fire.net = null; this.train.net = null; this.drone.away = false; this.santa = 0; if (this.sleigh?.away) { this.sleigh.away = false; this.sleigh.back = 1; } for (const id of [...this.others.keys()]) this.drop(id); for (const id of [...this.loot.keys()]) this.sweep(id); this.known = false; this.count(); this.again = setTimeout(() => this.join(), min(30000, 1500 * 2 ** this.tries++) * (.8 + random() * .4)); };
  }
  tell(m) { if (this.on && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  sleep(on) { if (this.asleep === on) return; this.asleep = on; if (this.on) { if (on) this.state(true); this.tell({ t: 'zz', on }); } }
  hear(m) {
    if (m.t === 'hi') { this.id = m.id; this.on = true; this.tries = 0; this.roles(m); for (const o of m.here) this.meet(o.id, o); this.tell({ t: 'me', key: this.key() }); this.fire.net = n => { this.pend += n; }; this.fire.told(m.fire, false); if (m.drone && !m.pilot) this.park(m.drone); if (this.asleep) { this.asleep = false; this.sleep(true); } this.count(); }
    else if (m.t === 'you') { if (m.scene) this.dress?.(m.scene); this.k = m.k; this.no = m.no ?? 0; this.design = m.design; this.met?.(); this.guard(); this.numbered?.(this.no); this.friends(m.pals); for (const k of this.nest.more.keys()) this.nest.drop('me' + k); this.nest.more.clear(); this.name = m.name; this.home = m.nest; this.known = true; this.hueN = m.hue; this.purse.got(m.purse, 'you', {}); for (const b of m.loot) this.litter(b); if (m.news.length) setTimeout(() => this.say('While you were out', m.news.slice(-3).map(([n, k]) => `${n} took ${k}`).join(', '), 4.5), 6000); if (m.lost) setTimeout(() => this.say('Your nest is gone', 'Your chips and furniture are safe. Build a new one anywhere', 5), 4200); for (const o of this.nest.places.values()) o.taken = o.key = ''; for (const n of m.nests) this.nested(n); if (!m.nest) this.nest.drop('me'); this.housed(m.nest); this.named(m.name, HUES[m.hue]); }
    else if (m.t === 'who') { if (m.id === this.id) { this.name = m.name; this.hueN = m.hue; this.named(m.name, HUES[m.hue]); } else { const was = this.others.get(m.id)?.name; this.meet(m.id, m); if (!was && !this.asleep && this.others.size < 7) this.say(`${m.name} landed`, '', 1.6); } for (const [k, n] of this.signs) if (k.split('+')[0] === m.k) n.e.textContent = m.name; for (const o of this.nest.places.values()) if (o.key?.split('+')[0] === m.k && m.k !== this.k) o.taken = m.name; }
    else if (m.t === 'pals') this.friends(m.pals);
    else if (m.t === 'gift') this.sleigh?.drop(null, 1);
    else if (m.t === 'number') { this.no = m.no; this.numbered?.(m.no, true); }
    else if (m.t === 'found') this.found?.(m);
    else if (m.t === 'admin') { if (!m.no) this.keeper = true; this.admin?.(m); }
    else if (m.t === 'again') { this.store.set('dublin-purse', ''); this.store.set('dublin-nest', ''); location.reload(); }
    else if (m.t === 'judged') this.judged?.(m.yes);
    else if (m.t === 'scene') this.dress?.(m.scene);
    else if (m.t === 'fell') { for (const o of this.nest.places.values()) if (o.key === m.k) o.key = o.taken = ''; if (this.nest.more.delete(m.k)) { this.nest.drop('me' + m.k); this.nest.sign(); } else if (m.k === this.k) { this.nest.drop('me'); this.home = null; this.housed(null); this.say('Your nest is gone', 'Your chips and furniture are safe. Build a new one anywhere', 5); } else { this.nest.drop(m.k); const q = this.signs.get(m.k); q?.e.remove(); this.signs.delete(m.k); this.nest.sign(); } }
    else if (m.t === 'nest') { this.nested(m.n); if (m.id === this.id && m.n.k !== this.k) this.settled?.(m.n.p); else if (m.id === this.id) { this.home = m.n.p; this.housed(m.n.p, true); } else if (!this.asleep) this.say(`${m.n.name} built a nest`, '', 2); }
    else if (m.t === 'no') this.refused(m);
    else if (m.t === 'purse') this.purse.got(m.p, m.rule, { ...m.out, left: m.stash });
    else if (m.t === 'loot') this.litter(m);
    else if (m.t === 'gone') this.sweep(m.id);
    else if (m.t === 'peek') this.peeked(m.n);
    else if (m.t === 'alarm') { this.say(`${m.name} is in your nest`, 'Get home quick', 3); this.fx('squawk'); }
    else if (m.t === 'shoo') { for (const c of m.c) if (this.cars[c]) this.cars[c].shoo = 6; }
    else if (m.t === 'r') { this.roles(m); this.role?.(); }
    else if (m.t === 'in') { this.meet(m.id); this.count(); }
    else if (m.t === 'out') { this.drop(m.id); this.count(); }
    else if (m.t === 'f') { this.fire.told(m, m.by === this.id, m.by && m.by !== this.id ? this.call(m.by) : ''); }
    else if (m.t === 'drone') { this.drone.away = false; this.park(m.p); }
    else { const o = this.others.get(m.id); if (!o) return; if (m.t === 'say') { const p = PHRASES[m.i]; if (!p) return; o.e.dataset.say = p; clearTimeout(o.hush); o.hush = setTimeout(() => delete o.e.dataset.say, 4500); if (o.near < 40) this.fx('squawk'); } else if (m.t === 'pal') { if (m.yes) { o.asked = 0; this.fx('good'); this.say(`You and ${this.call(m.id)} are friends`, 'Your nests are on each other’s map', 3.6); } else { o.asked = Date.now(); this.fx('ring'); this.say(`${this.call(m.id)} wants to be friends`, document.body.classList.contains('touch') ? 'Get close and tap the speech bubble' : 'Get close, then press T and 7', 4.4); } } else if (m.t === 'q') { o.call = 1.2; if (o.near < 70) this.fx('squawk'); } else if (m.t === 'p') this.shed(o, m); else if (m.t === 'g') { const v = m.to === this.id ? null : this.others.get(m.to); if (v) v.mess = 14; if (m.to === this.id) { this.hit?.(); this.fx('splat'); this.say('Splat', `${this.call(m.id)} got you`, 2.2); } } }
  }
  friends(l) { this.pals = new Map((l ?? []).map(p => [p.k, p])); for (const o of this.others.values()) o.e.classList.toggle('pal', this.pals.has(o.k12)); }
  roles(m) { this.host = m.host; this.driver = m.driver; this.pilot = m.pilot; if (this.drives) this.train.net = null; this.drone.away = !!m.pilot && m.pilot !== this.id; this.santa = m.santa ?? 0; if (this.sleigh) { const a = !!this.santa && this.santa !== this.id; if (this.sleigh.away && !a) this.sleigh.back = 1; this.sleigh.away = a; } }
  park([x, y, z, a]) { const g = this.drone.g; g.position.set(x, y, z); g.rotation.set(0, a, 0); }
  // chips on the ground belong to whoever gets there first
  litter(b) { let l = this.loot.get(b.id); if (!l) { const o = new THREE.Mesh(this.cone, this.cloth); o.castShadow = true; o.position.set(...b.p); this.scene.add(o); this.loot.set(b.id, l = { o, id: b.id }); l.wait = b.by === this.id ? 2.5 : .2; const on = inside(b.p[0], b.p[2]); l.y = Math.max(on ? this.city.surface(b.p[0], b.p[2]) : -60, G.sea.value); } l.n = b.n; l.asked = 0; l.o.scale.setScalar(.8 + Math.min(1, b.n / 12)); }
  sweep(id) { const l = this.loot.get(id); if (l) { this.scene.remove(l.o); this.loot.delete(id); } }
  // this browser's own key. Lose it and you are a new gull
  key() { let k = this.store.get('dublin-gull') || /(?:^|; )gull=([\w-]{16,64})/.exec(document.cookie)?.[1] || this.spare; if (k) this.store.set('dublin-gull', k); if (!k) { k = Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(36).padStart(2, '0')).join(''); this.store.set('dublin-gull', k); this.spare = k; } return k; }
  // a second copy, which browsers are slower to throw away, and a link that is the gull itself
  guard() { navigator.storage?.persist?.().catch(() => { }); if (/beforeidie\.live$/.test(location.hostname)) fetch('/keep', { method: 'POST', body: this.key() }).catch(() => { }); }
  link() { return `${/^http/.test(location.protocol) ? location.origin + location.pathname : 'https://beforeidie.live/'}#gull=${encodeURIComponent(JSON.stringify([{ 'dublin-gull': this.key(), 'dublin-born': '1' }, '', 1]))}`; }
  call(id) { return this.others.get(id)?.name ?? 'A gull'; }
  // a nest on the island, with its owner's name over it
  nested(n) {
    if (n.k.split('+')[0] === this.k && n.k !== this.k) { this.nest.more.set(n.k, n.p); const at = this.nest.places.get(this.nest.placeAt(n.p)); if (at) { at.key = n.k; at.taken = ''; } else this.nest.put('me' + n.k, n.p); this.nest.sign(); return; }
    const mine = n.k === this.k; for (const o of this.nest.places.values()) if (o.key === n.k) o.key = o.taken = ''; this.nest.drop(mine ? 'me' : n.k); const at = this.nest.places.get(this.nest.placeAt(n.p)); if (at) { at.key = n.k; at.taken = mine ? '' : n.name; this.nest.sign(); } else this.nest.put(mine ? 'me' : n.k, n.p); if (mine) return;
    let q = this.signs.get(n.k); if (!q) { const e = document.createElement('i'); e.className = 'n'; this.tags.append(e); this.signs.set(n.k, q = { e }); } q.e.textContent = n.name; q.e.style.setProperty('--c', HUES[n.hue]); q.p = V(n.p[0], n.p[1] + 1.7, n.p[2]); q.k = n.k; q.far = at ? 26 : 6; q.place = at?.id; q.out = V(sin(n.p[3]), 0, cos(n.p[3])); q.door = V(n.p[0], n.p[1] + .42, n.p[2]).addScaledVector(q.out, .75);
  }
  meet(id, w) { if (id === this.id) return; const had = this.others.get(id); if (had) { if (w?.name) { had.name = w.name; had.e.textContent = w.name; had.e.style.setProperty('--c', HUES[w.hue]); had.m.color.set(HUES[w.hue]); had.k12 = w.k; had.e.classList.toggle('pal', this.pals.has(w.k)); if (had.hat !== w.hat) { had.hat = w.hat; wear(had.b, this.cloth, w.hat); } this.outfit(had.b, w); } return; } const b = new Bird(this.scene, this.sky, .8, this.phone ? .5 : .8); b.g.visible = false; const m = scarf(b, this.sky, HUES[w?.hue ?? 0]); const s = new THREE.Mesh(this.gull.splats3[id % 3], this.gull.smat); s.scale.set(.55, .5, .8); s.position.set(0, .142, -.02); s.visible = false; b.b.add(s); const chip = new THREE.Mesh(this.gull.chip.geometry, this.gull.chip.material), fish = new THREE.Mesh(this.fishG ??= fishy(), this.gull.smat2); chip.position.copy(this.gull.chip.position); chip.rotation.y = 1.3; fish.position.copy(this.gull.supper.position); chip.visible = fish.visible = false; b.g.add(chip, fish); if (w?.hat) wear(b, this.cloth, w.hat); this.outfit(b, w); const e = document.createElement('i'); e.textContent = w?.name ?? ''; e.style.setProperty('--c', HUES[w?.hue ?? 0]); e.classList.toggle('pal', this.pals.has(w?.k)); this.tags.append(e); this.others.set(id, { id, name: w?.name, m, b, chip, fish, k12: w?.k, s, e, q: [], fold: 1, amt: 0, mess: 0, call: 0, near: 1e9, pos: V(), v: V(), yaw: 0, t: random() * 9 }); }
  // a shirt they drew themselves is fetched once it has been let through. Until then it is a plain one
  outfit(b, w) { const f = w?.fit ?? '', id = `${w?.k}.${w?.art}`; b.wants = f + id; if (!w?.art || !f.startsWith('tee24.')) { dress(b, this.sky, f); return; } const on = n => { if (b.wants === f + id) dress(b, this.sky, f.replace('tee24', 'tee' + n)); }; const had = this.shirts.get(id); if (had) { on(had); return; } dress(b, this.sky, f); fetch(`${BASE}/design/${w.k}`).then(r => r.json()).then(async d => { if (!d) return; const n = this.shirts.get(id) ?? guest(id, ...await pictures([d.front, d.back])); this.shirts.set(id, n); on(n); }).catch(() => { }); }
  // hand in your own, for the keeper to look at
  async submit(d) { try { const r = await fetch(BASE + '/design', { method: 'POST', body: JSON.stringify({ key: this.key(), front: d[0], back: d[1] }) }); if (r.ok) this.tell({ t: 'drawn' }); return r.ok; } catch { return false; } }
  drop(id) { const o = this.others.get(id); if (!o) return; this.scene.remove(o.b.g); if (o.ski) this.scene.remove(o.ski); o.e.remove(); this.others.delete(id); }
  count() { const n = this.others.size, p = document.getElementById('pop'); p.hidden = !n; p.lastElementChild.textContent = n + 1; p.title = `${n + 1} gulls on the island`; }

  // ---- out
  state(gone) {
    const g = this.gull, o = g.on, b = new DataView(new ArrayBuffer(17)), mode = this.mode(); let k = FLY, x = g.pos.x, y = g.pos.y, z = g.pos.z, yaw = g.yaw, aux = 0; if (gone || mode === 'island' || this.shut()) k = GONE; else if (mode === 'drone') k = DRONE; else if (mode === 'sleigh') { const q = this.sleigh; k = SLEIGH; x = q.p.x; y = q.p.y; z = q.p.z; yaw = q.yaw; } else if (this.riding?.()) { k = PERCH; aux = 9; } else if (o?.in === 'nest') k = GONE; else if (o?.car) { k = DART; x = o.l.x; y = o.l.y; z = o.l.z; yaw = o.yaw; aux = this.train.cars.indexOf(o.car) | (o.in ? 2 : 0); } else if (o?.veh) { k = CAR; x = o.f; y = 0; z = o.s; yaw = o.yaw; aux = o.veh.no; } else if (o) k = PERCH; else if (g.wet) k = WET;
    b.setUint8(0, 1); b.setUint8(1, k); [x, y, z].forEach((v, i) => b.setInt16(2 + i * 2, clamp(round(v * 64), -32767, 32767))); b.setInt16(8, round(wrap(yaw) * 10000)); b.setInt8(10, clamp(round(wrap(g.pitch) * 40 * 1.5), -127, 127)); b.setInt8(11, clamp(round(g.roll * 80), -127, 127)); b.setUint8(12, round(clamp(g.fold, 0, 1) * 200)); b.setUint8(13, round(clamp(g.amt, 0, 1) * 200)); b.setUint8(14, min(255, round(g.sp * 5))); b.setUint8(15, aux); b.setUint8(16, (g.walk ? 1 : 0) | g.mouth << 1);
    const a = new Uint8Array(b.buffer), s = String(a); const still = s === this.said; this.said = s; if (still && this.clock - (this.kept ?? -9) < 1.5) return; this.kept = this.clock; if (this.ws?.readyState === 1) this.ws.send(a);
  }
  clockwork() { const t = this.train, f = new Float32Array([t.s, t.v, t.dir, t.door, t.wantDoor, t.dwell ?? 0, t.next ?? -1, t.served ?? -1, t.at ?? -1]), a = new Uint8Array(4 + f.byteLength); a[0] = 2; a.set(new Uint8Array(f.buffer), 4); this.ws.send(a); }
  streets() { const N = this.nodes, b = new DataView(new ArrayBuffer(2 + N.length * 2 + FLEET * 8)); b.setUint8(0, 3); b.setUint8(1, N.length); N.forEach((n, i) => { b.setUint8(2 + i * 2, n.ph); b.setUint8(3 + i * 2, min(255, round(n.tm * 10))); }); for (let i = 0; i < FLEET; i++) { const c = this.cars[i], q = 2 + N.length * 2 + i * 8; if (!c) { b.setUint8(q, 255); continue; } b.setUint8(q, this.edges.indexOf(c.e)); b.setUint8(q + 1, (c.d > 0 ? 1 : 0) | (c.t ? 2 : 0) | (c.nx.d > 0 ? 4 : 0) | (c.pass ? 8 : 0)); b.setUint8(q + 2, this.edges.indexOf(c.nx.e)); b.setUint8(q + 3, round(c.v * 25)); b.setUint16(q + 4, round((c.t ? c.ts : c.s) * 100)); b.setUint16(q + 6, round(min(60, c.wait ?? 0) * 100)); } this.ws.send(b); }

  // ---- in
  look(d) {
    const k = d.getUint8(0); if (k === 9) { for (let i = 1; i < d.byteLength; i += 17) { const id = d.getUint8(i); if (id === this.id) continue; const o = this.others.get(id); if (!o) continue; o.q.push({ at: this.clock, k: d.getUint8(i + 1), x: d.getInt16(i + 2) / 64, y: d.getInt16(i + 4) / 64, z: d.getInt16(i + 6) / 64, yaw: d.getInt16(i + 8) / 10000, pitch: d.getInt8(i + 10) / 60, roll: d.getInt8(i + 11) / 80, fold: d.getUint8(i + 12) / 200, amt: d.getUint8(i + 13) / 200, sp: d.getUint8(i + 14) / 5, aux: d.getUint8(i + 15), walk: d.getUint8(i + 16) & 1, beak: d.getUint8(i + 16) >> 1 & 3 }); if (o.q.length > 12) o.q.shift(); } }
    else if (k === 2 && !this.drives) { const f = new Float32Array(d.buffer.slice(4)), t = this.train; t.net = { s: f[0], v: f[1], age: 0 }; t.dir = f[2]; t.wantDoor = f[4]; t.dwell = f[5]; t.next = f[6] < 0 ? null : f[6]; t.served = f[7] < 0 ? undefined : f[7]; t.at = f[8] < 0 ? null : f[8]; }
    else if (k === 3 && !this.runs) this.steer(d);
  }
  steer(d) { const n = d.getUint8(1), N = this.nodes; if (n !== N.length) return; for (let i = 0; i < n; i++) { N[i].ph = d.getUint8(2 + i * 2) % max(1, N[i].arms.length); N[i].tm = d.getUint8(3 + i * 2) / 10; }
    for (let i = 0; i < FLEET; i++) { const c = this.cars[i], q = 2 + n * 2 + i * 8, e = this.edges[d.getUint8(q)], nx = this.edges[d.getUint8(q + 2)]; if (!c || !e || !nx) continue; const f = d.getUint8(q + 1), dir = f & 1 ? 1 : -1, t = !!(f & 2), s = d.getUint16(q + 4) / 100, same = c.e === e && c.d === dir && !!c.t === t, off = s - (t ? c.ts : c.s); c.v = d.getUint8(q + 3) / 25; c.wait = d.getUint16(q + 6) / 100;
      if (same && Math.abs(off) < 5 && c.nx.e === nx) { if (t) c.ts = clamp(c.ts + off * .4, 0, c.t.L - .01); else c.s += off * .4; } else { const far = !(same || (c.e === e && c.d === dir) || (c.nx.e === e && c.nx.d === dir)); c.e = e; c.d = dir; c.nx = { e: nx, d: f & 4 ? 1 : -1 }; this.traffic.put(c, t, s, far); } c.pass = f & 8 ? this.traffic.node(c) : null; } }

  // droppings from somebody else's gull: only for show, whoever dropped them does the counting
  shed(o, m) { const s = new THREE.Mesh(this.gull.sgeo, this.gull.smat); s.position.copy(o.pos); s.position.y -= .16; s.v = o.v.clone().multiplyScalar(.8); if (m.h) { s.v.x += (random() - .5) * 1.7; s.v.z += (random() - .5) * 1.7; } s.sz = m.s; s.t = 0; s.k = random() * 9; this.scene.add(s); this.drops.push(s); if (this.drops.length > 120) this.scene.remove(this.drops.shift()); }

  step(dt, T, cam, C) {
    this.clock += dt; if (!this.on) return; const g = this.gull;
    // speak
    const busy = this.mode() === 'drone' || this.mode() === 'sleigh' || (!g.on && this.mode() === 'gull') || g.walk; if ((this.sent -= dt) < 0) { this.sent = busy ? .1 : .3; this.state(); if (this.pend) { this.tell({ t: 'f', n: this.pend }); this.pend = 0; } }
    if (this.drives && (this.tt = (this.tt ?? 0) - dt) < 0 && this.others.size) { this.tt = .25; this.clockwork(); } if (this.runs && (this.tc = (this.tc ?? 0) - dt) < 0 && this.others.size) { this.tc = .5; this.streets(); }
    // a clean hit on another gull
    for (const m of g.shots) if (!m.stuck && !m.gone && m.t > .12) for (const o of this.others.values()) if (o.live && o.pos.distanceToSquared(m.position) < .5) { m.gone = m.stuck = 1; m.visible = false; o.mess = 14; this.tell({ t: 'g', to: o.id }); this.fx('splat'); this.say(`You got ${this.call(o.id)}`, '', 2); break; }
    for (const s of [...this.drops]) { s.t += dt; if (s.t > 14) { this.scene.remove(s); this.drops.splice(this.drops.indexOf(s), 1); continue; } if (s.done) continue; s.v.y -= 12 * dt; s.position.addScaledVector(s.v, dt); const w = sin(s.t * 24 + s.k) * .2; s.scale.set(1 + w, 1.35 - w, 1 - w * .6).multiplyScalar(s.sz); const y = inside(s.position.x, s.position.z) ? max(this.city.surface(s.position.x, s.position.z), G.sea.value) : -90; if (s.position.y < y) { s.done = 1; s.position.y = y + .02; s.geometry = g.splats3[s.k % 3 | 0]; s.rotation.y = s.k; s.scale.set(2.6, .5, 2.6).multiplyScalar(s.sz * 1.15); } }
    for (const l of this.loot.values()) { l.wait -= dt; l.o.position.y = max(l.y + .02, l.o.position.y - 7 * dt); l.o.rotation.y = T * 1.6 + l.id; if (l.wait < 0 && !(l.asked > this.clock) && l.o.position.distanceTo(g.pos) < 1.8 && this.purse.room > 0 && this.mode() === 'gull') { l.asked = this.clock + 2; this.tell({ t: 'grab', id: l.id }); } }
    let flown = null, reins = null; this.traffic.guests.length = 0;
    for (const o of this.others.values()) { this.place(o, dt, T); if (o.k === DRONE && o.live) flown = o; if (o.k === SLEIGH && o.live) reins = o; if (o.k === PERCH && o.live) this.traffic.guests.push(o.pos); this.tag(o, cam, C); }
    for (const q of this.signs.values()) this.sign(q, C.copy(q.p), cam);
    if (reins && this.sleigh?.away) { const q = this.sleigh, r = (reins.yaw - q.yaw); q.p.copy(reins.at); q.bend += (clamp(atan2(sin(r), cos(r)) / max(dt, .001), -1.6, 1.6) - q.bend) * min(1, dt * 3); q.yaw = reins.yaw; q.pitch = clamp(reins.v.y / max(6, hypot(reins.v.x, reins.v.z)), -.7, .6); q.roll = q.bend * -.3; q.v = 12; }
    if (flown && this.drone.away) { const d = this.drone.g; d.position.set(flown.pos.x, flown.pos.y - TOP * .85 - FEET, flown.pos.z); d.rotation.set(flown.tilt * .8, flown.yaw, flown.roll, 'YXZ'); }
  }
  place(o, dt, T) {
    const t = this.clock - LAG, q = o.q; while (q.length > 2 && q[1].at <= t) q.shift(); const a = q[0], b = q[1] ?? a; if (!a) return; const k = b === a ? 0 : clamp((t - a.at) / max(.02, min(.5, b.at - a.at)), 0, 1), f = (n) => mix(a[n], b[n], a.k === b.k && a.aux === b.aux ? k : k > .5 ? 1 : 0), s = k > .5 ? b : a, w = o.b.g, was = o.pos.clone(); o.k = s.k; o.live = s.k !== GONE; w.visible = o.live; if (!o.live) return;
    let yaw = a.k === b.k ? a.yaw + wrap(b.yaw - a.yaw) * k : s.yaw; o.pos.set(f('x'), f('y'), f('z')); if (s.k === DART) { const c = this.train.cars[s.aux & 1]; o.pos.applyMatrix4(c.matrixWorld); yaw += c.rotation.y; } else if (s.k === CAR) { const c = this.cars[s.aux]; if (!c) { w.visible = o.live = false; return; } const C = cos(c.a), S = sin(c.a), l = o.pos.x, m = o.pos.z; o.pos.set(c.x + C * l - S * m, c.y + vehicleTop(c, l) + FEET, c.z + S * l + C * m); yaw -= c.a; } else if (s.k === DRONE) o.pos.y += TOP * .85 + FEET - .9; else if (s.k === SLEIGH) { (o.at ??= V()).copy(o.pos); o.pos.add(V(SEAT.x, SEAT.y - .22 + FEET, SEAT.z).multiplyScalar(1.25).applyAxisAngle(V(0, 1, 0), yaw)); }
    if (o.seen && dt) o.v.lerp(was.subVectors(o.pos, was).multiplyScalar(1 / dt), min(1, dt * 8)); o.seen = 1; o.yaw = yaw; o.roll = s.k === DRONE ? 0 : f('roll'); o.tilt = s.k === DRONE ? clamp(hypot(o.v.x, o.v.z) * .012, 0, .4) : 0; w.position.copy(o.pos); if (s.walk) w.position.y += Math.abs(sin(T * 9)) * .06; w.rotation.set(s.k === DRONE ? o.tilt * .6 : f('pitch'), yaw, o.roll); if (s.k === PERCH && s.aux === 9) { if (!o.ski) this.scene.add(o.ski = this.craft()); o.ski.visible = true; o.ski.rotation.set(f('pitch'), yaw, o.roll); o.ski.position.copy(o.pos); o.ski.position.add(V(0, -.78 - FEET * 1.5, .42).applyEuler(o.ski.rotation)); } else if (o.ski) o.ski.visible = false; const still = s.k === PERCH || s.k === DART || s.k === CAR || s.k === DRONE || s.k === SLEIGH; o.fold = mix(o.fold, still ? 1 : f('fold'), min(1, dt * 9)); o.amt = mix(o.amt, still ? 0 : f('amt'), min(1, dt * 9)); o.b.ph += dt * (o.amt > .4 ? 11 : 2.4); o.b.pose(1, o.amt, o.fold, T); o.call = max(0, o.call - dt); o.b.b.rotation.x = o.call > 0 ? -.35 * sin(min(1, o.call) * PI) : 0; if (still && !s.walk) o.b.b.rotation.y = sin(T * .7 + o.t) * .12; else o.b.b.rotation.y = 0; o.mess = max(0, o.mess - dt); o.s.visible = o.mess > 0; o.chip.visible = s.beak === 1; o.fish.visible = s.beak === 2;
  }
  sign(q, p, cam) { const d = p.distanceTo(cam.position), far = q.far ?? 26; p.project(cam); const on = d < far && p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1; if (on !== q.on) { q.on = on; q.e.classList.toggle('in', on); } if (on) { q.e.style.transform = `translate(-50%,-100%) translate(${((p.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - p.y) / 2 * innerHeight).toFixed(1)}px)`; q.e.style.opacity = clamp((far - d) / (far * .3), 0, 1).toFixed(2); } }
  tag(o, cam, V3) { const e = o.e, p = V3.copy(o.pos); p.y += .85; const d = p.distanceTo(cam.position); o.near = d; p.project(cam); const on = o.live && d < 70 && p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1; if (on !== o.shown) { o.shown = on; e.classList.toggle('in', on); } if (on) { e.style.transform = `translate(-50%,-100%) translate(${((p.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - p.y) / 2 * innerHeight).toFixed(1)}px)`; e.style.opacity = clamp((70 - d) / 25, 0, 1).toFixed(2); } }
}
