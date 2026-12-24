// Honest work for a gull: walking granny across the road, and clearing the way for an ambulance
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { stations, roads, onEdge, ground, railDist, inside, clamp, mix } from './layout.js';
const { sin, cos, PI, hypot, atan2, abs, min, max } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const tint = (g, h) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(h), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; }, sph = (r, x, y, z, c, sx = 1, sy = 1, sz = 1) => tint(new THREE.SphereGeometry(r, 16, 12).scale(sx, sy, sz).translate(x, y, z), c), cyl = (a, b, h, x, y, z, c, rx = 0, rz = 0) => tint(new THREE.CylinderGeometry(a, b, h, 14).rotateX(rx).rotateZ(rz).translate(x, y, z), c), box = (w, h, d, x, y, z, c) => tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
const LINES = ['You’re very good', 'God bless you, pet', 'I knew your grandmother', 'And they say gulls are a nuisance'];
export class Granny {
  constructor(scene, sky, city) {
    this.city = city; this.spots = []; for (const e of roads.edges) if (e.L > 20) for (let s = 9; s < e.L - 9; s += 3) { if (e.xs.some(x => abs(x.es - s) < 8)) continue; const q = onEdge(e, s, {}), hw = e.w / 2 + 1, side = d => { const x = q.x + q.tz * d * hw, z = q.z - q.tx * d * hw; return V(x, city.surface(x, z), z); }, a = side(-1), b = side(1); if ([a, b].some(p => !inside(p.x, p.z, 4) || abs(p.y - q.y) > .55 || abs(city.surface(p.x, p.z) - ground(p.x, p.z)) > .5 || railDist(p.x, p.z) < 4 || city.trees.some(t => hypot(t[0] - p.x, t[1] - p.z) < 1.6))) continue; this.spots.push({ a, b, city: e.kind === 'city' }); }
    const towns = this.spots.filter(s => s.city && hypot(s.a.x - 40, s.a.z + 60) < 75); if (towns.length > 4) this.spots = towns;
    const C = '#7a5a94', m = sky.haze(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 })), g = this.g = new THREE.Group(), lathe = new THREE.LatheGeometry([[.3, .18], [.27, .5], [.21, .95], [.17, 1.12], [.06, 1.18]].map(p => new THREE.Vector2(...p)), 18), P = [tint(lathe, C), sph(.06, -.09, .08, .06, '#4a3a30', .8, .7, 1.4), sph(.06, .09, .08, .06, '#4a3a30', .8, .7, 1.4), cyl(.035, .04, .14, -.09, .16, 0, '#d9b59a'), cyl(.035, .04, .14, .09, .16, 0, '#d9b59a'), sph(.135, 0, 1.3, .07, '#e9bfa0'), sph(.145, 0, 1.33, .02, '#f1efec', 1.04, 1, 1), sph(.075, 0, 1.45, -.08, '#f1efec'), sph(.028, 0, 1.28, .205, '#e0a88c'), ...[-1, 1].flatMap(s => [sph(.014, s * .05, 1.32, .19, '#1b1512'), tint(new THREE.TorusGeometry(.036, .006, 6, 16).translate(s * .05, 1.32, .195), '#3a3f48')]), tint(new THREE.TorusGeometry(.13, .04, 8, 20).rotateX(PI / 2 - .3).translate(0, 1.16, .03), '#d8586a'), cyl(.04, .05, .44, -.24, .95, .12, C, -.7, -.12), cyl(.04, .05, .44, .24, .95, .12, C, -.7, .12), sph(.045, -.25, .8, .28, '#e9bfa0'), sph(.045, .25, .8, .28, '#e9bfa0'), cyl(.014, .014, .82, .27, .41, .33, '#6a4a30'), tint(new THREE.TorusGeometry(.05, .014, 6, 14, PI).translate(.22, .82, .33), '#6a4a30')];
    // the shopping
    P.push(box(.3, .42, .24, -.5, .4, .12, '#c23b3b'), box(.31, .06, .25, -.5, .63, .12, '#8f2a2a'), cyl(.014, .014, .5, -.4, .78, .22, '#5a6066', -.4), cyl(.07, .07, .04, -.62, .08, .12, '#22262a', 0, PI / 2), cyl(.07, .07, .04, -.38, .08, .12, '#22262a', 0, PI / 2), cyl(.035, .035, .34, -.52, .78, .1, '#e2b66a', .3)); const o = new THREE.Mesh(mergeGeometries(P), m); o.castShadow = o.receiveShadow = true; g.add(o); scene.add(g); this.n = Math.floor(Math.random() * 99); this.next();
  }
  next() { const s = this.spots[(this.n = (this.n * 7 + 3) % 9973) % this.spots.length]; const f = this.n % 2; this.a = f ? s.a : s.b; this.b = f ? s.b : s.a; this.k = 0; this.st = 'wait'; this.L = this.a.distanceTo(this.b); this.g.visible = true; this.rest = 0; this.pos = this.a.clone(); }
  get out() { return this.st !== 'gone'; }
  update(dt, t, gull, active) {
    const p = this.pos; if (this.st === 'gone') { if ((this.rest -= dt) < 0) this.next(); return; } const d = gull.pos.distanceTo(p), foot = active && gull.on && !gull.on.car && !gull.on.veh && !gull.on.in && !gull.on.sea; let walk = 0, a = atan2(this.b.x - this.a.x, this.b.z - this.a.z); this.near = d;
    if (this.st === 'wait') { if (foot && d < 3.6) { this.st = 'go'; this.say('Will you walk me over, pet?', 'Stay on the ground beside her', 2.6); } else if (active && d < 14) a = atan2(gull.pos.x - p.x, gull.pos.z - p.z); }
    else if (this.st === 'go') { if (foot && d < 4.6) { walk = 1; this.k = min(1, this.k + dt * 1.15 / this.L); this.lost = 0; } else if ((this.lost = (this.lost ?? 0) + dt) > 14 && (this.k < .15 || this.k > .9)) { this.st = 'wait'; this.k = 0; } if (this.k >= 1) { this.st = 'bye'; this.rest = 5; this.say(LINES[this.n % LINES.length], '', 2.6); this.pay(); } }
    else { a = atan2(gull.pos.x - p.x, gull.pos.z - p.z); if ((this.rest -= dt) < 0) { this.st = 'gone'; this.rest = 25; this.g.visible = false; } }
    p.lerpVectors(this.a, this.b, this.k); if (this.k > .08 && this.k < .92) p.y = this.city.surface(p.x, p.z); this.g.position.copy(p); this.g.position.y += walk ? abs(sin(t * 6)) * .035 : 0; const y = this.g.rotation.y; this.g.rotation.y += atan2(sin(a - y), cos(a - y)) * min(1, dt * 4); this.g.rotation.z = walk ? sin(t * 6) * .035 : 0; this.g.rotation.x = .1;
  }
}
// for eighty seconds in every three and a half minutes, by the clock, so it is the same for everyone
export const siren = () => (Date.now() / 1000) % 210 < 80;
export class Siren {
  constructor(scene, cars) { this.c = cars.c.find(c => c.kind === 'amb'); this.cars = cars; this.k = 0; this.call = 99; this.lamps = [-1, 1].map(s => { const o = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshBasicMaterial({ color: '#2f7bff' })); o.s = s; scene.add(o); return o; }); this.pos = V(); }
  update(dt, t, gull, active) {
    const c = this.c, on = this.on = siren(), p = this.pos.set(c.x, c.y, c.z); this.cars.siren = on; this.front = false; const top = 1.75 * c.k; for (const o of this.lamps) { o.visible = on; if (on) { o.position.set(c.x - cos(c.a + PI / 2) * o.s * .42 + cos(c.a) * .5, c.y + top + .12, c.z - sin(c.a + PI / 2) * o.s * .42 + sin(c.a) * .5); o.material.color.set('#2f7bff').multiplyScalar((Math.floor(t * 7) + (o.s > 0 ? 1 : 0)) % 2 ? 4 : .4); } }
    if (!on) { if (this.was && this.k > .3 && !this.done) this.say('You lost the ambulance', '', 1.8); this.was = false; this.k = 0; this.done = false; return; } this.was = true; this.call += dt; const q = gull.pos, dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz), f = dx * cos(c.a) + dz * sin(c.a); this.near = d; this.front = active && !gull.on && !gull.wet && d < 42 && f > -4 && q.y - p.y < 22;
    if (this.front && !this.done && this.call < 7) { this.k = min(1, this.k + dt * clamp(c.v / 5, .12, 1.2) / 16); if (this.k >= 1) { this.done = true; this.say('The ambulance made it', 'You cleared the road', 3); this.pay(); } } if (this.near < 90 && (this.wail = (this.wail ?? 0) - dt) < 0) { this.wail = .62; this.tone((this.hi = !this.hi) ? 760 : 570, clamp(1 - cars0(d), 0, 1)); }
  }
  // the place to be: a little ahead, above the bonnet, and never inside a building on a bend
  ahead(city) { const c = this.c; let d = 7, x, z, h; for (; ; d -= 1.5) { x = c.x + cos(c.a) * d; z = c.z + sin(c.a) * d; h = inside(x, z) ? city.surface(x, z) : 0; if (h < c.y + 2.5 || d < 4) break; } return { x, y: max(c.y + 3.1, min(h, c.y + 2.5) + 2), z, yaw: PI / 2 - c.a, v: c.v }; }
  get close() { return !!this.on && !this.done && this.near < 30; }
  // everything in the way pulls in to the kerb
  scream() { const c = this.c, l = []; for (const q of this.cars.c) { if (q === c) continue; const dx = q.x - c.x, dz = q.z - c.z, f = dx * cos(c.a) + dz * sin(c.a), s = abs(-dx * sin(c.a) + dz * cos(c.a)); if (hypot(dx, dz) < 32 && (f > -2 || (q.e === c.e && q.d === c.d)) && s < 16) { q.shoo = 6; l.push(q.no); } } this.call = 0; return l; }
}
const cars0 = d => d / 90;

// Now and then the DART driver needs a break. Whoever takes the controls has to stop at every station on the line, once each
const EXCUSES = ['My tea has gone cold and I have had enough', 'I left the immersion on and have to run home', 'There is a sausage roll in Connolly with my name on it', 'I am bursting. I cannot hold it to Greystones', 'My mam is ringing and it is never a short one', 'I only meant to close my eyes for a minute'];
export class Shift {
  constructor(train) { this.t = train; this.st = 'rest'; this.rest = 40; this.done = new Set(); this.n = Math.floor(Math.random() * 6); this.pos = V(); this.say = this.call = this.pay = () => { }; }
  get left() { return stations.length - this.done.size; }
  // free: nobody else has the controls. me: you do
  update(dt, free, me, about) {
    const t = this.t, c = t.cars[t.dir > 0 ? 1 : 0].position; this.pos.set(c.x, c.y, c.z);
    if (this.st === 'rest') { if (free && !me && about && (this.rest -= dt) < 0) { this.st = 'call'; this.rest = 110; this.n++; this.call(`Driver here. ${EXCUSES[this.n % EXCUSES.length]}. Can a gull take over?`); } }
    else if (this.st === 'call') { if (me) this.begin(); else if (!free) this.off(60); else if ((this.rest -= dt) < 0) { this.off(80); this.say('The driver managed without you', '', 2); } }
    else if (this.st === 'on') { if (!me) { this.off(70); this.say('The driver is back at the wheel', 'No stops, no chips', 2.6); return; }
      for (let i = 0; i < stations.length; i++) { const d = (t.s - stations[i].s) * t.dir, was = this.was[i]; this.was[i] = d; if (d > 8.5 && was <= 8.5 && was > -20 && !this.done.has(i) && this.dir === t.dir) { this.off(70); this.say(`You skipped ${stations[i].name}`, 'The driver is raging. No chips for that', 3.4); return; } } this.dir = t.dir; }
  }
  begin() { this.st = 'on'; this.done.clear(); const i = this.t.station; if (i !== null && this.t.v < .1) this.done.add(i); this.was = stations.map(q => (this.t.s - q.s) * this.t.dir); this.dir = this.t.dir; this.say('You have the DART', `Stop at every station. ${this.left} to go`, 3.6); }
  // the doors have closed on a stop
  stop(i) { if (this.st !== 'on' || this.done.has(i)) return false; this.done.add(i); if (this.left) return true; this.off(150); this.say('Every station served', 'The driver owes you one', 3.4); this.pay(); return true; }
  off(rest) { this.st = 'rest'; this.rest = rest; this.done.clear(); }
}
