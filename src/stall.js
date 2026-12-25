// The stall in the middle of town: a striped awning, a gull in a cap, and everything a gull could want
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ground } from './layout.js';
import { clearing } from './bonfire.js';
import { Bird, FEET } from './bird.js';
import { wear, hatGeo } from './goods.js';
import { scarf } from './net.js';
const { sin, cos, PI } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const tint = (g, h) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(h), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; }, box = (w, h, d, x, y, z, c, rx = 0, ry = 0) => tint(new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateY(ry).translate(x, y, z), c);
export class Stall {
  constructor(scene, sky, city) {
    const p = this.pos = clearing(city, 40, -74, 2.6, 70, 2.5, 3) ?? V(40, ground(40, -74), -74), P = [], a = this.a = Math.atan2(-10 - p.x, -40 - p.z); const m = sky.haze(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), undefined, .9);
    P.push(box(2.8, .9, .9, 0, .45, .35, '#a5713f'), box(3, .08, 1.1, 0, .93, .35, '#c99a62')); for (let i = 0; i < 5; i++) P.push(box(.03, .86, .02, -1.12 + i * .56, .45, .81, '#7a5230')); for (const [x, z] of [[-1.42, -.9], [1.42, -.9], [-1.42, .85], [1.42, .85]]) P.push(box(.09, z < 0 ? 2.7 : 2.3, .09, x, z < 0 ? 1.35 : 1.15, z, '#f4efe2')); for (let i = 0; i < 9; i++) { const c = i % 2 ? '#fbf6ea' : '#d3352b', x = -1.42 + i * .355; P.push(box(.356, .05, 2.35, x, 2.52, 0, c, .19), box(.356, .28, .04, x, 2.16, 1.15, c)); }
    // crates of chips, a barrel, things for sale
    P.push(box(.6, .3, .5, -.95, 1.12, .3, '#b98d5a'), box(.7, .55, .6, 1.85, .27, .9, '#b98d5a', 0, .3), box(.6, .45, .55, 1.95, .77, .85, '#a97d4c', 0, -.2), tint(new THREE.CylinderGeometry(.33, .3, .85, 18).translate(-1.95, .43, .8), '#8a5f38'), tint(new THREE.TorusGeometry(.335, .02, 6, 24).rotateX(PI / 2).translate(-1.95, .6, .8), '#3a3f42')); for (let i = 0; i < 26; i++) P.push(box(.05, .05, .3, -.95 + sin(i * 2.4) * .2, 1.28 + (i % 5) * .035, .3 + cos(i * 2.4) * .14, '#ffc93a', sin(i) * .4, i)); for (const [id, x, z, s] of [['cone', 0, .5, 1.9], ['top', .45, .3, 1.9], ['bobble', .95, .5, 1.9], ['crown', -1.95, .8, 2.2]]) P.push(hatGeo(id).scale(s, s, s).translate(x, id === 'crown' ? .87 : id === 'bobble' ? 1.12 : .985, z));
    const g = this.g = new THREE.Group(), o = new THREE.Mesh(mergeGeometries(P), m); o.castShadow = o.receiveShadow = true; g.add(o); g.position.copy(p); g.rotation.y = a; scene.add(g);
    const c = document.createElement('canvas'); c.width = 512; c.height = 110; const k = c.getContext('2d'); k.fillStyle = '#1f5f4a'; k.fillRect(0, 0, 512, 110); k.fillStyle = '#ffe9a8'; k.textAlign = 'center'; k.font = '800 74px "Overpass",Arial,sans-serif'; k.fillText('An Siopa', 256, 80); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .41), sky.haze(new THREE.MeshStandardMaterial({ map: t, roughness: .7 }))); s.position.set(0, 2.52, 1.2); g.add(s);
    const b = this.bird = new Bird(scene, sky, 1.05); scene.remove(b.g); g.add(b.g); b.g.position.set(-.1, .9, -.35); b.g.rotation.set(0, .2, 0); scarf(b, sky, '#1f8a4c'); wear(b, m, 'cap'); this.near = 1e9;
  }
  update(dt, t, p) { this.near = p.distanceTo(this.pos); this.bird.ph += dt * 2; this.bird.pose(1, 0, 1, t); this.bird.g.rotation.y = .2 + sin(t * .4) * .5; this.bird.b.rotation.x = this.near < 7 ? -.06 + sin(t * 5) * .05 : 0; }
}
