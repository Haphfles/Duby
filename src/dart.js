// The DART: an 8520 model, driven along the line, with doors, lights and a timetable.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import glb from './assets/dart.glb';
import { railAt, rail, stations, PLAT, trackOff, clamp, sm } from './layout.js';
import { G } from './studio.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), CAR = 20.45, LEN = CAR * 2, DOORX = [-4.98, 4.76];
export const VMAX = 11.5, STOP_A = LEN / 2 + 4, STOP_B = rail.len - LEN / 2 - 4;
stations[0].s = STOP_A + 1; stations.at(-1).s = STOP_B - 1;
let cars, doorG, leafM, openM; const X = new THREE.Matrix4(), q = new THREE.Quaternion(), a = {}, b = {};

export async function loadDart(sky) {
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const g = await L.parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength), '');
  const done = new Map(); g.scene.traverse(o => { if (!o.isMesh) return; const m = o.material, n = m.name; if (!done.has(m)) { const e = /diffuser/.test(n) ? 3.2 : /display|amber/.test(n) ? 2.5 : /Saloon|Seat|grab/.test(n) ? .75 : 0, day = /headlamp/.test(n) ? 1 : 0; sky.haze(m, (e || day) ? new Function('sh', `sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vec3(1.,.86,.62)*(${(e || 4).toFixed(2)}*max(night,.12));\\n#include <opaque_fragment>');`) : undefined); if (/tinted/.test(n)) { m.transparent = true; m.opacity = .34; m.depthWrite = false; m.roughness = .08; } done.set(m, 1); } o.castShadow = !/Saloon|Seat|Glazing|Decal/.test(n); o.receiveShadow = true; });
  cars = g.scene.children.filter(c => /^DART/.test(c.name)); cars = ['8622', '8625'].map(n => cars.find(c => c.name.includes(n)));
  doorG = new THREE.BoxGeometry(.52, 2.02, .045); const c = document.createElement('canvas'); c.width = 64; c.height = 256; const k = c.getContext('2d'); k.fillStyle = '#7f9c45'; k.fillRect(0, 0, 64, 256); k.fillStyle = '#e8d84a'; k.fillRect(0, 168, 64, 14); k.fillStyle = '#16201f'; k.beginPath(); k.roundRect(12, 26, 40, 116, 8); k.fill(); k.fillStyle = '#5c7a36'; k.fillRect(0, 182, 64, 74); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; leafM = sky.haze(new THREE.MeshStandardMaterial({ map: t, roughness: .5 }));
  const c2 = document.createElement('canvas'); c2.width = 128; c2.height = 256; const h = c2.getContext('2d'); h.fillStyle = '#d8cfb4'; h.fillRect(0, 0, 128, 256); h.fillStyle = '#f7efd8'; h.fillRect(0, 0, 128, 40); h.fillStyle = '#8b8a80'; h.fillRect(0, 214, 128, 42); h.fillStyle = '#f0c93a'; h.fillRect(60, 24, 7, 206); h.fillStyle = '#5c7444'; h.fillRect(4, 130, 26, 70); h.fillRect(98, 130, 26, 70); const t2 = new THREE.CanvasTexture(c2); t2.colorSpace = THREE.SRGBColorSpace; openM = sky.haze(new THREE.MeshStandardMaterial({ map: t2, roughness: .8 }), sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(1.,.86,.62)*max(night*1.2,.18);\n#include <opaque_fragment>'); });
}

export class Train {
  constructor(scene, at, dir) {
    this.g = new THREE.Group(); scene.add(this.g); this.s = stations[at].s; this.dir = dir; this.v = 0; this.acc = 0; this.door = 0; this.wantDoor = 0; this.dwell = 4; this.next = at; this.at = at; this.player = false; this.power = 0; this.brake = 0; this.err = 0; this.odo = 0;
    this.cars = cars.map((c, k) => { const o = new THREE.Group(), m = c.clone(true); if (k > 0) m.rotation.y = Math.PI; o.add(m); this.g.add(o); o.leaves = []; for (const x of DOORX) for (const z of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 2.02), openM); p.position.set(k > 0 ? -x : x, 1.98, z * 1.487); if (z < 0) p.rotation.y = Math.PI; o.add(p); const l = [-1, 1].map(e => { const d = new THREE.Mesh(doorG, leafM); d.position.set((k > 0 ? -x : x) + e * .26, 1.98, z * 1.515); o.add(d); return d; }); o.leaves.push({ x: k > 0 ? -x : x, z, p, l }); } return o; });
    this.lights = [0, 1].map(i => { const l = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 1.95, -.95, 0, 1.95, .95], 3)), new THREE.PointsMaterial({ size: 1.9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: dot(), color: 0xffffff })); l.position.x = i ? 10.6 : -10.6; this.cars[i ? 1 : 0].add(l); return l; });
    this.beam = new THREE.SpotLight(0xffe6b8, 0, 60, .5, .8, 1.4); this.g.add(this.beam, this.beam.target); this.place();
  }
  get station() { const i = stations.findIndex(t => Math.abs(t.s - this.s) < 8); return i < 0 ? null : i; }
  get side() { return this.dir; } // platforms are on the left; in car space that is z = -dir ... see leaves
  ahead() { let k = null; stations.forEach((t, i) => { const d = (t.s - this.s) * this.dir; if (d > -5 && this.served !== i && (k === null || d < (stations[k].s - this.s) * this.dir)) k = i; }); return k; }
  place() {
    this.cars.forEach((o, k) => { const c = this.s + (k - .5) * CAR; railAt(c - 7, trackOff(c - 7, this.dir), a); railAt(c + 7, trackOff(c + 7, this.dir), b); const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; o.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); o.rotation.set(0, -Math.atan2(dz, dx), Math.atan2(dy, Math.hypot(dx, dz)), 'YZX'); 
      const d = this.door, ez = d * d * (3 - 2 * d); for (const l of o.leaves) { const on = d > .004 && l.z === this.openSide; l.p.visible = l.l[0].visible = l.l[1].visible = on; if (on) l.l.forEach((m, i) => m.position.x = l.x + (i ? 1 : -1) * (.26 + ez * .5)); } });
    const f = this.dir > 0 ? 1 : 0; this.lights.forEach((l, i) => { const lead = i === f; l.material.color.setRGB(...(lead ? [1.6, 1.45, 1.15] : [1.5, .08, .05])); l.material.size = lead ? 1.7 : .8; l.material.opacity = .25 + G.night.value * .75; });
    const c = this.cars[f ? 1 : 0]; c.updateMatrixWorld(); this.beam.position.set(f ? 11 : -11, 3, 0).applyMatrix4(c.matrixWorld); this.beam.target.position.set(f ? 40 : -40, 0, 0).applyMatrix4(c.matrixWorld); const lit = this.lamps !== false; this.beam.intensity = G.night.value * 260; this.beam.visible = lit && G.night.value > .05; if (!lit) for (const l of this.lights) l.material.opacity = 0;
  }
  // in car space +z is to the right heading for Greystones; platforms sit outside the track
  get openSide() { let k = stations[0]; for (const t of stations) if (Math.abs(t.s - this.s) < Math.abs(k.s - this.s)) k = t; return k.d; }
  doorPoints() { const r = []; for (const o of this.cars) { o.updateMatrixWorld(); for (const l of o.leaves) if (l.z === this.openSide) r.push(V(l.x, 1.05, l.z * 1.7).applyMatrix4(o.matrixWorld)); } return r; }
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
