// Everyone else on the island. Each browser says where its gull is, and draws the others a moment behind.
// Without a meeting place to call (see <meta name="islands"> in index.html) this does nothing and you have Dublin to yourself
import * as THREE from 'three';
import { Bird, FEET } from './bird.js';
import { TOP } from './drone.js';
import { inside, clamp, mix, roads } from './layout.js';
import { vehicleTop } from './rides.js';
import { G } from './studio.js';
const { sin, cos, PI, hypot, atan2, min, max, round, random, floor } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const NAMES = ['Fionnuala', 'Cian', 'Aoife', 'Oisín', 'Saoirse', 'Dara', 'Niamh', 'Tadhg', 'Róisín', 'Fionn', 'Ciara', 'Senan', 'Gráinne', 'Cormac', 'Orla', 'Conor', 'Sinéad', 'Declan', 'Maeve', 'Eoin', 'Bríd', 'Ronan', 'Deirdre', 'Lorcan', 'Caoimhe', 'Donal', 'Eimear', 'Páidí', 'Nuala', 'Colm'];
export const HUES = ['#e8432e', '#2f7de1', '#ffc21f', '#23a35a', '#e0569b', '#7a4fd0', '#f08a24', '#1fb5b0', '#b8d433', '#f4f1ea', '#8c2f39', '#2b3a67'], hue = id => HUES[(id - 1) % HUES.length], nameOf = id => NAMES[(id - 1) % NAMES.length];
const FLY = 0, PERCH = 1, WET = 2, DART = 3, CAR = 4, GONE = 5, DRONE = 6, LAG = .22, wrap = a => atan2(sin(a), cos(a));
const scarfG = new THREE.TorusGeometry(.104, .03, 9, 26).scale(1, 1.05, .8).rotateX(-.55).translate(0, .072, .31), tailG = new THREE.BoxGeometry(.055, .15, .022).translate(0, -.07, 0).rotateZ(.35).rotateX(-.2).translate(.075, .02, .375);
export function scarf(bird, sky, c) { const m = sky.haze(new THREE.MeshStandardMaterial({ color: c, roughness: .9 })); for (const g of [scarfG, tailG]) { const o = new THREE.Mesh(g, m); o.castShadow = true; bird.b.add(o); } return m; }

export class Net {
  constructor(w) { // w: what it needs from the game
    Object.assign(this, w); this.id = 0; this.others = new Map(); this.host = this.driver = this.pilot = 0; this.on = false; this.sent = 0; this.said = ''; this.drops = []; this.tries = 0; this.pend = 0; this.clock = 0; this.url = w.dev?.server ?? document.querySelector('meta[name=islands]')?.content.trim(); this.tags = document.getElementById('flock');
    const order = ['bus', 'hatch', 'saloon', 'suv', 'taxi', 'van', 'garda'], base = {}; let n = 0; [6, 9, 6, 6, 5, 4, 1].forEach((k, i) => { base[order[i]] = n; n += k; }); this.cars = []; for (const c of w.traffic.c) this.cars[c.no = base[c.kind] + c.i] = c; this.nodes = w.traffic.nodes; this.edges = roads.edges;
    document.addEventListener('visibilitychange', () => { clearTimeout(this.nap); if (document.hidden) { this.sleep(true); this.nap = setTimeout(() => this.ws?.close(), 90000); } else { this.sleep(false); this.join(); } });
  }
  get alone() { return !this.on || !this.others.size; }
  get runs() { return !this.on || this.host === this.id; } // this browser winds the clockwork
  get drives() { return !this.on || (this.driver || this.host) === this.id; }
  join() {
    if (!this.url || this.ws || document.hidden) return; clearTimeout(this.again); let ws; try { ws = new WebSocket(this.url.replace(/^http/, 'ws').replace(/\/+$/, '') + '/fly' + (this.phone ? '?phone' : '')); } catch { return; } this.ws = ws; ws.binaryType = 'arraybuffer';
    ws.onmessage = e => typeof e.data === 'string' ? this.hear(JSON.parse(e.data)) : this.look(new DataView(e.data));
    ws.onclose = () => { if (this.ws !== ws) return; this.ws = null; this.on = false; this.id = 0; this.host = this.driver = this.pilot = 0; this.fire.net = null; this.train.net = null; this.drone.away = false; for (const id of [...this.others.keys()]) this.drop(id); this.count(); this.again = setTimeout(() => this.join(), min(30000, 1500 * 2 ** this.tries++) * (.8 + random() * .4)); };
  }
  tell(m) { if (this.on && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  sleep(on) { if (this.asleep === on) return; this.asleep = on; if (this.on) { if (on) this.state(true); this.tell({ t: 'zz', on }); } }
  hear(m) {
    if (m.t === 'hi') { this.id = m.id; this.on = true; this.tries = 0; this.roles(m); this.colour?.(hue(m.id)); for (const id of m.here) this.meet(id); this.fire.net = n => { this.pend += n; }; this.fire.told(m.fire, false); if (m.drone && !m.pilot) this.park(m.drone); if (this.asleep) { this.asleep = false; this.sleep(true); } this.count(); this.met?.(m.id); }
    else if (m.t === 'r') { this.roles(m); this.role?.(); }
    else if (m.t === 'in') { this.meet(m.id); this.count(); if (!this.asleep && this.others.size < 7) this.say(`${nameOf(m.id)} landed`, '', 1.6); }
    else if (m.t === 'out') { this.drop(m.id); this.count(); }
    else if (m.t === 'f') { this.fire.told(m, m.by === this.id, m.by && m.by !== this.id ? nameOf(m.by) : ''); }
    else if (m.t === 'drone') { this.drone.away = false; this.park(m.p); }
    else { const o = this.others.get(m.id); if (!o) return; if (m.t === 'q') { o.call = 1.2; if (o.near < 70) this.fx('squawk'); } else if (m.t === 'p') this.shed(o, m); else if (m.t === 'g') { const v = m.to === this.id ? null : this.others.get(m.to); if (v) v.mess = 14; if (m.to === this.id) { this.hit?.(); this.fx('splat'); this.say('Splat', `${nameOf(m.id)} got you`, 2.2); } } }
  }
  roles(m) { this.host = m.host; this.driver = m.driver; this.pilot = m.pilot; if (this.drives) this.train.net = null; this.drone.away = !!m.pilot && m.pilot !== this.id; }
  park([x, y, z, a]) { const g = this.drone.g; g.position.set(x, y, z); g.rotation.set(0, a, 0); }
  meet(id) { if (this.others.has(id) || id === this.id) return; const b = new Bird(this.scene, this.sky, .8, this.phone ? .5 : .8); b.g.visible = false; scarf(b, this.sky, hue(id)); const s = new THREE.Mesh(this.gull.splats3[id % 3], this.gull.smat); s.scale.set(.55, .5, .8); s.position.set(0, .142, -.02); s.visible = false; b.b.add(s); const e = document.createElement('i'); e.textContent = nameOf(id); e.style.setProperty('--c', hue(id)); this.tags.append(e); this.others.set(id, { id, b, s, e, q: [], fold: 1, amt: 0, mess: 0, call: 0, near: 1e9, pos: V(), v: V(), yaw: 0, t: random() * 9 }); }
  drop(id) { const o = this.others.get(id); if (!o) return; this.scene.remove(o.b.g); o.e.remove(); this.others.delete(id); }
  count() { const n = this.others.size, p = document.getElementById('pop'); p.hidden = !n; p.lastElementChild.textContent = n + 1; p.title = `${n + 1} gulls on the island`; }

  // ---- out
  state(gone) {
    const g = this.gull, o = g.on, b = new DataView(new ArrayBuffer(17)), mode = this.mode(); let k = FLY, x = g.pos.x, y = g.pos.y, z = g.pos.z, yaw = g.yaw, aux = 0; if (gone || mode === 'island' || this.shut()) k = GONE; else if (mode === 'drone') k = DRONE; else if (o?.in === 'nest') k = GONE; else if (o?.car) { k = DART; x = o.l.x; y = o.l.y; z = o.l.z; yaw = o.yaw; aux = this.train.cars.indexOf(o.car) | (o.in ? 2 : 0); } else if (o?.veh) { k = CAR; x = o.f; y = 0; z = o.s; yaw = o.yaw; aux = o.veh.no; } else if (o) k = PERCH; else if (g.wet) k = WET;
    b.setUint8(0, 1); b.setUint8(1, k); [x, y, z].forEach((v, i) => b.setInt16(2 + i * 2, clamp(round(v * 64), -32767, 32767))); b.setInt16(8, round(wrap(yaw) * 10000)); b.setInt8(10, clamp(round(g.pitch * 60), -127, 127)); b.setInt8(11, clamp(round(g.roll * 80), -127, 127)); b.setUint8(12, round(clamp(g.fold, 0, 1) * 200)); b.setUint8(13, round(clamp(g.amt, 0, 1) * 200)); b.setUint8(14, min(255, round(g.sp * 5))); b.setUint8(15, aux); b.setUint8(16, g.walk ? 1 : 0);
    const a = new Uint8Array(b.buffer), s = String(a); const still = s === this.said; this.said = s; if (still && this.clock - (this.kept ?? -9) < 1.5) return; this.kept = this.clock; if (this.ws?.readyState === 1) this.ws.send(a);
  }
  clockwork() { const t = this.train, f = new Float32Array([t.s, t.v, t.dir, t.door, t.wantDoor, t.dwell ?? 0, t.next ?? -1, t.served ?? -1, t.at ?? -1]), a = new Uint8Array(4 + f.byteLength); a[0] = 2; a.set(new Uint8Array(f.buffer), 4); this.ws.send(a); }
  streets() { const N = this.nodes, b = new DataView(new ArrayBuffer(2 + N.length * 2 + 37 * 8)); b.setUint8(0, 3); b.setUint8(1, N.length); N.forEach((n, i) => { b.setUint8(2 + i * 2, n.ph); b.setUint8(3 + i * 2, min(255, round(n.tm * 10))); }); for (let i = 0; i < 37; i++) { const c = this.cars[i], q = 2 + N.length * 2 + i * 8; if (!c) { b.setUint8(q, 255); continue; } b.setUint8(q, this.edges.indexOf(c.e)); b.setUint8(q + 1, (c.d > 0 ? 1 : 0) | (c.t ? 2 : 0) | (c.nx.d > 0 ? 4 : 0) | (c.pass ? 8 : 0)); b.setUint8(q + 2, this.edges.indexOf(c.nx.e)); b.setUint8(q + 3, round(c.v * 25)); b.setUint16(q + 4, round((c.t ? c.ts : c.s) * 100)); b.setUint16(q + 6, round(min(60, c.wait ?? 0) * 100)); } this.ws.send(b); }

  // ---- in
  look(d) {
    const k = d.getUint8(0); if (k === 9) { for (let i = 1; i < d.byteLength; i += 17) { const id = d.getUint8(i); if (id === this.id) continue; const o = this.others.get(id); if (!o) continue; o.q.push({ at: this.clock, k: d.getUint8(i + 1), x: d.getInt16(i + 2) / 64, y: d.getInt16(i + 4) / 64, z: d.getInt16(i + 6) / 64, yaw: d.getInt16(i + 8) / 10000, pitch: d.getInt8(i + 10) / 60, roll: d.getInt8(i + 11) / 80, fold: d.getUint8(i + 12) / 200, amt: d.getUint8(i + 13) / 200, sp: d.getUint8(i + 14) / 5, aux: d.getUint8(i + 15), walk: d.getUint8(i + 16) }); if (o.q.length > 12) o.q.shift(); } }
    else if (k === 2 && !this.drives) { const f = new Float32Array(d.buffer.slice(4)), t = this.train; t.net = { s: f[0], v: f[1], age: 0 }; t.dir = f[2]; t.wantDoor = f[4]; t.dwell = f[5]; t.next = f[6] < 0 ? null : f[6]; t.served = f[7] < 0 ? undefined : f[7]; t.at = f[8] < 0 ? null : f[8]; }
    else if (k === 3 && !this.runs) this.steer(d);
  }
  steer(d) { const n = d.getUint8(1), N = this.nodes; if (n !== N.length) return; for (let i = 0; i < n; i++) { N[i].ph = d.getUint8(2 + i * 2) % max(1, N[i].arms.length); N[i].tm = d.getUint8(3 + i * 2) / 10; }
    for (let i = 0; i < 37; i++) { const c = this.cars[i], q = 2 + n * 2 + i * 8, e = this.edges[d.getUint8(q)], nx = this.edges[d.getUint8(q + 2)]; if (!c || !e || !nx) continue; const f = d.getUint8(q + 1), dir = f & 1 ? 1 : -1, t = !!(f & 2), s = d.getUint16(q + 4) / 100, same = c.e === e && c.d === dir && !!c.t === t, off = s - (t ? c.ts : c.s); c.v = d.getUint8(q + 3) / 25; c.wait = d.getUint16(q + 6) / 100;
      if (same && Math.abs(off) < 5 && c.nx.e === nx) { if (t) c.ts = clamp(c.ts + off * .4, 0, c.t.L - .01); else c.s += off * .4; } else { const far = !(same || (c.e === e && c.d === dir) || (c.nx.e === e && c.nx.d === dir)); c.e = e; c.d = dir; c.nx = { e: nx, d: f & 4 ? 1 : -1 }; this.traffic.put(c, t, s, far); } c.pass = f & 8 ? this.traffic.node(c) : null; } }

  // droppings from somebody else's gull: only for show, whoever dropped them does the counting
  shed(o, m) { const s = new THREE.Mesh(this.gull.sgeo, this.gull.smat); s.position.copy(o.pos); s.position.y -= .16; s.v = o.v.clone().multiplyScalar(.8); if (m.h) { s.v.x += (random() - .5) * 1.7; s.v.z += (random() - .5) * 1.7; } s.sz = m.s; s.t = 0; s.k = random() * 9; this.scene.add(s); this.drops.push(s); if (this.drops.length > 120) this.scene.remove(this.drops.shift()); }

  step(dt, T, cam, C) {
    this.clock += dt; if (!this.on) return; const g = this.gull;
    // speak
    const busy = this.mode() === 'drone' || (!g.on && this.mode() === 'gull') || g.walk; if ((this.sent -= dt) < 0) { this.sent = busy ? .1 : .3; this.state(); if (this.pend) { this.tell({ t: 'f', n: this.pend }); this.pend = 0; } }
    if (this.drives && (this.tt = (this.tt ?? 0) - dt) < 0 && this.others.size) { this.tt = .25; this.clockwork(); } if (this.runs && (this.tc = (this.tc ?? 0) - dt) < 0 && this.others.size) { this.tc = .5; this.streets(); }
    // a clean hit on another gull
    for (const m of g.shots) if (!m.stuck && !m.gone && m.t > .12) for (const o of this.others.values()) if (o.live && o.pos.distanceToSquared(m.position) < .5) { m.gone = m.stuck = 1; m.visible = false; o.mess = 14; this.tell({ t: 'g', to: o.id }); this.fx('splat'); this.say(`You got ${nameOf(o.id)}`, '', 2); break; }
    for (const s of [...this.drops]) { s.t += dt; if (s.t > 14) { this.scene.remove(s); this.drops.splice(this.drops.indexOf(s), 1); continue; } if (s.done) continue; s.v.y -= 12 * dt; s.position.addScaledVector(s.v, dt); const w = sin(s.t * 24 + s.k) * .2; s.scale.set(1 + w, 1.35 - w, 1 - w * .6).multiplyScalar(s.sz); const y = inside(s.position.x, s.position.z) ? max(this.city.surface(s.position.x, s.position.z), G.sea.value) : -90; if (s.position.y < y) { s.done = 1; s.position.y = y + .02; s.geometry = g.splats3[s.k % 3 | 0]; s.rotation.y = s.k; s.scale.set(2.6, .5, 2.6).multiplyScalar(s.sz * 1.15); } }
    let flown = null; this.traffic.guests.length = 0;
    for (const o of this.others.values()) { this.place(o, dt, T); if (o.k === DRONE && o.live) flown = o; if (o.k === PERCH && o.live) this.traffic.guests.push(o.pos); this.tag(o, cam, C); }
    if (flown && this.drone.away) { const d = this.drone.g; d.position.set(flown.pos.x, flown.pos.y - TOP * .85 - FEET, flown.pos.z); d.rotation.set(flown.tilt * .8, flown.yaw, flown.roll, 'YXZ'); }
  }
  place(o, dt, T) {
    const t = this.clock - LAG, q = o.q; while (q.length > 2 && q[1].at <= t) q.shift(); const a = q[0], b = q[1] ?? a; if (!a) return; const k = b === a ? 0 : clamp((t - a.at) / max(.02, min(.5, b.at - a.at)), 0, 1), f = (n) => mix(a[n], b[n], a.k === b.k && a.aux === b.aux ? k : k > .5 ? 1 : 0), s = k > .5 ? b : a, w = o.b.g, was = o.pos.clone(); o.k = s.k; o.live = s.k !== GONE; w.visible = o.live; if (!o.live) return;
    let yaw = a.k === b.k ? a.yaw + wrap(b.yaw - a.yaw) * k : s.yaw; o.pos.set(f('x'), f('y'), f('z')); if (s.k === DART) { const c = this.train.cars[s.aux & 1]; o.pos.applyMatrix4(c.matrixWorld); yaw += c.rotation.y; } else if (s.k === CAR) { const c = this.cars[s.aux]; if (!c) { w.visible = o.live = false; return; } const C = cos(c.a), S = sin(c.a), l = o.pos.x, m = o.pos.z; o.pos.set(c.x + C * l - S * m, c.y + vehicleTop(c, l) + FEET, c.z + S * l + C * m); yaw -= c.a; } else if (s.k === DRONE) o.pos.y += TOP * .85 + FEET - .9;
    if (o.seen && dt) o.v.lerp(was.subVectors(o.pos, was).multiplyScalar(1 / dt), min(1, dt * 8)); o.seen = 1; o.yaw = yaw; o.roll = s.k === DRONE ? 0 : f('roll'); o.tilt = s.k === DRONE ? clamp(hypot(o.v.x, o.v.z) * .012, 0, .4) : 0; w.position.copy(o.pos); if (s.walk) w.position.y += Math.abs(sin(T * 9)) * .06; w.rotation.set(s.k === DRONE ? o.tilt * .6 : f('pitch'), yaw, o.roll); const still = s.k === PERCH || s.k === DART || s.k === CAR || s.k === DRONE; o.fold = mix(o.fold, still ? 1 : f('fold'), min(1, dt * 9)); o.amt = mix(o.amt, still ? 0 : f('amt'), min(1, dt * 9)); o.b.ph += dt * (o.amt > .4 ? 11 : 2.4); o.b.pose(1, o.amt, o.fold, T); o.call = max(0, o.call - dt); o.b.b.rotation.x = o.call > 0 ? -.35 * sin(min(1, o.call) * PI) : 0; if (still && !s.walk) o.b.b.rotation.y = sin(T * .7 + o.t) * .12; else o.b.b.rotation.y = 0; o.mess = max(0, o.mess - dt); o.s.visible = o.mess > 0;
  }
  tag(o, cam, V3) { const e = o.e, p = V3.copy(o.pos); p.y += .85; const d = p.distanceTo(cam.position); o.near = d; p.project(cam); const on = o.live && d < 70 && p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1; if (on !== o.shown) { o.shown = on; e.classList.toggle('in', on); } if (on) { e.style.transform = `translate(-50%,-100%) translate(${((p.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - p.y) / 2 * innerHeight).toFixed(1)}px)`; e.style.opacity = clamp((70 - d) / 25, 0, 1).toFixed(2); } }
}
