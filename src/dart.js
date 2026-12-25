// The DART: an 8520 model, driven along the line, with doors, lights and a timetable.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import glb from './assets/dart.glb';
import { railAt, rail, stations, PLAT, trackOff, clamp, sm } from './layout.js';
import { G } from './studio.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), CAR = 20.45, LEN = CAR * 2, CUT = new Map();
export const VMAX = 11.5, STOP_A = LEN / 2 + 4, STOP_B = rail.len - LEN / 2 - 4;
stations[0].s = STOP_A + 1; stations.at(-1).s = STOP_B - 1;
let cars; const X = new THREE.Matrix4(), q = new THREE.Quaternion(), a = {}, b = {};

// The model has every door leaf in it as real panels, glass, seals and kick plates, set in a real opening, but joined to the rest of the car.
// Find the pieces that make up each leaf and note which triangles they are, so a door can be lifted out and slid
function unhang(car) {
  const v = V(), n3 = new THREE.Matrix3(), all = [], boxes = []; car.updateMatrixWorld(true);
  for (const o of car.children) { if (!o.isMesh) continue; o.updateMatrix(); const g = o.geometry, p = g.attributes.position, ix = g.index.array, N = p.count, id = new Uint32Array(N), key = new Map(), P = new Float32Array(N * 3); for (let i = 0; i < N; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrix); v.toArray(P, i * 3); const k = `${Math.round(v.x * 1e3)},${Math.round(v.y * 1e3)},${Math.round(v.z * 1e3)}`; if (!key.has(k)) key.set(k, key.size); id[i] = key.get(k); }
    const up = Uint32Array.from({ length: key.size }, (_, i) => i), top = a => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }; for (let i = 0; i < ix.length; i += 3) { const a = top(id[ix[i]]); up[top(id[ix[i + 1]])] = a; up[top(id[ix[i + 2]])] = a; }
    const parts = new Map(); for (let i = 0; i < N; i++) { const r = top(id[i]); let b = parts.get(r); if (!b) parts.set(r, b = new THREE.Box3()); b.expandByPoint(v.fromArray(P, i * 3)); } const part = i => top(id[i]); all.push({ o, P, ix, parts, part }); if (/olive.green/.test(o.name)) for (const b of parts.values()) { const w = b.max.x - b.min.x, h = b.max.y - b.min.y; if (w > .6 && w < .85 && h > 1.9 && h < 2.2) boxes.push(b); } }
  // leaves come in pairs, one either side of the middle of a doorway
  car.leaves = boxes.map(b => { const z = Math.sign(b.min.z + b.max.z), mate = boxes.find(q => q !== b && Math.sign(q.min.z + q.max.z) === z && Math.min(Math.abs(q.min.x - b.max.x), Math.abs(b.min.x - q.max.x)) < .08), way = mate && mate.min.x > b.min.x ? -1 : 1; return { z, way, x: mate ? (Math.min(b.min.x, mate.min.x) + Math.max(b.max.x, mate.max.x)) / 2 : (b.min.x + b.max.x) / 2, b: new THREE.Box3(V(b.min.x - .035, 1.045, z > 0 ? 1.2 : -1.41), V(b.max.x + .035, 3.2, z > 0 ? 1.41 : -1.2)), pieces: [] }; });
  for (const { o, P, ix, parts, part } of all) { const whose = new Map(); for (const [r, b] of parts) { const l = car.leaves.find(l => l.b.containsBox(b)); if (l) whose.set(r, l); } if (!whose.size) continue; const g = o.geometry, cut = { 1: [], [-1]: [] }, mine = new Map(); for (let i = 0; i < ix.length; i += 3) { const l = whose.get(part(ix[i])); for (const z of [1, -1]) if (!l || l.z !== z) cut[z].push(ix[i], ix[i + 1], ix[i + 2]); if (l) { if (!mine.has(l)) mine.set(l, []); mine.get(l).push(ix[i], ix[i + 1], ix[i + 2]); } }
    const less = q => { const c = new THREE.BufferGeometry(); for (const k in g.attributes) c.setAttribute(k, g.attributes[k]); c.setIndex(q); c.boundingSphere = g.boundingSphere; c.boundingBox = g.boundingBox; return c; }; if (!g.boundingSphere) g.computeBoundingSphere(); const cuts = { 0: g, 1: less(cut[1]), [-1]: less(cut[-1]) }; CUT.set(g, cuts); n3.getNormalMatrix(o.matrix);
    for (const [l, q] of mine) { const c = new THREE.BufferGeometry(), at = new Map(), pos = [], nor = [], uv = [], A = g.attributes, idx = q.map(i => { if (!at.has(i)) { at.set(i, at.size); pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); v.fromBufferAttribute(A.normal, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); if (A.uv) uv.push(A.uv.getX(i), A.uv.getY(i)); } return at.get(i); }); c.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); c.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); if (A.uv) c.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); c.setIndex(idx); l.pieces.push([c, o.material, o.castShadow]); } }
}

export async function loadDart(sky) {
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const g = await L.parseAsync(typeof glb === 'string' ? await (await fetch(glb)).arrayBuffer() : glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength), '');
  const done = new Map(); g.scene.traverse(o => { if (!o.isMesh) return; const m = o.material, n = m.name; if (!done.has(m)) { const e = /diffuser/.test(n) ? 3.2 : /display|amber/.test(n) ? 2.5 : /Saloon|Seat|grab/.test(n) ? .75 : 0, day = /headlamp/.test(n) ? 1 : 0; sky.haze(m, (e || day) ? new Function('sh', `sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vec3(1.,.86,.62)*(${(e || 4).toFixed(2)}*max(night,.12));\\n#include <opaque_fragment>');`) : undefined, /Roof/.test(n) ? .8 : 0); if (/tinted/.test(n)) { m.transparent = true; m.opacity = .34; m.depthWrite = false; m.roughness = .08; } done.set(m, 1); } o.castShadow = !/Saloon|Seat|Glazing|Decal/.test(n); o.receiveShadow = true; });
  cars = g.scene.children.filter(c => /^DART/.test(c.name)); cars = ['8622', '8625'].map(n => cars.find(c => c.name.includes(n)));
  for (const c of cars) unhang(c);
}

export class Train {
  constructor(scene, at, dir) {
    this.g = new THREE.Group(); scene.add(this.g); this.s = stations[at].s; this.dir = dir; this.v = 0; this.acc = 0; this.door = 0; this.wantDoor = 0; this.dwell = 4; this.next = at; this.at = at; this.player = false; this.power = 0; this.brake = 0; this.err = 0; this.odo = 0;
    this.cars = cars.map((c, k) => { const o = new THREE.Group(), m = c.clone(true); if (k > 0) m.rotation.y = Math.PI; o.add(m); this.g.add(o); const F = k > 0 ? -1 : 1; o.body = m.children.filter(q => CUT.has(q.geometry)).map(q => ({ q, cut: CUT.get(q.geometry) })); o.leaves = c.leaves.map(l => { const g = new THREE.Group(); for (const [geo, mat, sh] of l.pieces) { const e = new THREE.Mesh(geo, mat); e.castShadow = sh; e.receiveShadow = true; g.add(e); } g.visible = false; m.add(g); return { x: l.x * F, z: l.z * F, way: l.way, side: l.z, g }; }); return o; });
    this.lights = [0, 1].map(i => { const l = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 1.95, -.95, 0, 1.95, .95], 3)), new THREE.PointsMaterial({ size: 1.9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: dot(), color: 0xffffff })); l.position.x = i ? 10.6 : -10.6; this.cars[i ? 1 : 0].add(l); return l; });
    this.beam = new THREE.SpotLight(0xffe6b8, 0, 60, .5, .8, 1.4); this.g.add(this.beam, this.beam.target); this.place();
  }
  get station() { const i = stations.findIndex(t => Math.abs(t.s - this.s) < 8); return i < 0 ? null : i; }
  get side() { return this.dir; } // platforms are on the left; in car space that is z = -dir ... see leaves
  ahead() { let k = null; stations.forEach((t, i) => { const d = (t.s - this.s) * this.dir; if (d > -5 && this.served !== i && (k === null || d < (stations[k].s - this.s) * this.dir)) k = i; }); return k; }
  place() {
    this.cars.forEach((o, k) => { const c = this.s + (k - .5) * CAR; railAt(c - 7, trackOff(c - 7, this.dir), a); railAt(c + 7, trackOff(c + 7, this.dir), b); const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; o.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); o.rotation.set(0, -Math.atan2(dz, dx), Math.atan2(dy, Math.hypot(dx, dz)), 'YZX'); 
      const d = this.door, ez = d * d * (3 - 2 * d); const on = d > .004, F = k > 0 ? -1 : 1, w = on ? this.openSide * F : 0; if (o.cut !== w) { o.cut = w; for (const b of o.body) b.q.geometry = b.cut[w]; } for (const l of o.leaves) { l.g.visible = on && l.side === w; if (l.g.visible) l.g.position.set(l.way * .7 * ez, 0, l.side * .03 * Math.min(1, d * 6)); } });
    const f = this.dir > 0 ? 1 : 0; this.lights.forEach((l, i) => { const lead = i === f; l.material.color.setRGB(...(lead ? [1.6, 1.45, 1.15] : [1.5, .08, .05])); l.material.size = lead ? 1.7 : .8; l.material.opacity = .25 + G.night.value * .75; });
    const c = this.cars[f ? 1 : 0]; c.updateMatrixWorld(); this.beam.position.set(f ? 11 : -11, 3, 0).applyMatrix4(c.matrixWorld); this.beam.target.position.set(f ? 40 : -40, 0, 0).applyMatrix4(c.matrixWorld); const lit = this.lamps !== false; this.beam.intensity = G.night.value * 260; this.beam.visible = lit && G.night.value > .05; if (!lit) for (const l of this.lights) l.material.opacity = 0;
  }
  // in car space +z is to the right heading for Greystones; platforms sit outside the track
  get openSide() { let k = stations[0]; for (const t of stations) if (Math.abs(t.s - this.s) < Math.abs(k.s - this.s)) k = t; return k.d; }
  doorPoints() { const r = []; for (const o of this.cars) { o.updateMatrixWorld(); for (const l of o.leaves) if (l.z === this.openSide && l.way > 0) r.push(V(l.x, 1.05, l.z * 1.7).applyMatrix4(o.matrixWorld)); } return r; }
  step(dt, other) {
    // somebody else has the controls: keep up with them
    if (this.net) { const n = this.net; n.age += dt; this.v = n.age < 3 ? n.v : Math.max(0, this.v - dt); this.s += this.v * this.dir * dt; const e = n.s + n.v * this.dir * Math.min(n.age, 3) - this.s; if (Math.abs(e) > 25) this.s += e; else this.s += e * Math.min(1, dt * 2.5); this.odo += this.v * dt; this.door = clamp(this.door + Math.sign(this.wantDoor - this.door) * Math.min(Math.abs(this.wantDoor - this.door), dt / 1.3), 0, 1); this.place(); return; }
    const lim = this.dir > 0 ? STOP_B : STOP_A; if (this.served !== undefined && Math.abs(stations[this.served].s - this.s) > 14) this.served = undefined;
    if (!this.player) {
      if (this.v < .05 && this.dwell > 0) { this.dwell -= dt * (this.hold ? .35 : 1); this.v = 0; const st = this.station; this.wantDoor = st !== null && this.dwell > 2.4 && this.dwell < 8.4 ? 1 : 0; if (this.dwell <= 0) { this.at = null; const end = this.dir > 0 ? stations.length - 1 : 0; if (st === end) this.dir *= -1; this.next = this.ahead2(); } }
      else { if (this.next === null || this.next === undefined) this.next = this.ahead2(); const t = stations[this.next].s, d = (t - this.s) * this.dir; const vt = Math.min(VMAX * .72, Math.sqrt(Math.max(0, 2 * .55 * (d - .05)))); if (this.door < .02) this.v += clamp(vt - this.v, -1.2 * dt, .6 * dt); else this.v = 0; if (d < .25 && this.v < .6) { this.v = 0; this.s = t; this.at = this.next; this.dwell = 9; this.err = 0; } }
    } else { // hands on
      const ok = this.door < .02 && this.wantDoor === 0; const p = ok ? this.power : 0, F = p * .95 * (1 - .55 * this.v / VMAX) - this.brake * 1.25 - (this.v > 0 ? .035 + this.v * .0035 : 0); this.acc += (F - this.acc) * Math.min(1, dt * 5); this.v = clamp(this.v + this.acc * dt, 0, VMAX); if (this.v < .04 && p === 0) this.v = 0;
      const d = (lim - this.s) * this.dir; if (d < 14) this.v = Math.min(this.v, Math.max(0, Math.sqrt(2 * 2.2 * Math.max(0, d)))); if (d <= .02) this.v = 0;
    }
    this.s += this.v * this.dir * dt; this.odo += this.v * dt; this.door = clamp(this.door + Math.sign(this.wantDoor - this.door) * Math.min(Math.abs(this.wantDoor - this.door), dt / 1.3), 0, 1); this.place();
  }
  ahead2() { let k = null; stations.forEach((t, i) => { const d = (t.s - this.s) * this.dir; if (d > 4 && (k === null || d < (stations[k].s - this.s) * this.dir)) k = i; }); return k ?? (this.dir > 0 ? stations.length - 1 : 0); }
}
let D; export function dot() { if (D) return D; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return D = new THREE.CanvasTexture(c); }
