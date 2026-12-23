// The driver's desk: a working power and brake lever, buttons, gauges and a microphone, fitted over the console of the train model.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { stations, clamp } from './layout.js';
import { G } from './studio.js';
import { VMAX } from './dart.js';
const { sin, cos, PI, min, max, abs, round } = Math, FONT = '"Albert Sans","Helvetica Neue",Arial,sans-serif';
export const EYE = [8.5, 3.05, .66];
const BTN = { // x is away from the driver, z is to the right
  doors: { x: -.1, z: -.13, w: .1, d: .085, c: '#f2c640', t: 'DOORS' }, horn: { x: -.1, z: .02, w: .1, d: .085, c: '#dfe4e2', t: 'HORN' }, lights: { x: .07, z: -.13, w: .1, d: .06, c: '#8fd0f2', t: 'HEADLIGHTS' }, cab: { x: .07, z: .02, w: .1, d: .06, c: '#ffd9a0', t: 'CAB LIGHT' }, talk: { x: -.1, z: -.33, w: .1, d: .085, c: '#79d3a0', t: 'SPEAK' }, stop: { x: -.03, z: .19, r: .042, c: '#d42a20', t: 'EMERGENCY' } };
export class Cab {
  constructor(sky) {
    this.g = new THREE.Group(); this.g.visible = false; this.hit = []; this.lamp = {}; this.lever = 0; this.down = {}; this.light = false; this.t = 9;
    const std = (c, r = .55, m = 0, e) => sky.haze(new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), e), D = std('#262b2e', .62), D2 = std('#15181a', .75), S = std('#c3c9cb', .28, .7), R = std('#101213', .9);
    const add = (p, g, m, x = 0, y = 0, z = 0, k) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = false; o.receiveShadow = true; p.add(o); if (k) { o.userData.k = k; this.hit.push(o); } return o; }, rb = (w, h, d, r = .02) => new RoundedBoxGeometry(w, h, d, 4, r);
    const top = this.top = new THREE.Group(); top.position.set(9.55, 2.535, .66); top.rotation.z = .2; this.g.add(top);
    add(top, rb(.66, .16, 1.36, .035), D, 0, -.082, 0); add(top, rb(.07, .1, 1.38, .035), R, -.335, -.05, 0); add(top, rb(.5, .7, 1.26, .03), D2, .02, -.47, 0);
    // printed plate
    const plate = this.canvas(1600, 720, g => { g.fillStyle = '#31373a'; g.fillRect(0, 0, 1600, 720); g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 3; g.strokeRect(14, 14, 1572, 692); g.fillStyle = '#e9eeec'; g.textAlign = 'center'; const X = z => (z / 1.26 + .5) * 1600, Y = x => (.5 - x / .567) * 720; for (const k in BTN) { const b = BTN[k]; g.font = `500 ${k === 'stop' ? 25 : 27}px ${FONT}`; g.fillText(b.t, X(b.z), Y(b.x - (b.r ? .066 : b.w / 2 + .012)) + 22); } g.strokeStyle = '#f2c640'; g.lineWidth = 7; g.beginPath(); g.arc(X(BTN.stop.z), Y(BTN.stop.x), 70, 0, 7); g.stroke();
      const lx = X(.42); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; for (let i = -5; i <= 5; i++) { const y = Y(i * .036), w = i % 5 ? 20 : 38; g.strokeStyle = i > 0 ? '#c5d43c' : i < 0 ? '#ff7a66' : '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(lx + s * 62, y); g.lineTo(lx + s * (62 + w), y); g.stroke(); } } g.font = `500 28px ${FONT}`; g.textAlign = 'left'; g.fillStyle = '#c5d43c'; g.fillText('POWER', lx + 112, Y(.18) + 10); g.fillStyle = '#fff'; g.fillText('OFF', lx + 112, Y(0) + 10); g.fillStyle = '#ff7a66'; g.fillText('BRAKE', lx + 112, Y(-.18) + 10); });
    const lit = k => new Function('sh', `sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*max(night*${k.toFixed(2)},.05);\\n#include <opaque_fragment>');`); const pg = new THREE.PlaneGeometry(1.26, .567); pg.rotateX(-PI / 2); pg.rotateY(-PI / 2); add(top, pg, sky.haze(new THREE.MeshStandardMaterial({ map: plate.t, roughness: .6 }), lit(.42)), -.005, .0025, 0);
    // buttons
    for (const k in BTN) { const b = BTN[k], m = new THREE.MeshStandardMaterial({ color: b.c, roughness: .35, emissive: b.c, emissiveIntensity: 0 }); if (b.r) { add(top, new THREE.CylinderGeometry(.027, .03, .03, 24), S, b.x, .014, b.z); const o = add(top, new THREE.CylinderGeometry(b.r, b.r * .82, .026, 32), m, b.x, .044, b.z, k); o.userData.y = .044; this.lamp[k] = o; } else { add(top, rb(b.w * .92 + .012, .014, b.d + .02, .006), D2, b.x, .006, b.z); const o = add(top, rb(b.w * .82, .026, b.d, .008), m, b.x, .019, b.z, k); o.userData.y = .019; this.lamp[k] = o; } }
    // lever
    add(top, rb(.44, .02, .07, .008), R, 0, .003, .42); const L = this.arm = new THREE.Group(); L.position.set(0, -.05, .42); top.add(L); add(L, new THREE.CylinderGeometry(.011, .014, .2, 14), S, 0, .1, 0, 'lever'); add(L, new THREE.SphereGeometry(.026, 18, 12), R, 0, .06, 0); const kn = add(L, new THREE.CapsuleGeometry(.024, .09, 8, 18).rotateX(PI / 2), std('#1a1d1f', .4), 0, .215, 0, 'lever'); add(L, new THREE.CylinderGeometry(.0245, .0245, .012, 20).rotateX(PI / 2), std('#c5d43c', .4), 0, .215, 0); const box = add(L, new THREE.BoxGeometry(.12, .3, .2), new THREE.MeshBasicMaterial({ visible: false }), 0, .15, 0, 'lever');
    // microphone on a gooseneck
    { const c = new THREE.CatmullRomCurve3([[.17, 0, -.5], [.17, .09, -.5], [.12, .2, -.495], [.02, .25, -.48], [-.06, .235, -.465]].map(p => new THREE.Vector3(...p))); add(top, new THREE.CylinderGeometry(.034, .04, .024, 28), D2, .17, .012, -.5, 'talk'); add(top, new THREE.TubeGeometry(c, 36, .0075, 10), S, 0, 0, 0, 'talk'); const h = add(top, new THREE.CapsuleGeometry(.024, .042, 8, 18).rotateZ(PI / 2 - .25), R, -.095, .222, -.458, 'talk'); this.ring = add(top, new THREE.TorusGeometry(.0255, .004, 8, 24).rotateY(PI / 2).rotateZ(-.25), new THREE.MeshStandardMaterial({ color: '#79d3a0', emissive: '#4dff9a', emissiveIntensity: 0 }), -.068, .229, -.463); add(top, new THREE.BoxGeometry(.2, .16, .14), new THREE.MeshBasicMaterial({ visible: false }), -.06, .21, -.46, 'talk'); }
    // gauges
    const b = new THREE.Group(); b.position.set(.3, .075, 0); top.add(b); b.rotation.z = -.62; add(b, rb(.1, .25, 1.3, .03), D, .056, 0, 0); this.sc = this.canvas(1792, 304, () => { }); const sg = new THREE.PlaneGeometry(1.24, .21); sg.rotateY(-PI / 2); add(b, sg, new THREE.MeshBasicMaterial({ map: this.sc.t, toneMapped: true }), .003, 0, 0);
    this.lampL = new THREE.PointLight('#ffd6a0', 0, 3.4, 1.6); this.lampL.position.set(8.9, 3.5, .5); this.g.add(this.lampL); this.fill = new THREE.PointLight('#dfeaf0', 0, 2.6, 1.4); this.fill.position.set(8.7, 3.3, .7); this.g.add(this.fill);
    this.ray = new THREE.Raycaster(); this.nd = new THREE.Vector2();
  }
  canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g, t }; }
  attach(train) { const c = train.cars[train.dir > 0 ? 1 : 0]; if (this.car !== c) { c.add(this.g); this.car = c; this.g.rotation.y = train.dir > 0 ? 0 : PI; } this.g.visible = true; }
  hide() { this.g.visible = false; }
  pick(x, y, cam) { this.nd.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); this.ray.setFromCamera(this.nd, cam); const h = this.ray.intersectObjects(this.hit, false)[0]; return h ? h.object.userData.k : null; }
  update(dt, me, o) {
    const n = G.night.value, want = me.power > .01 ? me.power : -me.brake; this.lever += (want - this.lever) * min(1, dt * 14); this.arm.rotation.z = -this.lever * .62;
    const on = { doors: o.ready ? .55 + .45 * sin(o.T * 5) : me.wantDoor ? 1 : 0, horn: 0, lights: me.lamps === false ? 0 : .8, cab: this.light ? .8 : 0, talk: o.talking ? 1 : 0, stop: o.stopped ? 1 : 0 };
    for (const k in this.lamp) { const m = this.lamp[k], p = this.down[k] = max(0, (this.down[k] ?? 0) - dt); m.position.y += (m.userData.y - (p > 0 || o.held === k ? .011 : 0) - m.position.y) * min(1, dt * 30); m.material.emissiveIntensity = on[k] * .9 + n * .16; } this.ring.material.emissiveIntensity = o.talking ? 2 : n * .2; this.lampL.intensity = this.light ? 1.5 : n * .16; this.fill.intensity = .75 * (1 - n);
    if ((this.t += dt) > .08) { this.t = 0; this.draw(me, o); }
  }
  draw(me, o) {
    const { g, t } = this.sc, W = 1792, H = 304; g.fillStyle = '#0c1012'; g.fillRect(0, 0, W, H); g.lineCap = 'butt';
    const dial = (x, r, v, c, a, b, ticks) => { const A = q => PI * .8 + q * PI * 1.4; g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(x, 164, r, A(0), A(1)); g.stroke(); g.strokeStyle = c; g.beginPath(); g.arc(x, 164, r, A(0), A(clamp(v, .001, 1))); g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i <= ticks; i++) { const q = A(i / ticks); g.beginPath(); g.moveTo(x + cos(q) * (r - 20), 164 + sin(q) * (r - 20)); g.lineTo(x + cos(q) * (r - 10), 164 + sin(q) * (r - 10)); g.stroke(); } g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `300 ${r * .72}px ${FONT}`; g.fillText(a, x, 182); g.fillStyle = 'rgba(255,255,255,.6)'; g.font = `400 26px ${FONT}`; g.fillText(b, x, 232); };
    dial(190, 126, me.v / VMAX, '#c5d43c', round(me.v * 8), 'km/h', 10); const p = this.lever; dial(1602, 126, abs(p), p < 0 ? '#ff6b57' : '#c5d43c', round(abs(p) * 100), p < -.02 ? 'brake %' : 'power %', 5);
    g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.6)'; g.font = `400 30px ${FONT}`; g.fillText(o.st, 392, 78); g.fillStyle = '#fff'; g.font = `300 74px ${FONT}`; g.fillText(o.name, 390, 154, 1010); g.fillStyle = o.warn ? '#ff8a78' : '#c5d43c'; g.font = `400 34px ${FONT}`; g.fillText(o.info, 392, 206, 1010);
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(392, 250, 1000, 3); for (const s of stations) { g.fillStyle = s === o.next ? '#fff' : 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(392 + s.f * 1000, 251.5, s === o.next ? 9 : 6, 0, 7); g.fill(); } g.fillStyle = '#c5d43c'; g.beginPath(); g.arc(392 + o.f * 1000, 251.5, 11, 0, 7); g.fill(); t.needsUpdate = true;
  }
}
