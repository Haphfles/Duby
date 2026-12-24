// Twigs: what a nest is made of. Brush through a tree to pull a few, or pick up the ones that have fallen
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ground, inside, roadDist, railDist, rnd, rr, pick } from './layout.js';
const { hypot, sin, cos, PI } = Math;
export class Twigs {
  constructor(scene, sky, city) {
    this.trees = city.trees.map(([x, z, s]) => ({ x, z, s, y: ground(x, z) + s * .8, left: 3, wait: 0 })); this.wait = 0; this.got = () => { };
    const l = this.fallen = []; for (let i = 0; i < 900 && l.length < 46; i++) { const t = pick(this.trees), a = rnd() * 2 * PI, d = t.s + rr(.8, 3.2), x = t.x + sin(a) * d, z = t.z + cos(a) * d, y = ground(x, z); if (!inside(x, z, 3) || y < 1.5 || roadDist(x, z) < 4 || railDist(x, z) < 5 || city.surface(x, z) > y + .3 || l.some(q => hypot(q.x - x, q.z - z) < 13)) continue; l.push({ x, y, z, a, gone: 0 }); }
    const s = (len, r, y, a, t) => { const g = new THREE.CylinderGeometry(r * .55, r, len, 6).rotateZ(PI / 2 + t).rotateY(a).translate(0, y, 0); return g; }, c = document.createElement('canvas'); c.width = 1;
    const I = this.mesh = new THREE.InstancedMesh(mergeGeometries([s(1.1, .05, .06, .2, .04), s(.95, .045, .1, 1.1, -.05), s(1, .04, .15, -.7, .06), s(.4, .03, .2, .5, .7), s(.7, .035, .19, 1.9, .02)]), sky.haze(new THREE.MeshStandardMaterial({ color: '#b08a58', roughness: .9 })), l.length); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; scene.add(I); l.forEach((q, i) => this.lay(q, i));
  }
  lay(q, i) { const m = new THREE.Matrix4(); m.compose(new THREE.Vector3(q.x, q.y, q.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, q.a, 0)), new THREE.Vector3().setScalar(q.gone > 0 ? 0 : 1)); this.mesh.setMatrixAt(i, m); this.mesh.instanceMatrix.needsUpdate = true; }
  // the tree the gull is in, if it is in one
  tree(p, m = 0) { let b = null, d = 1e9; for (const t of this.trees) { const h = hypot(p.x - t.x, p.z - t.z); if (h < t.s + .5 + m && Math.abs(p.y - t.y) < t.s + .9 + m && h < d) { d = h; b = t; } } return b; }
  update(dt, p, on) {
    this.wait -= dt; for (const [i, q] of this.fallen.entries()) if (q.gone > 0 && (q.gone -= dt) <= 0) this.lay(q, i); for (const t of this.trees) if (t.wait > 0 && (t.wait -= dt) <= 0) t.left = 3; if (!on || this.wait > 0) return;
    const t = this.tree(p); if (t && t.left) { this.wait = .4; t.left--; t.wait = 120; this.got(1, true); return; }
    for (const [i, q] of this.fallen.entries()) if (!(q.gone > 0) && hypot(q.x - p.x, q.z - p.z) < 1.5 && Math.abs(p.y - q.y) < 2) { q.gone = 150; this.lay(q, i); this.wait = .3; this.got(3, false); return; }
  }
}
