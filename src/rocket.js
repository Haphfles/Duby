// A small launch station on the bed of the sea, and the rocket that leaves from it for somebody else's city.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { C0, ground, clamp } from './layout.js';
import { G } from './studio.js';
import { dot } from './dart.js';
import { SIZE } from './bird.js';
const { sin, cos, PI, hypot, atan2, abs, max, min, random } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const tint = (g, h) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(h), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const cyl = (a, b, h, x, y, z, c, n = 24) => tint(new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z), c), rb = (w, h, d, r, x, y, z, c, ry = 0) => tint(new RoundedBoxGeometry(w, h, d, 3, r).rotateY(ry).translate(x, y, z), c), ball = (r, x, y, z, c, sy = 1) => tint(new THREE.SphereGeometry(r, 24, 16).scale(1, sy, 1).translate(x, y, z), c), tor = (R, r, x, y, z, c, rx = PI / 2, ry = 0) => tint(new THREE.TorusGeometry(R, r, 10, 36).rotateX(rx).rotateY(ry).translate(x, y, z), c), lathe = (p, c, n = 36) => tint(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n), c), bar = (a, b, r, c) => { const p = V(...a), d = V(...b).sub(p); return tint(new THREE.CylinderGeometry(r, r, d.length(), 8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())).translate(p.x + d.x / 2, p.y + d.y / 2, p.z + d.z / 2), c); };
const NOSE = 10.35, DOME = [6.6, 0, .4], T0 = 2.1; // where the pilot sits, and how long the count takes

// level sand near the glass, on the side you see first
export function bed() { let b = null; for (let a = 1.9; a < 2.75; a += .025) for (let e = 15; e < 24; e += 1.5) { const x = C0.x + cos(a) * (C0.r - e), z = C0.z + sin(a) * (C0.r - e), y = ground(x, z); let r = 0; for (let k = 0; k < 8; k++) for (const q of [3, 7]) r = max(r, abs(ground(x + cos(k * .785) * q, z + sin(k * .785) * q) - y)); const v = -r - abs(a - 2.3) * 2 - e * .05; if (!b || v > b.v) b = { v, x, z, a: atan2(x - C0.x, z - C0.z) }; } return b; }

export function station() {
  const W = '#e9ece8', D = '#2c3a48', Y = '#ffc62e', P = [cyl(4.3, 4.7, .7, 0, .35, 0, '#c9d0cf', 40), cyl(3.7, 3.7, .12, 0, .74, 0, D, 40), tor(2.9, .09, 0, .82, 0, Y), tor(1.5, .09, 0, .82, 0, W)];
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; P.push(rb(.8, .2, .34, .04, sin(a) * 4.12, .72, cos(a) * 4.12, i % 2 ? Y : D, a)); } for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .3; P.push(cyl(.26, .36, 3, sin(a) * 4.2, -1.2, cos(a) * 4.2, '#8d999c', 12)); }
  // the tower, with an arm to the cockpit
  { const X = -3.1, H = 11.6, w = .55, R = '#e2452f', c = [[-w, -w], [w, -w], [w, w], [-w, w]]; for (const [x, z] of c) P.push(bar([X + x, .6, z], [X + x, H, z], .07, R)); for (let k = 0; k < 9; k++) { const y = .8 + k * 1.2; c.forEach(([x, z], i) => { const [u, v] = c[(i + 1) % 4]; P.push(bar([X + x, y, z], [X + u, y, v], .045, R), bar([X + x, y, z], [X + u, y + 1.2, v], .035, R)); }); } P.push(rb(1.5, .14, 1.5, .04, X, H, 0, W), bar([X, H, 0], [X, H + 1.5, 0], .04, D)); }
  // where you wait
  const [x, , z] = DOME; P.push(cyl(2.5, 2.8, .9, x, .45, z, '#c9d0cf', 36), tor(2.42, .13, x, .95, z, '#e2452f'), cyl(2.3, 2.3, .06, x, .93, z, '#f0d9a8', 30), tint(new THREE.CylinderGeometry(.8, .8, 2.4, 20).rotateZ(PI / 2).translate(3.9, 1.1, .2), W), tor(.82, .09, 3.2, 1.1, .2, D, 0, PI / 2), tor(.82, .09, 4.3, 1.1, .2, D, 0, PI / 2));
  P.push(rb(1.7, .6, .5, .08, x, 1.25, z + .9, '#1f8fa3'), rb(1.8, .08, .62, .03, x, 1.58, z + .9, W)); for (const k of [-1, 0, 1]) P.push(rb(.46, .1, .46, .04, x + k * .62, 1.25, z - 1, '#ef7a2a'), rb(.46, .5, .1, .04, x + k * .62, 1.5, z - 1.24, '#ef7a2a')); P.push(cyl(.05, .05, 1.7, x, 3.9, z, D, 8), tint(new THREE.SphereGeometry(.7, 20, 8, 0, 2 * PI, 0, 1.1).rotateX(2.2).translate(x, 5, z + .1), W));
  // the sign
  P.push(rb(5.4, 1.75, .26, .1, 2.1, 3.2, 4.5, D), bar([.1, -.6, 4.5], [.1, 2.4, 4.5], .1, '#8d999c'), bar([4.1, -.6, 4.5], [4.1, 2.4, 4.5], .1, '#8d999c'));
  return mergeGeometries(P);
}
function hull() {
  const C = '#f6f1e4', R = '#e2452f', B = '#1f8fa3', P = [lathe([[0, 1.5], [.8, 1.5], [1.02, 2], [1.4, 3.6], [1.52, 5.2], [1.42, 7], [1.22, 8.5], [1.06, 9.3], [0, 9.3]], C), lathe([[1.17, 2.72], [1.29, 2.7], [1.47, 3.7], [1.44, 3.72]], R), lathe([[1.4, 7.35], [1.43, 7.3], [1.27, 8.5], [1.22, 8.5]], R), cyl(.55, .85, .6, 0, 1.25, 0, '#39434b'), tor(1.07, .1, 0, 9.32, 0, R), tor(.5, .09, 0, 6, 1.5, B, 0), ball(.44, 0, 6, 1.24, '#ffe3a0')];
  const f = new THREE.Shape(); f.moveTo(.95, 4.2); f.bezierCurveTo(1.9, 3.8, 2.6, 2.6, 2.55, .85); f.bezierCurveTo(2.2, 1.6, 1.6, 1.9, .9, 2); for (let i = 0; i < 3; i++) P.push(tint(new THREE.ExtrudeGeometry(f, { depth: .14, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }).translate(0, 0, -.07).rotateY(i / 3 * 2 * PI + PI / 6), i ? B : R)); P.push(rb(.9, .16, .9, .06, 0, 9.5, 0, B)); return mergeGeometries(P);
}
const sign = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#0d1730'; g.fillRect(0, 0, 1024, 300); g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { g.globalAlpha = .2 + (i * 37 % 60) / 100; g.fillRect((i * 263) % 1024, (i * 151) % 300, 3, 3); } g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd54a'; g.font = '700 138px "Albert Sans","Helvetica Neue",Arial,sans-serif'; g.fillText('Space City', 512, 118, 960); g.fillStyle = '#9fe6ff'; g.font = '500 58px "Albert Sans","Helvetica Neue",Arial,sans-serif'; g.fillText('One way. No refunds.', 512, 234, 960); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// everything that moves. o is the door it belongs to: o.k is the station
export function rocket(o, scene, sky) {
  const std = x => sky.haze(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, ...x })), base = o.k, top = V(), lit = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }), add = (g, m, p, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); p.add(q); return q; };
  add(new THREE.PlaneGeometry(5.1, 1.5), new THREE.MeshBasicMaterial({ map: sign(), color: '#dfe6ea' }), base, 2.1, 3.2, 4.65); add(new THREE.PlaneGeometry(5.1, 1.5).rotateY(PI), new THREE.MeshBasicMaterial({ map: sign(), color: '#dfe6ea' }), base, 2.1, 3.2, 4.35);
  const glass = new THREE.MeshStandardMaterial({ color: '#bff0ff', transparent: true, opacity: .24, roughness: .04, emissive: '#5fc4e0', emissiveIntensity: .25, depthWrite: false }); add(new THREE.SphereGeometry(2.4, 32, 16, 0, 2 * PI, 0, PI / 2), glass, base, DOME[0], .95, DOME[2]).renderOrder = 3; add(new THREE.SphereGeometry(.24, 14, 10), lit('#ffd58a', 2.2), base, DOME[0], 2.9, DOME[2]);
  const warn = add(new THREE.SphereGeometry(.24, 14, 10), lit('#ff3b2a', 2), base, -3.1, 13.2, 0), lamps = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2; lamps.push(add(new THREE.SphereGeometry(.13, 10, 8), lit('#8ff0ff', 1.6), base, sin(a) * 3.35, .86, cos(a) * 3.35)); }
  const r = new THREE.Group(); r.rotation.order = 'YXZ'; const h = add(hull(), std({ roughness: .35 }), r); h.castShadow = h.receiveShadow = true; add(new THREE.SphereGeometry(1.12, 30, 20).scale(1, 1.25, 1), Object.assign(glass.clone(), { opacity: .32 }), r, 0, NOSE, 0).renderOrder = 3; add(mergeGeometries([...[0, 1].map(i => tint(new THREE.TorusGeometry(1.13, .035, 8, 60).scale(1, 1.25, 1).rotateY(PI / 4 + i * PI / 2).translate(0, NOSE, 0), '#e2452f')), cyl(.2, .26, .14, 0, 11.75, 0, '#e2452f', 16), cyl(.04, .04, .5, 0, 11.95, 0, '#39434b', 8), ball(.13, 0, 12.25, 0, '#e2452f')]), h.material, r);
  const hot = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), fl = [add(new THREE.ConeGeometry(.8, 5, 20, 1, true).rotateX(PI).translate(0, -2.5, 0), hot(new THREE.Color('#ff8a2a').multiplyScalar(2)), r, 0, 1, 0), add(new THREE.ConeGeometry(.45, 3, 16, 1, true).rotateX(PI).translate(0, -1.5, 0), hot(new THREE.Color('#ffe9a8').multiplyScalar(2.6)), r, 0, 1, 0)]; for (const f of fl) f.visible = false; scene.add(r);
  // a buoy on the surface, so you know where to dive
  const buoy = new THREE.Group(); { const q = add(mergeGeometries([cyl(.75, .55, .7, 0, .05, 0, '#e2452f'), tor(.72, .12, 0, .3, 0, '#f6f1e4'), bar([0, .4, 0], [0, 2.5, 0], .06, '#39434b'), tint(new THREE.ConeGeometry(.3, .8, 14).translate(0, 2.2, 0), '#f6f1e4'), ...[0, 1, 2].map(i => rb(.06, .4, .34, .02, sin(i * 2.09) * .3, 1.85, cos(i * 2.09) * .3, '#1f8fa3', i * 2.09))]), h.material, buoy); q.castShadow = true; } const wink = add(new THREE.SphereGeometry(.13, 12, 8), lit('#ffd54a', 2.4), buoy, 0, 2.72, 0); scene.add(buoy);
  const rope = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineBasicMaterial({ color: '#d9d2bd', transparent: true, opacity: .5 })); rope.frustumCulled = false; scene.add(rope);
  // bubbles below the waves, steam above them
  const N = 260, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3).fill(-999), 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.1, map: dot(), color: '#f2fbff', transparent: true, opacity: .75, depthWrite: false })); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts); const bits = Array.from({ length: N }, () => ({ t: 0, v: V(), wet: 1 })); let bi = 0, tick = 0;
  const puff = (x, y, z, s, vy, life) => { const i = bi = (bi + 1) % N, a = random() * 6.3, k = s * (.3 + random() * .7), b = bits[i]; g.attributes.position.setXYZ(i, x + cos(a) * k * .3, y, z + sin(a) * k * .3); b.v.set(cos(a) * k, vy * (.6 + random() * .8), sin(a) * k); b.t = life * (.6 + random() * .6); b.wet = y < G.sea.value; };
  const at = o.at.clone(), side = o.face + 1.75, S = V(sin(side), 0, cos(side)); r.position.copy(at); r.rotation.y = o.face; let t = -1, up = 0, shot = 0;
  o.exit = V(at.x, 5, at.z); o.deep = true;
  o.fly = {
    get on() { return t >= 0; }, get t() { return t; }, start() { t = 0; up = 0; shot = -1; this.n = 0; this.out = 0; this.from = null; },
    // hands back true once there is nothing left to see but stars
    step(dt, gull, { say, fx, splash }) {
      t += dt; const q = t - T0, b = gull.b.g; this.from ??= gull.pos.clone(); 
      const c = 3 - Math.floor((t - .6) / .5); if (t > .6 && c > 0 && c !== this.n) { this.n = c; say(String(c), '', .5); fx('click'); }
      if (q > 0) { if (!this.gone) { this.gone = 1; say('', '', .01); } up = 9 * q * q + (q > 1.6 ? 5 * (q - 1.6) ** 3 : 0); if ((this.snd = (this.snd ?? 0) - dt) < 0) { this.snd = .11; fx('jet'); } } else this.gone = 0;
      const j = t > 1.1 ? .05 * min(1, t - 1.1) * (q > 2.4 ? .4 : 1) : 0; r.position.set(at.x + (random() - .5) * j, at.y + up, at.z + (random() - .5) * j);
      // she goes in after the rocket has moved, or she is left behind
      top.set(0, NOSE - .22, 0).applyEuler(r.rotation).add(r.position);
      const k = sm(0, .55, t), z = SIZE * (1 + 1.05 * k); gull.wet = false; gull.pos.lerpVectors(this.from, top, k); if (t < .55) gull.pos.y += sin(k * PI) * 1.6; b.position.copy(gull.pos); b.scale.setScalar(z); b.rotation.set(0, side - .75 + .3 * sin(t * 2.6), 0); gull.b.pose(0, 0, 1, t); b.visible = true; gull.yaw = o.face;
      const sea = G.sea.value, wet = r.position.y + 1 < sea; for (const f of fl) { f.visible = q > -.35; f.scale.set(1 + random() * .2, (wet ? .5 : 1.25) * (.8 + random() * .4) * sm(-.35, .3, q), 1 + random() * .2); }
      if (t > 1.1) for (let i = 0; i < 4; i++) puff(r.position.x, max(r.position.y + .8, at.y + 1), r.position.z, wet ? 5 : 3, wet ? 5 : -7, wet ? 2.2 : 1.1);
      if (!this.out && r.position.y + 11 > sea) { this.out = 1; for (let i = 0; i < 3; i++) splash(at.x, sea, at.z); fx('splash'); } if (this.out === 1 && r.position.y > sea) { this.out = 2; splash(at.x, sea, at.z); splash(at.x, sea, at.z); fx('splash'); }
      night(q > 4.1 ? sm(4.1, 5.2, q) : 0, dt); return q > 5.5;
    },
    // from beside the pad, then the surface, then over its shoulder with Dublin falling away
    camera(P, Q) { const q = t - T0, y = r.position.y, n = q < 1.95 ? 0 : q < 3 ? 1 : 2, sea = G.sea.value; if (n === 0) { P.copy(at).addScaledVector(S, 19 - 2 * sm(0, 2, t)); P.y = max(at.y + 5.5 + up * .5, ground(P.x, P.z) + 1.5); P.y = min(P.y, sea - 2); Q.set(at.x, y + 6.4, at.z); } else if (n === 1) { P.copy(at).addScaledVector(S, 34); P.y = sea + 5; Q.set(at.x, max(y + 4, sea + 4), at.z); } else { const a = side + .5 + (q - 3) * .22, d = 11; P.set(at.x + sin(a) * d, y + 17.5, at.z + cos(a) * d); Q.set(at.x, y + 6.6, at.z); } const c = n !== shot; shot = n; return { cut: c, fov: n === 2 ? 62 : 52, k: n === 1 ? 14 : 1e5 }; },
    reset() { t = -1; up = 0; r.position.copy(at); for (const f of fl) f.visible = false; night(0); },
  };
  return (T, dt) => {
    const sea = G.sea.value, e = T % 1.6; warn.material.color.set('#ff3b2a').multiplyScalar(e < .8 ? 2.4 : .25); wink.material.color.set('#ffd54a').multiplyScalar((T + .8) % 2 < .35 ? 3 : .5); lamps.forEach((l, i) => l.material.color.set('#8ff0ff').multiplyScalar(floorMod(T * 5 - i, 8) < 1.6 ? 2.6 : .7));
    const bx = at.x - S.x * 9, bz = at.z - S.z * 9; buoy.position.set(bx, sea + .12 * sin(T * 1.5), bz); buoy.rotation.set(.1 * sin(T * 1.1), 0, .12 * sin(T * 1.4 + 1)); const l = rope.geometry.attributes.position; l.setXYZ(0, bx, sea - .3, bz); l.setXYZ(1, at.x - S.x * 6, at.y, at.z - S.z * 6); l.needsUpdate = true; o.exit.y = sea + 5;
    if (t < 0 && (tick -= dt) < 0) { tick = .22; puff(at.x, at.y + 1.2, at.z, .7, 3.4, 4); }
    const p = g.attributes.position; bits.forEach((b, i) => { if (b.t <= 0) return; b.t -= dt; const y = p.getY(i) + b.v.y * dt; if (b.t <= 0 || (b.wet && y > sea)) { b.t = 0; p.setY(i, -999); return; } b.v.x *= 1 - dt; b.v.z *= 1 - dt; p.setXYZ(i, p.getX(i) + b.v.x * dt, y, p.getZ(i) + b.v.z * dt); }); p.needsUpdate = true;
  };
}
const floorMod = (a, n) => ((a % n) + n) % n;
// the sky running out
let sc, stars; function night(k, dt = 0) {
  if (!k) { sc?.remove(); sc = null; return; } if (!sc) { sc = document.createElement('canvas'); sc.id = 'space'; sc.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:40;pointer-events:none'; document.body.append(sc); sc.width = min(1600, innerWidth * 1.5); sc.height = sc.width * innerHeight / innerWidth; stars = Array.from({ length: 260 }, () => [random() * 6.283, random(), .4 + random()]); }
  sc.style.opacity = k; const g = sc.getContext('2d'), w = sc.width, h = sc.height, R = hypot(w, h) / 2; g.fillStyle = '#03050c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#dfeaff'; g.lineCap = 'round'; for (const s of stars) { s[1] += dt * s[2] * (.25 + s[1]) * 1.3; if (s[1] > 1) s[1] = .02; const a = s[1] ** 1.5 * R, b = a + 4 + s[1] * s[2] * 60 * k; g.globalAlpha = min(1, s[1] * 2); g.lineWidth = .8 + s[1] * 2; g.beginPath(); g.moveTo(w / 2 + cos(s[0]) * a, h / 2 + sin(s[0]) * a); g.lineTo(w / 2 + cos(s[0]) * b, h / 2 + sin(s[0]) * b); g.stroke(); } g.globalAlpha = 1;
}
