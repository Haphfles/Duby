// A direct hit deserves a replay-worthy moment: time slows, the camera drops to street level and watches it land.
import * as THREE from 'three';
import { signals } from './streets.js';
import { clamp, mix, sm, inside } from './layout.js';
const { sin, cos, PI, hypot, atan2, max, min, sqrt } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export class Moment {
  constructor(scene, sky, city) {
    this.city = city; this.on = null; this.marks = []; const m = sky.haze(new THREE.MeshStandardMaterial({ color: '#fbfaf2', roughness: .28 })), g = new THREE.SphereGeometry(1, 14, 10); this.m = m; this.g = g;
    this.n = 46; this.d = new THREE.InstancedMesh(g, m, this.n); this.d.frustumCulled = false; this.d.count = 0; scene.add(this.d); this.p = Array.from({ length: this.n }, () => ({ p: V(), v: V(), s: 0 })); this.M = new THREE.Matrix4(); this.scene = scene; this.P = V(); this.Q = V(); this.fov = 40;
  }
  // q is the person, shot the thing falling on them, bird where it came from
  start(q, shot, bird) {
    if (this.on) return false; const h = q.y + 1.5, back = atan2(q.x - bird.x, q.z - bird.z); const near = [...this.city.posts, ...signals.map(s => [s.x, s.z])].filter(([x, z]) => hypot(x - q.x, z - q.z) < 6); let best = null; for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, r = 3.5, x = q.x + sin(a) * r, z = q.z + cos(a) * r; if (!inside(x, z, 2)) continue; let clear = 1; for (let k = 1; k <= 5; k++) { const t = k / 5; if (this.city.surface(mix(q.x, x, t), mix(q.z, z, t)) > q.y + .75) clear = 0; } for (const [px, pz] of near) { const u = clamp(((px - q.x) * sin(a) + (pz - q.z) * cos(a)) / (r + .6), 0, 1) * (r + .6); if (hypot(px - q.x - sin(a) * u, pz - q.z - cos(a) * u) < .75) clear = min(clear, .25); } const face = cos(a - q.a), sky = cos(a - back), k = this.sun, sl = k ? hypot(k.x, k.z) : 1, light = k ? (sin(a) * k.x + cos(a) * k.z) / (sl || 1) : 0, v = clear * 4 + face * .5 + sky * .7 + light * 1.1; if (!best || v > best.v) best = { v, a, clear }; } if (!best) return false;
    this.on = { q, shot, bird, a: best.a, t: 0, hit: -1, side: Math.random() < .5 ? 1 : -1, r: best.clear > .5 ? 3.5 : 2.4 }; return true;
  }
  impact(q, at) {
    const y = q.y + 1.72 * (q.h ?? 1); for (const o of this.p) { const a = Math.random() * 6.3, s = .5 + Math.random() * 2.1; o.p.set(q.x, y, q.z); o.v.set(cos(a) * s, .6 + Math.random() * 2.6, sin(a) * s); o.s = .012 + Math.random() * .026; } this.d.count = this.n; this.life = 1.2;
    const g = new THREE.Group(); for (const [x, yy, z, s, f] of [[0, 0, 0, .115, .42], [.07, -.03, .05, .06, .6], [-.06, -.02, .06, .055, .7], [.03, -.075, .115, .032, 1.9], [-.05, -.06, .1, .026, 1.6], [.1, -.06, -.02, .03, 1.4]]) { const o = new THREE.Mesh(this.g, this.m); o.position.set(x, yy, z); o.scale.set(s, s * f, s); g.add(o); } this.scene.add(g); this.marks.push({ g, q, t: 16 }); if (this.on && this.on.q === q) this.on.hit = 0;
  }
  // returns how fast the world should run
  time(dt) { const o = this.on; if (!o) return 1; o.t += dt; if (o.hit >= 0) o.hit += dt; { const q = o.q, w = o.a + o.side * .25; q.a += atan2(sin(w - q.a), cos(w - q.a)) * min(1, dt * 5); } if (o.t > 4 || o.hit > 1.75 || (o.hit < 0 && o.q.dead)) { this.on = null; return 1; } return o.hit < 0 ? .2 : o.hit < .75 ? .11 : mix(.11, .7, sm(.75, 1.75, o.hit)); }
  skip() { if (this.on && this.on.hit > .35) this.on = null; }
  update(dt) {
    if (this.life > 0) { this.life -= dt; this.p.forEach((o, i) => { o.v.y -= 9.8 * dt; o.p.addScaledVector(o.v, dt); const f = this.city.surface(o.p.x, o.p.z) + .01; if (o.p.y < f) { o.p.y = f; o.v.set(0, 0, 0); } const s = o.s * min(1, max(0, this.life) * 3); this.M.makeScale(s, s, s).setPosition(o.p); this.d.setMatrixAt(i, this.M); }); this.d.instanceMatrix.needsUpdate = true; if (this.life <= 0) this.d.count = 0; }
    for (const k of [...this.marks]) { k.t -= dt; const q = k.q, h = q.h ?? 1; if (k.t < 0 || q.dead) { this.scene.remove(k.g); this.marks.splice(this.marks.indexOf(k), 1); continue; } const jump = q.shock > 0 ? q.bob ?? 0 : 0; k.g.position.set(q.x, q.y + 1.795 * h * .98 + jump, q.z); k.g.rotation.y = q.a; }
  }
  camera() { const o = this.on, q = o.q, e = sm(0, 1, clamp(o.t / 1.1, 0, 1)), a = o.a + o.side * (.34 - o.t * .13), hit = max(0, o.hit), r = o.r * mix(1, .74, e) - .25 * sm(0, .5, hit), kick = o.hit >= 0 ? Math.exp(-hit * 7) * .035 : 0; const x = q.x + sin(a) * r, z = q.z + cos(a) * r, g = this.city.surface(x, z); this.P.set(x + sin(hit * 71) * kick, max(q.y + mix(.75, 1.05, e), g + .35) + sin(hit * 83) * kick, z); const head = q.y + 1.5; // follow the drop down, then settle on the face
    const y = o.hit < 0 && o.shot ? clamp(o.shot.position.y, head, head + 2.6) : head; this.Q.set(q.x, mix(head + .12, y, .55 * (1 - sm(0, .2, hit))), q.z); this.fov = mix(58, 36, sm(.1, 1, e)) - 3 * sm(0, .6, hit); return this; }
}
