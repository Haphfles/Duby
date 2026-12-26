// A computer you sit in front of: another app runs on its screen, and the gull looks on, one wing following the pointer.
// The picture is drawn over the app with a hole where the screen is, so what stands in front really is in front
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Bird, FEET, SIZE } from './bird.js';
import { Neck } from './fitting.js';
import { scarf } from './net.js';
import { wear } from './goods.js';
const { abs, PI, min, max, sin, cos, exp, hypot, random } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => max(a, min(b, v)), $ = id => document.getElementById(id);
const tint = (g, h) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(h), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const rb = (w, h, d, r, x, y, z, c, rx = 0, ry = 0, rz = 0) => tint(new RoundedBoxGeometry(w, h, d, 3, r).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz))).translate(x, y, z), c), ball = (r, x, y, z, c, a = 1, b = 1, d = 1) => tint(new THREE.SphereGeometry(r, 28, 20).scale(a, b, d).translate(x, y, z), c), cyl = (a, b, h, x, y, z, c) => tint(new THREE.CylinderGeometry(a, b, h, 28).translate(x, y, z), c);
const own = /(beforeidie\.live|workers\.dev|github\.io)$/.test(location.hostname), AT = (own ? '' : self.DUBLIN_DEV?.server?.replace(/^ws/, 'http') ?? 'https://haphfles.github.io') + '/Typp/';
export const APPS = {
  type: { name: 'Font creator', path: 'font-creator/', wall: '#cfd8d8', desk: '#b98f62', body: '#1b1f22', says: ['I’d click that one', 'Is that an R or a broken chair?', 'I know a pigeon who only uses Arial', 'Curvier. No, less', 'What does this button do?', 'That one looks like a chip. Keep it', 'Do we get paid for this?'] },
  shirt: { name: 'T-shirt studio', path: 'tshirt-studio/', wall: '#e2c9a4', desk: '#8f623c', body: '#e4dac2', says: ['Does it come with wing holes?', 'I’d wear that', 'Put a chip on it', 'Is it machine washable?', 'What does this button do?', 'My cousin in Bray would love that'] },
};
export class Mac {
  constructor(w) { Object.assign(this, w); this.on = false; this.el = $('mac'); $('macx').onclick = () => this.close(); addEventListener('resize', () => this.on && this.size()); this.el.addEventListener('pointermove', e => this.point(e.clientX, e.clientY)); }
  build() {
    if (this.R) return; const R = this.R = new THREE.WebGLRenderer({ canvas: $('macv'), alpha: true, antialias: true }); R.setClearColor(0, 0); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; this.S = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, .1, 30); this.cam.position.z = 1 / Math.tan(PI / 12);
    this.S.add(new THREE.HemisphereLight('#ffffff', '#a58f78', 1.7)); const k = new THREE.DirectionalLight('#fff0dc', 2.6); k.position.set(-2, 3.4, 3.2); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.normalBias = .01; Object.assign(k.shadow.camera, { left: -2.6, right: 2.6, top: 2, bottom: -2 }); this.S.add(k);
    this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: THREE.DoubleSide }); this.hole = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0, opacity: 0, blending: THREE.NoBlending, toneMapped: false })); this.S.add(this.hole);
    const b = this.b = new Bird(this.S, { haze: m => m }, .66); this.scarf = scarf(b, { haze: m => m }, '#e8432e'); b.g.traverse(o => { if (o.isMesh && o.material !== this.scarf) { o.material = this.mat; o.castShadow = o.receiveShadow = true; } }); b.g.rotation.y = PI; this.neck = new Neck(b); this.at = V(.5, -.9, .85); this.duck = 0; this.wing = 0; this.aim = V(-1, .3, 0); this.look = [0, 0];
    // somebody has to hold the mouse
    { const s = '#2c4a52', P = [ball(.2, 0, .52, 0, '#5a3d2a', 1, 1.12, 1.05), cyl(.075, .09, .2, 0, .28, 0, '#d9a583'), ball(.05, -.2, .5, 0, '#d9a583', .5, 1, .8), ball(.05, .2, .5, 0, '#d9a583', .5, 1, .8), rb(.92, .5, .36, .16, 0, -.02, 0, s), ball(.2, -.42, .04, 0, s, .9, .8, .9), ball(.2, .42, .04, 0, s, .9, .8, .9), tint(new THREE.TorusGeometry(.225, .024, 10, 40, PI).translate(0, .53, 0), '#f0b92c'), cyl(.085, .085, .07, 0, 0, 0, '#f0b92c').rotateZ(PI / 2).translate(-.225, .5, 0), cyl(.085, .085, .07, 0, 0, 0, '#f0b92c').rotateZ(PI / 2).translate(.225, .5, 0)]; for (let i = 0; i < 40; i++) { const a = i * 2.4, y = 1 - i / 26, r = Math.sqrt(max(0, 1 - y * y)); P.push(ball(.06, cos(a) * r * .185, .54 + y * .2, sin(a) * r * .19, i % 3 ? '#5a3d2a' : '#67472f')); } this.man = new THREE.Mesh(mergeGeometries(P), this.mat); this.man.castShadow = this.man.receiveShadow = true; this.S.add(this.man); }
  }
  // the room and the frame of the screen, cut to fit the window
  size() {
    const w = innerWidth, h = innerHeight, asp = w / h, o = this.o, u = 2 / h, tight = w < 760 || asp < 1.5, top = 1 - (tight ? 60 : 26) * u, low = -1 + max(.24, 56 * u), sh = min(top - low, (2 * asp - .1) * (asp < 1 ? 2.1 : 1)), sw = min(2 * asp - (tight ? .09 : .3), sh * 1.85), cy = (top + max(low, top - sh)) / 2; this.R.setPixelRatio(min(devicePixelRatio, 2)); this.R.setSize(w, h, false); this.cam.aspect = asp; this.cam.updateProjectionMatrix(); this.hole.scale.set(sw, sh, 1); this.hole.position.set(0, cy, 0); this.box = { x: (asp - sw / 2) / u, y: (1 - cy - sh / 2) / u, w: sw / u, h: sh / u };
    const f = this.f, W = this.phone || w < 760 ? this.box.w : max(this.box.w, 1240), s = this.k = this.box.w / W; Object.assign(f.style, { width: `${W}px`, height: `${this.box.h / s}px`, transform: `translate(${this.box.x}px,${this.box.y}px) scale(${s})` });
    this.set?.geometry.dispose(); if (this.set) this.S.remove(this.set); const e = .045, c = o.body, D = low - .06, P = [rb(sw + e * 2, e, .1, .012, 0, cy + sh / 2 + e / 2, -.01, c), rb(sw + e * 2, .1, .1, .012, 0, cy - sh / 2 - .05, -.01, c), rb(e, sh + .02, .1, .01, -sw / 2 - e / 2, cy, -.01, c), rb(e, sh + .02, .1, .01, sw / 2 + e / 2, cy, -.01, c), tint(new THREE.PlaneGeometry(14, 9).translate(0, 0, -1.1), o.wall), rb(9, .12, 2.6, .02, 0, D - .16, .35, o.desk), ball(.012, 0, cy - sh / 2 - .05, .045, '#8ff0c8'), rb(.9, .03, .3, .012, 0, D - .08, .75, '#e9e6de'), rb(.12, .04, .2, .02, .62, D - .08, .78, '#e9e6de')];
    const L = -asp - .02; if (o === APPS.type) P.push(cyl(.12, .09, .22, L + .2, D + .02, -.45, '#e8573f'), ...Array.from({ length: 11 }, (_, i) => { const a = i * 2.4; return rb(.05, .5, .012, .006, 0, .25, 0, i % 2 ? '#3f7d57' : '#569a6c', .5 + (i % 3) * .12).rotateY(a).translate(L + .2, D + .1, -.45); }), cyl(.06, .05, .13, asp - .2, D - .02, .5, '#f6f0e2'));
    else for (let i = 0; i < 9; i++) for (const q of [-1, 1]) P.push(rb(.06, .95, .5, .025, q * (asp + .1) - q * i * .1, .35, -.75, ['#c9302b', '#f0b92c', '#2b5f9e', '#1f7a52', '#f6f2e8', '#e58ab0', '#1c1f26'][(i + (q > 0 ? 3 : 0)) % 7], 0, .1));
    this.set = new THREE.Mesh(mergeGeometries(P), this.mat); this.set.receiveShadow = true; this.S.add(this.set);
    const x = tight ? min(asp - .3, sw / 2 - .1) : sw / 2 - .02; this.at.set(x * .77, -.93, .85); this.man.visible = o === APPS.type; if (this.man.visible) { this.man.scale.setScalar(tight ? .62 : .72); this.man.position.set(x * .77 + (tight ? .16 : .08), -1.0, .7); this.at.x -= tight ? .06 : .2; this.at.y = -.8; }
  }
  start(kind, done) {
    this.build(); const o = this.o = APPS[kind]; this.on = true; this.done = done; this.el.hidden = false; const f = this.f = document.createElement('iframe'); f.title = o.name; f.allow = 'fullscreen; clipboard-write; clipboard-read'; this.el.prepend(f); this.live = false; const me = this.who(); this.scarf.color.set(me.hue); wear(this.b, this.mat, me.hat);
    // on our own address the pointer can be followed into the app. From anywhere else the browser keeps it to itself
    f.onload = () => { this.el.classList.add('in'); try { const w = f.contentWindow, go = e => { this.live = true; this.point(this.box.x + e.clientX * this.k, this.box.y + e.clientY * this.k); if (e.type === 'pointerdown') this.hop = .25; }; w.document; for (const t of ['pointermove', 'pointerdown']) w.addEventListener(t, go, { capture: true, passive: true }); } catch { } f.focus(); };
    f.src = AT + o.path; this.size(); this.point(this.box.x + this.box.w * .5, this.box.y + this.box.h * .45); this.t = this.hush = 0; this.next = 5; this.i = random() * o.says.length | 0; this.last = performance.now(); const loop = n => { if (!this.on) return; this.raf = requestAnimationFrame(loop); this.step(min(.05, (n - this.last) / 1000)); this.last = n; }; this.raf = requestAnimationFrame(loop);
  }
  point(x, y) { this.px = x; this.py = y; }
  step(dt) {
    const t = this.t += dt, b = this.b, u = 2 / innerHeight, asp = innerWidth / innerHeight, z = this.at.z, q = (this.cam.position.z - z) / this.cam.position.z, X = (this.px * u - asp) * q, Y = (1 - this.py * u) * q, k = 1 - exp(-dt * 9);
    // out of the way when you want what is behind it
    const near = X > this.at.x - .26 && Y < this.at.y + .62; this.duck += ((near ? 1 : 0) - this.duck) * (1 - exp(-dt * 7)); this.hop = max(0, (this.hop ?? 0) - dt); const y = this.at.y - this.duck * .7 + sin(this.hop / .25 * PI) * .05; b.pose(1, 0, 1, t); b.g.position.set(this.at.x, y + FEET / SIZE * .66, z); this.man.position.y = -.98 - this.duck * .6 + sin(t * 1.3) * .006;
    // the wing on the side of the pointer goes up and follows it, and stops short of it
    const g = b.g.position, dx = X - g.x, dy = Y - g.y - .04, d = hypot(dx, dy); if (abs(dx) > .1) this.side = dx < 0 ? 0 : 1; const s = this.side ?? 0, w = b.w[s], sg = s ? -1 : 1, dir = V(-dx, dy, .12 * d).normalize(); this.aim.lerp(dir, k).normalize(); this.wing += (clamp((d - .16) / .62, .3, .6) * (1 - this.duck) - this.wing) * k; for (const [i, q] of b.w.entries()) q.h.visible = i === s && this.wing > .12; b.f[s].visible = !w.h.visible;
    const ax = this.aim.clone().multiplyScalar(sg), ay = V(0, 0, -1).addScaledVector(this.aim, this.aim.z).normalize(), az = V().crossVectors(ax, ay); w.h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax, ay, az)); w.h.scale.set(sg * this.wing, this.wing, this.wing); w.i.rotation.set(0, 0, 0); w.i.scale.setScalar(1); w.o.rotation.set(0, 0, sin(t * 2.2) * .05); w.o.scale.setScalar(1);
    this.look[0] += (clamp(-dx * 1.1, -1.1, 1.1) - this.look[0]) * k; this.look[1] += (clamp(-dy * .8, -.6, .3) - this.look[1]) * k; this.neck.set(this.look[0], this.look[1], sin(t * .7) * .06);
    // now and then it has something to say
    const e = $('macsay'); if ((this.next -= dt) < 0) { e.textContent = this.o.says[this.i++ % this.o.says.length]; this.next = 26 + random() * 18; this.hush = 4.2; this.fx?.('squawk'); } this.hush -= dt; e.classList.toggle('in', this.hush > 0 && this.duck < .3); const p = V(this.at.x, this.at.y + .56, z).project(this.cam); e.style.right = `${max(12, innerWidth - (p.x + 1) / 2 * innerWidth - 30)}px`; e.style.bottom = `${innerHeight - (1 - p.y) / 2 * innerHeight}px`;
    this.R.render(this.S, this.cam);
  }
  close() { if (!this.on) return; this.on = false; cancelAnimationFrame(this.raf); this.el.classList.remove('in'); this.f.remove(); this.el.hidden = true; $('macsay').classList.remove('in'); this.done?.(); }
}
