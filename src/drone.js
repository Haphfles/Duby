// The drone itself, parked where you left it, and the photographs it takes
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { inside } from './layout.js';
import { G } from './studio.js';
import { clearing } from './bonfire.js';
const { sin, cos, PI, hypot, min, max } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const tint = (g, h) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(h), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
export const TOP = .52; // where the gull's feet go
export class Drone {
  constructor(scene, sky, city) {
    const cyl = (a, b, h, x, y, z, c, n = 20) => tint(new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z), c), ball = (a, b, c, x, y, z, k) => tint(new THREE.SphereGeometry(1, 22, 14).scale(a, b, c).translate(x, y, z), k), arms = [[1, 1], [1, -1], [-1, 1], [-1, -1]], W = '#f4f2ec', K = '#202428';
    const P = [ball(.3, .13, .42, 0, .4, 0, W), ball(.2, .06, .28, 0, .5, -.04, '#e9572b'), ball(.11, .11, .11, 0, .3, .34, K), cyl(.05, .05, .06, 0, 0, 0, '#5b8fb0').rotateX(PI / 2).translate(0, .3, .45)]; for (const [x, z] of arms) P.push(tint(new THREE.CapsuleGeometry(.045, .62, 4, 10).rotateZ(PI / 2).rotateY(-Math.atan2(z, x)).translate(x * .36, .42, z * .36), W), cyl(.075, .085, .16, x * .62, .44, z * .62, K), cyl(.02, .02, .36, x * .3, .18, z * .3, K, 8), cyl(.05, .05, .02, x * .3, .01, z * .3, K, 8), tint(new THREE.TorusGeometry(.4, .018, 6, 36).rotateX(PI / 2).translate(x * .62, .5, z * .62), '#e9572b'));
    const m = sky.haze(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45 })), g = this.g = new THREE.Group(), b = new THREE.Mesh(mergeGeometries(P), m); b.castShadow = true; g.add(b); this.rot = arms.map(([x, z]) => { const r = new THREE.Mesh(mergeGeometries([new THREE.BoxGeometry(.74, .012, .06), new THREE.BoxGeometry(.06, .012, .74)].map(q => tint(q, K))), m); r.position.set(x * .62, .55, z * .62); g.add(r); return r; });
    this.home = clearing(city, 154, 58, 1.6, 40, 2, 3) ?? V(150, city.surface(150, 56), 56); const pad = new THREE.Mesh(mergeGeometries([cyl(1.2, 1.3, .2, 0, .06, 0, '#d9d5ca', 40), tint(new THREE.RingGeometry(.84, .95, 44).rotateX(-PI / 2).translate(0, .165, 0), '#e9572b')].map(q => { q.computeVertexNormals(); return q; })), m); pad.position.copy(this.home); pad.receiveShadow = true; scene.add(pad); this.home.y += .16; g.position.copy(this.home); g.rotation.y = -.8; g.scale.setScalar(.85); scene.add(g); this.city = city; this.sp = 0;
  }
  floor(x, z) { return inside(x, z, 3) ? this.city.surface(x, z) : -99; }
  // left to itself it lands where it is, or goes home if that is the sea
  update(dt, flown) {
    const p = this.g.position; if (!flown) { const f = hypot(p.x - this.home.x, p.z - this.home.z) < 1.4 ? this.home.y : this.floor(p.x, p.z), wet = f < G.sea.value + .1; if (wet) { const d = this.home.clone().sub(p); d.y = 0; const l = d.length(); p.addScaledVector(d.multiplyScalar(1 / max(l, .01)), min(l, 34 * dt)); p.y += (max(this.floor(p.x, p.z), G.sea.value) + 9 - p.y) * min(1, dt * 2); this.up = true; } else { this.up = p.y > f + .02; p.y = max(f, p.y - max(.6, min(7, (p.y - f) * 1.6)) * dt); } }
    this.sp += ((flown || this.up ? 38 : 0) - this.sp) * min(1, dt * 2); this.rot.forEach((r, i) => r.rotation.y += (i % 3 ? 1 : -1) * this.sp * dt);
  }
  // can the gull stand on it from here?
  under(q, vy) { const p = this.g.position, d = q.y - (p.y + TOP * .85); return !this.up && vy < 1 && hypot(q.x - p.x, q.z - p.z) < 1.15 && d < .7 && d > -.8; }
}
// photographs, newest first. Tap one to keep it
// The look: soft light bleeding out of the highlights, deep teal in the shadows, warm skies, olive greens and a gentle fall-off to the corners
const CURVE = Uint8Array.from({ length: 256 }, (_, i) => { const x = i / 255, s = x * x * (3 - 2 * x); return Math.round(9 + 240 * (x * .52 + s * .48)); });
export function treat(src) {
  const w = src.width, h = src.height, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h; g.drawImage(src, 0, 0);
  const s = document.createElement('canvas'), k = s.getContext('2d'); s.width = max(1, w >> 4); s.height = max(1, h >> 4); k.drawImage(c, 0, 0, s.width, s.height); k.globalCompositeOperation = 'multiply'; k.drawImage(s, 0, 0); k.drawImage(s, 0, 0); g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'screen'; g.globalAlpha = .3; g.drawImage(s, 0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const im = g.getImageData(0, 0, w, h), d = im.data, X = new Float32Array(w); for (let x = 0; x < w; x++) X[x] = ((x / w - .5) * 2) ** 2;
  for (let y = 0, i = 0; y < h; y++) { const Y = ((y / h - .5) * 2) ** 2; for (let x = 0; x < w; x++, i += 4) {
    let r = d[i], G = d[i + 1], b = d[i + 2]; const q = (X[x] + Y) * .5, v = 1 - .3 * q * q; r = CURVE[r]; G = CURVE[G]; b = CURVE[b]; const over = G - max(r, b); if (over > 0) { r += over * .22; b -= over * .12; }
    const l = r * .3 + G * .59 + b * .11, t = l / 255, u = 1 - t, sh = u * u * u, hi = t * t; r = l + (r - l) * 1.12 - 13 * sh + 12 * hi; G = l + (G - l) * 1.08 + 2 * sh + 4 * hi; b = l + (b - l) * 1.1 + 13 * sh - 13 * hi; d[i] = r * v; d[i + 1] = G * v; d[i + 2] = b * v; } }
  g.putImageData(im, 0, 0); return c;
}
export function develop(canvas, strip) {
  const raw = document.createElement('canvas'); raw.width = canvas.width; raw.height = canvas.height; raw.getContext('2d').drawImage(canvas, 0, 0); setTimeout(() => print(treat(raw), strip), 60);
}
function print(canvas, strip) {
  canvas.toBlob(b => { if (!b) return; const d = new Date(), n = v => String(v).padStart(2, '0'), name = `Dublin ${d.getFullYear()}-${n(d.getMonth() + 1)}-${n(d.getDate())} ${n(d.getHours())}.${n(d.getMinutes())}.${n(d.getSeconds())}.jpg`, u = URL.createObjectURL(b), a = document.createElement('a'), i = document.createElement('img'); i.src = u; i.alt = 'Your photo'; a.href = u; a.download = name; a.dataset.tip = 'Save'; a.append(i); a.style.setProperty('--tilt', `${(Math.random() * 7 - 3.5).toFixed(1)}deg`);
    a.onclick = e => { const f = new File([b], name, { type: 'image/jpeg' }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { e.preventDefault(); navigator.share({ files: [f] }).catch(() => { }); } a.classList.add('kept'); }; strip.prepend(a); while (strip.children.length > 3) { const o = strip.lastChild; URL.revokeObjectURL(o.href); o.remove(); } }, 'image/jpeg', .93);
}
