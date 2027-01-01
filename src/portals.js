// Doors out of the island: places that open something else I have made.
// To add one: give it a spot, an address and a small thing to stand there. `play` is optional and presses start for you.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sdf, strand, ground, S } from './layout.js';
import { G } from './studio.js';
import { bed, station, rocket } from './rocket.js';
const { sin, cos, PI, hypot, atan2, max, min } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const tint = (g, h) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(h), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const ball = (a, b, c, x, y, z, k) => tint(new THREE.SphereGeometry(1, 20, 14).scale(a, b, c).translate(x, y, z), k);

// a glass box in the docklands with letters on the roof, where somebody is always working late
export const STUDIO = { x: 60, z: -40.5 };
const studio = () => { const P = [], bx = (w, h, d, x, y, z, c) => P.push(tint(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), c)), W = 6.4, D = 5; bx(W + .5, .5, D + .5, 0, -.42, 0, '#b9bcb8'); for (let f = 0; f < 3; f++) { const o = [0, .45, -.35][f], y = .08 + f * 2.35; bx(W, .2, D, o, y, 0, '#f1efe8'); bx(W - .3, 2.15, D - .3, o, y + .2, 0, ['#5f98a8', '#7fb6c4', '#6ca6b8'][f]); for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) bx(.07, 2.15, .07, o - W / 2 + .16 + i * (W - .32) / 8, y + .2, s * (D / 2 - .13), '#28343a'); for (let i = 1; i < 6; i++) for (const s of [-1, 1]) bx(.07, 2.15, .07, o + s * (W / 2 - .13), y + .2, -D / 2 + i * D / 6, '#28343a'); for (const i of [1, 3, 6]) bx(.62, 1.75, .04, o - W / 2 + .57 + ((i + f * 2) % 8) * (W - .32) / 8, y + .4, D / 2 - .12, '#ffe3a6'); } bx(W + .1, .22, D + .1, -.35, 7.13, 0, '#f1efe8'); bx(1.3, 1.8, .16, 0, .1, D / 2 + .02, '#e8573f'); bx(1.8, .12, 1, 0, 2.05, D / 2 + .4, '#e8573f'); return mergeGeometries(P); };
const letters = (o, scene, sky) => { const m = (t, w, h, col) => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.font = '800 230px Overpass,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(t, 256, 212); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), sky.haze(new THREE.MeshStandardMaterial({ map: x, alphaTest: .5, side: THREE.DoubleSide, roughness: .6, emissive: col, emissiveMap: x, emissiveIntensity: .35 }))); }; for (let i = 0; i < 5; i++) { const s = m('Aa', 5, 2.5, i ? '#8f2f20' : '#e8573f'); s.position.set(-.35, 8.42, 2.1 - i * .05); s.castShadow = !i; o.k.add(s); } return null; };

// at home the other games are rooms of the same house
export const at = (name, repo) => /beforeidie\.live$/.test(location.hostname) ? `${location.origin}/${name}/` : `https://haphfles.github.io/${repo}/`;
export const PORTALS = [{
  id: 'surf', name: 'Surf', near: 'Go surfing',
  url: at('xxx', 'xxx') + '?play=1',
  icon: 'M17.500 3.500c1.800 5.500-1.200 12-9 17-1.300.8-2.700-.6-2-2C10 10.500 13 5.500 17.500 3.500ZM16.300 6.500 8.800 17.500M2.500 21.500c1.500-1.200 3-1.200 4.500 0',
  // the waterline on Dollymount strand
  spot(top) { let best = null; for (let a = 0; a < 6.28; a += .04) for (let r = 4; r < 34; r += .5) { const x = 97 + cos(a) * r, z = 14 + sin(a) * r, d = sdf(x, z), s = strand(x, z); if (d < 2.4 || d > 6 || s < .12 || hypot(x - 96, z - 14) < 9) continue; let busy = 0; for (const q of [2.5, 5, 7.5]) for (let k = 0; k < 6.2; k += .52) { const X = x + cos(k) * q, Z = z + sin(k) * q; if (sdf(X, Z) > 0 && top(X, Z) > ground(X, Z) + .8) busy += 4 / q; } let hid = 0; for (const h of [3, 5]) for (let k = 1; k < 26; k++) { const t = k / 30, X = x + (168 - x) * t, Z = z + (70 - z) * t; if (sdf(X, Z) > 0 && top(X, Z) > top(x, z) + h + (15 - h) * t) { hid++; break; } } for (const [X, Z] of [[96, -2], [101, 12], [103, 31]]) if (hypot(x - X, z - Z) < 5) hid++; const v = s * .5 - hid - busy * .12 - Math.abs(d - 3.2) * .1; if (!best || v > best.v) best = { v, x, z }; } return best; },
  face: .92, // broadside to anyone flying in from Howth
  build: surfboard, reach: 6.8,
  // the game's own start button, skipping its menu
  play: w => { const s = w.SURF; if (!s) return false; if (s.mode === 'menu' && !w.__off) { w.__off = 1; s.go(); } return s.mode === 'play'; },
}, {
  id: 'pipa', name: 'Pipa', near: 'Fly the pipa',
  url: at('pipa', 'Pipa') + '?place=dublin&play=1',
  icon: 'M12 2.500 19 8.200 12 16.500 5 8.200ZM12 2.500V16.500M5 8.200H19M12 16.500c2.200 1.800-2.200 3.200 0 5',
  reach: 8, // anywhere on the roof will do
  spot: () => ({ x: 38 * S, z: -92 * S }), // the top of Liberty Hall
  face: .92, build: boy, size: .95, live: pipa,
  // it starts by itself. Come in while he lets the line out
  play: w => w.PIPA ? /rise|play/.test(w.PIPA.mode) : !!w.document.body?.classList.contains('ready'),
}, {
  // the type apps, on the designer's own computer
  id: 'type', name: 'Design studio', near: 'Look over the designer’s shoulder', desk: 'type',
  icon: 'M4 20 10.500 4h1L18 20M6.500 14.500h9M17.500 8.500l3-3 1.500 1.500-3 3',
  reach: 7.5, spot: () => STUDIO, face: 0, build: studio, live: letters,
}, {
  // a friend's city. It will not open inside another page, so the rocket takes you there instead
  id: 'space', name: 'Space City', near: 'Launch',
  url: 'https://space-city.pages.dev/#sala=GTSEAK4PVR',
  icon: 'M12 2.500c3 2.500 4 6 4 9.500l-1.500 4.500h-5L8 12c0-3.500 1-7 4-9.500ZM8.300 11.500 5 15v3.500l4-2M15.700 11.500 19 15v3.500l-4-2M10.500 19v2.500M13.500 19v2.500M12 7.800a1.500 1.500 0 1 0 .01 0',
  spot: bed, build: station, live: rocket, reach: 13,
}];
// where to come back to from a page that opened in a tab of its own
const HOME = /(github\.io|beforeidie\.live)$/.test(location.hostname) ? location.origin + location.pathname : 'https://haphfles.github.io/Duby/';
const join = (u, q) => u + (u.includes('?') ? '&' : '?') + q;

function surfboard() { // a board planted in the sand, and a ginger cat minding it. +z looks out to sea
  const P = [], W = y => .33 * Math.pow(max(0, sin(PI * Math.min(1, (y + .06) / 2.72))), .62), out = (k, d, z, c) => { const s = new THREE.Shape(), n = 34; for (let i = 0; i <= n; i++) { const y = i / n * 2.6; i ? s.lineTo(W(y) * k, y) : s.moveTo(W(y) * k, y); } for (let i = n; i >= 0; i--) { const y = i / n * 2.6; s.lineTo(-W(y) * k, y); } const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3 }), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + z - .1 * (p.getY(i) / 2.6) ** 3); g.computeVertexNormals(); return tint(g, c); };
  const B = [out(1, .05, 0, '#fff6e2'), out(.62, .062, -.006, '#ef7a2a'), out(.4, .074, -.012, '#fff6e2'), out(.2, .086, -.018, '#1f8fa3')]; for (const g of B) P.push(g.rotateX(-.16).rotateZ(.1).translate(0, -.22, 0));
  const F = '#d9772b', D = '#a9531c', w = '#fff1dc', x = .78, z = .22, cat = [ball(.17, .2, .27, 0, .24, -.04, F), ball(.145, .22, .15, 0, .38, .1, F), ball(.1, .15, .07, 0, .36, .2, w), ball(.15, .135, .135, 0, .67, .16, F), ball(.062, .045, .05, 0, .625, .28, w), ball(.018, .014, .012, 0, .648, .33, '#c4576b'), ...[-1, 1].flatMap(s => [tint(new THREE.ConeGeometry(.058, .13, 4).rotateZ(-s * .22).translate(s * .085, .815, .13), F), ball(.024, .03, .014, s * .058, .69, .278, '#16120f'), ball(.045, .15, .05, s * .075, .15, .2, F), ball(.052, .03, .075, s * .075, .03, .235, w), ball(.09, .11, .15, s * .13, .12, -.04, F)]), ...[-.13, -.03, .07].map(q => tint(new THREE.TorusGeometry(.168, .012, 6, 20, PI).translate(0, .3, q - .06), D)), ...[-.05, 0, .05].map(q => ball(.012, .012, .05, q, .795, .19, D))], tail = tint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, .1, -.26), V(.1, .07, -.42), V(.26, .1, -.42), V(.33, .26, -.33), V(.28, .4, -.3)]), 20, .034, 8), F);
  for (const g of [...cat, tail, ball(.036, .036, .036, .28, .41, -.3, w)]) P.push(g.scale(.62, .62, .62).rotateY(-.5).translate(x, 0, z));
  return mergeGeometries(P.map(g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g; }));
}

function boy() { // the same boy, sky blue jersey, with the tin of line in his hands. +z is where the pipa is
  const K = '#6b432b', B = '#5aa9dd', N = '#1b2a52', limb = (a, b, r, k) => { const p = V(...a), d = V(...b).sub(p), g = new THREE.CapsuleGeometry(r, d.length(), 5, 12); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); p.addScaledVector(d, .5); return tint(g.translate(p.x, p.y, p.z), k); };
  const P = [ball(.17, .21, .115, 0, .93, 0, B), ball(.155, .13, .115, 0, .75, 0, B), limb([0, 1.1, 0], [0, 1.2, .01], .045, K), ball(.115, .135, .125, 0, 1.33, .02, K), ball(.13, .115, .13, 0, 1.4, -.02, '#17110d'), ball(.02, .02, .025, 0, 1.33, .15, K), limb([0, .92, .2], [0, .92, .36], .05, '#d8154f'), limb([0, .92, .235], [0, .92, .325], .062, '#fff7ea')];
  for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1 - i / 30, r = Math.sqrt(1 - y * y); P.push(ball(.042, .042, .042, cos(a) * r * .125, 1.41 + y * .105, sin(a) * r * .125 - .025, '#17110d')); }
  for (const s of [-1, 1]) P.push(limb([s * .075, .68, 0], [s * .085, .46, s * .03], .085, N), limb([s * .085, .46, s * .03], [s * .09, .1, s * .05], .046, K), ball(.05, .04, .095, s * .09, .04, s * .05 + .03, '#f4f1ea'), limb([s * .175, 1.05, 0], [s * .23, .93, .05], .06, B), limb([s * .23, .93, .05], [s * .1, .93, .28], .04, K), ball(.022, .02, .012, s * .045, 1.345, .135, '#0d0907'));
  return mergeGeometries(P.map(g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g; }));
}
function pipa(o, scene, sky) { // his pipa, tail and line, moving with today's wind
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), kite = (r, k) => { g.fillStyle = k; g.beginPath(); g.moveTo(64, 64 - r); g.lineTo(64 + r * .9, 64 - r * .1); g.lineTo(64, 64 + r); g.lineTo(64 - r * .9, 64 - r * .1); g.fill(); }; g.fillStyle = '#d8154f'; g.fillRect(0, 0, 128, 128); kite(46, '#ffd21f'); kite(26, '#fff7ea'); kite(12, '#d8154f');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const p = [], u = [], q = [[0, 1.12], [.9, .16], [0, -1.12], [-.9, .16]]; for (const f of [[0, 1, 2], [0, 2, 3]]) for (const i of f) { p.push(q[i][0] * .33, q[i][1] * .33, -q[i][0] * q[i][0] * .08); u.push(q[i][0] / 2.3 + .5, q[i][1] / 2.3 + .5); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); geo.computeVertexNormals(); const k = new THREE.Mesh(geo, sky.haze(new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .12 }))); k.castShadow = true; scene.add(k);
  const NB = 9, bows = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.052).scale(1.5, .5, .5), sky.haze(new THREE.MeshStandardMaterial({ color: '#ffd21f', roughness: .7 })), NB), L = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(63), 3)), new THREE.LineBasicMaterial({ color: '#f4ecd8', transparent: true, opacity: .75 })); bows.frustumCulled = L.frustumCulled = false; scene.add(bows, L);
  const M = new THREE.Matrix4(), h = V(), e = V(), w = V(); let az = null;
  return (T, dt) => { const W = G.wind.value, s = max(1, W.length()), to = atan2(W.z, W.x); az = az === null ? to : az + atan2(sin(to - az), cos(to - az)) * min(1, dt); const a = az + .3 * sin(T * .47) + .1 * sin(T * 1.2), up = .82 + .2 * min(1, s / 9) + .06 * sin(T * .8), R = 11;
    o.k.rotation.y = atan2(cos(az), sin(az)); h.set(0, .95, .3).applyMatrix4(M.compose(o.k.position, o.k.quaternion, o.k.scale)); k.position.set(h.x + cos(a) * cos(up) * R, h.y + sin(up) * R, h.z + sin(a) * cos(up) * R); k.rotation.set(-.55, -a - PI / 2, .45 * sin(T * .47 + 1.2), 'YXZ'); k.updateMatrixWorld();
    const l = L.geometry.attributes.position; for (let i = 0; i < 21; i++) { const f = i / 20; l.setXYZ(i, h.x + (k.position.x - h.x) * f, h.y + (k.position.y - h.y) * f - 1.6 * f * (1 - f), h.z + (k.position.z - h.z) * f); } l.needsUpdate = true;
    e.set(0, -.37, 0).applyMatrix4(k.matrixWorld); w.set(cos(az), -.75, sin(az)).normalize(); for (let i = 0; i < NB; i++) { const f = i + 1; M.makeRotationFromEuler(new THREE.Euler(0, T + i, .5 * sin(T * 3 + i))).setPosition(e.x + w.x * f * .12 + sin(T * 3.1 - i * .8) * .022 * f, e.y + w.y * f * .12, e.z + w.z * f * .12 + cos(T * 2.7 - i * .8) * .022 * f); bows.setMatrixAt(i, M); } bows.instanceMatrix.needsUpdate = true; };
}

export class Portals {
  constructor(scene, sky, city) {
    const m = sky.haze(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }));
    this.list = PORTALS.map(o => { const s = o.spot((x, z) => city.surface(x, z)), { x, z } = s, y = city.surface(x, z), e = 1.5, sea = atan2(sdf(x - e, z) - sdf(x + e, z), sdf(x, z - e) - sdf(x, z + e)), k = new THREE.Mesh(o.build(), m); k.position.set(x, y, z); o = { ...o, face: o.face ?? s.a }; k.rotation.y = o.face ?? sea; k.scale.setScalar(o.size ?? 1); k.castShadow = k.receiveShadow = true; scene.add(k); const d = { ...o, at: V(x, y, z), sea: o.live ? o.face : sea, k }; d.move = o.live?.(d, scene, sky); return d; });
    this.cool = 0; this.trans = null; this.open = null;
  }
  update(T, dt) { for (const o of this.list) o.move?.(T, dt); }
  closest(p) { let b = null, d = 1e9; for (const o of this.list) { const y = o.deep && p.y > -3 ? 0 : o.at.y + (o.deep ? 5 : 1.6), e = hypot(p.x - o.at.x, p.z - o.at.z, (p.y - y) * .75); if (e < d) { d = e; b = o; } } return { o: b, d }; }
  // shows the other world over the island. ready() runs once you are in it
  show(o, ready, leave) {
    const el = document.getElementById('away'), f = document.createElement('iframe'), t0 = performance.now(); let done = false;
    const reveal = () => { if (done || this.open?.f !== f) return; done = true; el.classList.add('in'); f.focus(); ready?.(); };
    const refuse = () => { if (done || this.open?.f !== f) return; done = true; el.classList.add('link'); const a = document.getElementById('awaygo'); a.href = join(o.url, 'from=' + encodeURIComponent(HOME)); a.onclick = () => setTimeout(() => this.open?.f === f && this.close(), 900); a.focus(); }; // the island is back in view when you return to this tab
    f.allow = 'autoplay; gamepad; accelerometer; gyroscope; fullscreen'; f.title = o.name; this.open = { o, f, leave, off: e => { if (/frame|child|default/.test(e.effectiveDirective ?? '')) refuse(); } };
    document.addEventListener('securitypolicyviolation', this.open.off); el.classList.remove('in', 'link'); el.hidden = false; f.src = join(o.url, 'door=1'); el.prepend(f);
    let loaded = 0; f.onload = () => { loaded = performance.now(); };
    const poll = () => { if (done || this.open?.f !== f) return; let same = false, on = false; try { same = !!f.contentWindow.document && f.contentWindow.location.href !== 'about:blank'; if (same) on = o.play ? o.play(f.contentWindow) : !!loaded; } catch { same = false; }
      // on the same site the menu is skipped. From anywhere else a page cannot reach into it, so it opens as it is
      if (on || (loaded && !same && performance.now() - loaded > 250) || performance.now() - t0 > 30000) reveal(); else setTimeout(poll, 60); }; poll();
  }
  close() { const w = this.open; if (!w) return; const el = document.getElementById('away'); document.removeEventListener('securitypolicyviolation', w.off); el.classList.remove('in', 'link'); this.open = null; setTimeout(() => { w.f.remove(); el.hidden = true; w.leave?.(); }, 380); }
}
