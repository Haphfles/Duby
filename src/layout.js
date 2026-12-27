// Dublin as a tabletop miniature. x runs north, z runs east, y up. The DART sets the scale; everything else is squeezed around it.
export const S = 1;
const { sin, cos, abs, max, min, floor, hypot, PI, exp, sqrt } = Math;
export const clamp = (x, a, b) => min(b, max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
let sd = 1916; export const reseed = v => { const o = sd; sd = v; return o; }; export const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647; export const rr = (a, b) => a + (b - a) * rnd(), pick = a => a[floor(rnd() * a.length)];
export const h2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
// the corners of the noise are asked for again and again, so the last ones are kept: the same numbers, for a fraction of the work
const KX = new Int32Array(65536).fill(2147483647), KY = new Int32Array(65536), KV = new Float64Array(65536); export const hc = (X, Y) => { const i = (Math.imul(X, 73856093) ^ Math.imul(Y, 19349663)) & 65535; if (KX[i] === X && KY[i] === Y) return KV[i]; KX[i] = X; KY[i] = Y; return KV[i] = h2(X, Y); };
export const vn = (x, y) => { const X = floor(x), Y = floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hc(X, Y) * (1 - u) + hc(X + 1, Y) * u) * (1 - v) + (hc(X, Y + 1) * (1 - u) + hc(X + 1, Y + 1) * u) * v; };
export const fbm = (x, y, o = 4) => { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y); x = x * 2.03 + 17; y = y * 2.03 + 5; a *= .5; } return s; };


// Brazil is only made when the keeper has it switched on. When it is off, none of it is worked out, built or drawn
const told = await Promise.resolve(globalThis.WORLD).catch(() => null), last = (() => { try { return JSON.parse(localStorage.getItem('dublin-scene')); } catch { return null; } })();
export const FAR = (globalThis.DUBLIN_DEV?.brazil ?? globalThis.BRAZIL ?? (told ?? last)?.brazil) === 'on';
// the round of sea it all sits in
// Dublin was a round of its own first (C0); Brazil was put at its back later, and the round grew to hold them both. They touch at the front
export const C0 = { x: -6, z: -14, r: 204 }, CX = -6, CZ = FAR ? -124 : C0.z, RAD = FAR ? 314 : C0.r, DEEP = -72, OZ = -46; // Brazil is drawn in its own numbers and set down this much further back, with the sea between
// Brazil was sketched small, then stretched so the two countries have the same land
export const P = (x, z, ...r) => [x * 1.25, -142 + (z + 142) * 1.62, ...r];
export const inside = (x, z, m = 0) => (x - CX) ** 2 + (z - CZ) ** 2 < (RAD - m) ** 2;
const COAST = [[133, 34], [148, 44], [154, 66], [143, 92], [120, 104], [96, 98], [84, 82], [86, 60], [97, 42], [100, 22], [94, 0], [80, -17], [62, -25], [47, -22], [44, -4], [32, -3], [30, -26], [17, -26], [16, 20], [6, 21], [4, 4], [-4, -4], [-16, -6.5], [-28, -7], [-40, -6], [-52, 3], [-64, 18], [-73, 38], [-82, 58], [-96, 58], [-105, 42], [-114, 42], [-122, 60], [-132, 80], [-149, 82], [-160, 66], [-170, 50], [-178, 22], [-180, -14], [-176, -52], [-162, -92], [-138, -128], [-104, -157], [-62, -176], [-16, -184], [32, -181], [78, -166], [116, -140], [145, -102], [161, -60], [163, -18], [152, 12]];
function spline(P, closed, step) { // centripetal enough for our spacing
  const n = P.length, out = [], g = i => closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), L = hypot(c[0] - b[0], c[1] - b[1]), k = max(2, Math.round(L / step)); for (let j = 0; j < k; j++) { const t = j / k, o = []; for (let q = 0; q < b.length; q++) { if (typeof b[q] !== 'number') continue; o[q] = .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); } out.push(o); } }
  if (!closed) out.push([...P[n - 1]]); return out;
}
export const coast = spline(COAST, true, 3);


// ---- railway: [x, z, height, station, Irish name]. One track, one train
const RAIL = [[133, 88, 6.4], [132, 68, 6.4, 'Howth', 'Binn Éadair'], [128, 44, 6], [124, 20, 5.8], [114, -10, 6], [97, -36, 7.4], [74, -55, 9.6, 'Connolly', 'Stáisiún Uí Chonghaile'], [48, -64, 10.4], [22, -65, 10.4], [-3, -58, 8.8, 'Lansdowne Road', 'Bóthar Lansdún'], [-25, -44, 6.6], [-44, -26, 6], [-60, -8, 6, 'Dún Laoghaire', 'Dún Laoghaire'], [-75, 9, 7.2], [-90, 18, 8], [-108, 20, 7.6, 'Bray', 'Bré'], [-126, 27, 8.8], [-142, 28, 9.4], [-155, 18, 8], [-162, 0, 6.8, 'Greystones', 'Na Clocha Liatha'], [-162, -24, 6.4]];
const railP = spline(RAIL.map(([x, z, h]) => [x, z, h]), false, 2);
export const rail = { p: [], len: 0 };
{ let s = 0; railP.forEach((q, i) => { if (i) s += hypot(q[0] - railP[i - 1][0], q[1] - railP[i - 1][1]); rail.p.push({ s, x: q[0], z: q[1], y: q[2] }); }); rail.len = s;
  // even spacing, softened heights
  const N = Math.round(s), o = []; let j = 0; for (let i = 0; i <= N; i++) { const t = s * i / N; while (j < rail.p.length - 2 && rail.p[j + 1].s < t) j++; const a = rail.p[j], b = rail.p[j + 1], k = (t - a.s) / (b.s - a.s || 1); o.push({ s: t, x: mix(a.x, b.x, k), z: mix(a.z, b.z, k), y: mix(a.y, b.y, k) }); }
  for (let r = 0; r < 40; r++) { const c = o.map(v => [v.x, v.y, v.z]); for (let i = 1; i < N; i++) { o[i].y = (c[i - 1][1] + c[i][1] * 2 + c[i + 1][1]) / 4; if (r < 30) { o[i].x = (c[i - 1][0] + c[i][0] * 2 + c[i + 1][0]) / 4; o[i].z = (c[i - 1][2] + c[i][2] * 2 + c[i + 1][2]) / 4; } } }
  rail.p = o; rail.step = s / N; }
export function railAt(s, off = 0, o = {}) { const n = rail.p.length - 1, f = clamp(s / rail.step, 0, n - .0001), i = floor(f), k = f - i, a = rail.p[i], b = rail.p[i + 1], a0 = rail.p[max(0, i - 1)], b1 = rail.p[min(n, i + 2)];
  let tx = mix(b.x - a0.x, b1.x - a.x, k), tz = mix(b.z - a0.z, b1.z - a.z, k), ty = mix(b.y - a0.y, b1.y - a.y, k); const l = hypot(tx, tz) || 1; tx /= l; tz /= l; ty /= l;
  o.x = mix(a.x, b.x, k) - tz * off; o.z = mix(a.z, b.z, k) + tx * off; o.y = mix(a.y, b.y, k); o.tx = tx; o.tz = tz; o.ty = ty; return o; } // off > 0 is to the right when heading to Greystones
export const near = (x, z) => { let m = 1e9, k = 0; rail.p.forEach((q, i) => { const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < m) { m = d; k = i; } }); return { d: sqrt(m), s: rail.p[k].s }; };
export const PLAT = 45;
export const stations = RAIL.filter(r => r[3]).map(r => ({ name: r[3], ga: r[4], s: near(r[0], r[1]).s }));
stations[0].s = PLAT / 2 + 4; stations.at(-1).s = rail.len - PLAT / 2 - 4; stations.forEach((t, i) => t.d = [1, 1, 1, 1, 1, 1][i]); // platforms on the inland side
export const tunnel = { a: near(-126, 27).s, b: near(-146, 26).s };
export const viaduct = { a: near(94, -42).s, b: near(-10, -54).s };
export const trackOff = () => 0;
export const riverX = z => 23.5 + 2.4 * sin(z * .05 + .6), riverW = z => mix(5.6, 6.6, sm(-70, -30, z)) - 2.6 * sm(-104, -128, z) + 3.4 * sm(-154, -186, z), RIVER_END = -216, QUAY = -136; // through the lake, and out to the sea on the other side
// the Liffey rises in a lake in the hills
export const LAKE = [20, -146, 22, 13]; export const lake = (x, z) => (hypot((x - LAKE[0]) / LAKE[2], (z - LAKE[1]) / LAKE[3]) + (fbm(x * .09, z * .09) - .47) * .5 - 1) * 12;
export const river = (x, z) => z < RIVER_END ? 1e3 : abs(x - riverX(z)) - riverW(z);

// Grand Canal Dock: a square of still water behind the railway
export const DOCK = { x: -29.5, z: -65.4, w: 9.6, d: 4.9 }, dock = (x, z) => { const a = abs(x - DOCK.x) - DOCK.w, b = abs(z - DOCK.z) - DOCK.d; return max(a, b) < 0 ? max(a, b) : hypot(max(a, 0), max(b, 0)); };
// sculpted hills: [x, z, rx, rz, height, tint] tint 1 heather, 2 gorse and bracken, 3 meadow
export const HILLS = [[108, 82, 24, 22, 24, 1], [-88, 42, 16, 17, 17, 3], [-137, 45, 22, 33, 32, 2], [-136, -34, 29, 27, 40, 4], [-112, -76, 42, 34, 34, 1], [-70, -92, 40, 32, 31, 3], [-104, -122, 42, 30, 30, 1], [-54, -138, 38, 27, 25, 2], [-150, -72, 25, 27, 23, 3], [-116, -8, 18, 15, 13, 3], [66, -150, 26, 17, 9, 3], [118, -100, 25, 21, 8, 3]];
const B = { x0: C0.x - C0.r - 2.5, x1: C0.x + C0.r + 2.5, z0: C0.z - C0.r - 2.5, z1: C0.z + C0.r + 2.5 }, CELL = 1.25, NX = Math.round((B.x1 - B.x0) / CELL), NZ = Math.round((B.z1 - B.z0) / CELL);
const W = NX + 1, H = NZ + 1, sdfA = new Float32Array(W * H), railD = new Float32Array(W * H).fill(1e3), railY = new Float32Array(W * H), hgt = new Float32Array(W * H);
{ // signed distance to the coast
  // each piece of shore is first asked whether it could be nearer than what the last cell found, and nearly all say no
  const n = coast.length, E = Array.from({ length: n }, (_, k) => { const a = coast[(k + n - 1) % n], b = coast[k], ex = b[0] - a[0], ez = b[1] - a[1]; return { a0: a[0], a1: a[1], b0: b[0], b1: b[1], ex, ez, l: ex * ex + ez * ez, mx: a[0] + ex / 2, mz: a[1] + ez / 2, h: hypot(ex, ez) / 2 + 1e-6 }; });
  for (let j = 0; j < H; j++) { const z = B.z0 + j * CELL, X = []; for (const e of E) if ((e.a1 > z) !== (e.b1 > z)) X.push((e.b0 - e.a0) * (z - e.a1) / (e.b1 - e.a1) + e.a0); let r = 1e6;
    for (let i = 0; i < W; i++) { const x = B.x0 + i * CELL; let m = 1e12, inn = false; for (let k = 0; k < n; k++) { const e = E[k], u = x - e.mx, v = z - e.mz, q = r + e.h; if (u * u + v * v > q * q) continue; const wx = x - e.a0, wz = z - e.a1, t = clamp((wx * e.ex + wz * e.ez) / e.l, 0, 1), dx = wx - e.ex * t, dz = wz - e.ez * t, d = dx * dx + dz * dz; if (d < m) m = d; } for (const c of X) if (x < c) inn = !inn; const d = sqrt(m); r = d + CELL + 1e-6; sdfA[j * W + i] = (inn ? 1 : -1) * d; } }
  for (const q of rail.p) { const I = Math.round((q.x - B.x0) / CELL), J = Math.round((q.z - B.z0) / CELL); for (let b = -18; b <= 18; b++) for (let a = -18; a <= 18; a++) { const i = I + a, j = J + b; if (i < 0 || j < 0 || i >= W || j >= H) continue; const d = hypot(B.x0 + i * CELL - q.x, B.z0 + j * CELL - q.z), k = j * W + i; if (d < railD[k]) { railD[k] = d; railY[k] = q.y + (q.s > viaduct.a && q.s < viaduct.b ? 1000 : 0) + (q.s > tunnel.a && q.s < tunnel.b ? 2000 : 0); } } } }
const bil = (A, x, z) => { const u = clamp((x - B.x0) / CELL, 0, NX - .001), v = clamp((z - B.z0) / CELL, 0, NZ - .001), i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * W + i; return mix(mix(A[k], A[k + 1], a), mix(A[k + W], A[k + W + 1], a), b); };
const sdf = (x, z) => bil(sdfA, x, z), ground = (x, z) => x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1 ? DEEP : bil(hgt, x, z);
export const railDist = (x, z) => bil(railD, x, z);
const G = (x, z, a, b, r) => exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r));
export const strand = (x, z) => clamp(G(x, z, -17, -6, 13) + G(x, z, 97, 14, 17) + G(x, z, -110, 43, 11) * .8, 0, 1);
export const hillAt = (x, z) => { let m = 0, t = 0, top = 0; for (const [a, b, rx, rz, q, k] of HILLS) { const far = hypot((x - a) / rx, (z - b) / rz); if (far > 1.15) continue; const w = (fbm(x * .035 + a, z * .035) - .47) * .5, u = far + w * .6; if (u < 1) { const rg = 1 - abs(fbm(x * .042 + 5, z * .042 + a) - .47) * 5.5, v = (k === 4 ? q * Math.pow(1 - max(0, u), 1.05) * (1 + .3 * sin(max(0, u) * PI)) : q * Math.pow(cos(max(0, u) * PI / 2), 1.25)) * (1 + (rg - .4) * .2 * min(1, u * 2.4)); m = Math.pow(m ** 2.4 + v ** 2.4, 1 / 2.4); if (v > top) { top = v; t = k === 4 ? 2 : k; } } } return { m, t }; };
const tint = new Uint8Array(W * H);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = B.x0 + i * CELL, z = B.z0 + j * CELL, k = j * W + i, d = sdfA[k], st = strand(x, z), n = fbm(x * .035 + 7, z * .035), n2 = fbm(x * .12, z * .12);
  const bed = mix(DEEP + 9 + 24 * n + 3 * n2, DEEP + 15 + 2 * n2, exp(-(((x - 8) / 44) ** 4) - (((z - 158) / 24) ** 4))); let h;
  if (d < 0) { const q = -d, cliff = mix(-1.5 - 3 * sm(0, 3, q), -.4 - q * .16, st); h = mix(cliff, bed, sm(mix(1, 8, st), mix(15, 34, st), q + (n2 - .5) * 7)); }
  else { h = mix(4.2 * sm(-.6, 2.4, d), 3.6 * sm(0, 20, d), st) + (n - .45) * 2.4 * sm(4, 26, d); const { m, t } = hillAt(x, z); if (m > 1.6) tint[k] = t; h += m * sm(-1, 12, d) + (n2 - .47) * min(1.6, m * .12); }
  const lk = lake(x, z); if (lk < 5) h = lk < -.5 ? -4 : mix(4.2, h, sm(.4, 5, lk));
  const rv = river(x, z); if (lk > -.6 && d > -12 && rv < 9) h = rv < .7 ? min(h, -5) : lk < 1.6 ? h : mix(z < -150 ? mix(h, 4.4, sm(-1, 6, d)) : 4.4, h, sm(1.5, 9, rv));
  { const q = dock(x, z); if (q < 7) h = q < 1.1 ? -4 : mix(4.25, h, sm(2.8, 7, q)); }
  if (railD[k] < 22 && d > -5) { const f = floor(railY[k] / 1000), y = railY[k] % 1000; if (f === 0) h = mix(y - .75, h, sm(3.6, 8 + min(8, abs(h - y)), railD[k])); else if (f === 1) h = min(h, mix(4.4, h, sm(5, 15, railD[k]))); }
  for (const [a, b, r, q] of [[163, 40, 8, 8], [-66, 76, 8, 5]]) { const t = hypot(x - a, z - b) / r; if (t < 2.6) h = max(h, t < 1 ? q * sqrt(1 - t * t) + .4 : .4 - (t - 1) * 26); }
  hgt[k] = h;
}
const slope = (x, z) => hypot(ground(x + 1.5, z) - ground(x - 1.5, z), ground(x, z + 1.5) - ground(x, z - 1.5)) / 3;

// ---- streets: one connected network of junctions and edges. kind 'city' has kerbs and buses, 'lane' has hedges
const N = { howth: [140.5, 43], sutton: [134, 12], clontarf: [125, -16], fairview: [108, -46], parnell: [99, -86], oconnell: [33.4, -76], beckettN: [32, -33], beckettS: [10.5, -33], dame: [12.6, -76], merrion: [-52, -45], greystones: [-151, -3], lakeE: [52, -131], lakeW: [8, -125] };
const E = [
  ['howth', 'sutton', 'city', [[137.5, 28]]], ['sutton', 'clontarf', 'city', [[131, -2]]], ['clontarf', 'fairview', 'city', [[118, -32]]], ['fairview', 'parnell', 'city', [[105, -60], [102.5, -74]]],
  ['parnell', 'oconnell', 'city', [[88, -86.4], [72, -87], [56, -87.4], [42, -82]]], ['oconnell', 'dame', 'city', []], ['oconnell', 'beckettN', 'city', [[31.6, -64], [31.2, -48]]], ['beckettN', 'beckettS', 'city', []], ['beckettS', 'dame', 'city', [[10, -46], [11, -62]]],
  ['dame', 'merrion', 'city', [[4, -84.2], [-12, -86], [-32, -85.6], [-46, -77], [-51, -60]]], ['beckettS', 'merrion', 'city', [[6.5, -24.5], [-2, -17.4], [-13, -14.6], [-24, -15], [-33, -19.6], [-39, -28], [-44.5, -38]]],
  ['merrion', 'greystones', 'city', [[-55.5, -31], [-68, -14.5], [-79, -2], [-87, 6], [-98, 8.6], [-118, 8.6], [-136, 11], [-147, 7]]], ['sutton', 'beckettN', 'city', [[126, 8.6], [114, 3.5], [104, -6], [92, -20], [76, -33], [58, -31], [47, -28.6], [39.5, -29.4]]],
  ['parnell', 'sutton', 'lane', [[112, -87], [126, -85], [138, -69], [144.5, -44], [143.5, -14], [140, 4]]], ['parnell', 'lakeE', 'lane', [[98, -100], [96.5, -112], [90, -126], [72, -133.5]]], ['lakeE', 'lakeW', 'lane', [[38, -127], [23, -125.4]]], ['lakeW', 'dame', 'lane', [[9, -112], [10.6, -97], [11.6, -86]]],
  ['lakeW', 'lakeE', 'lane', [[-8, -133], [-15, -148], [-10, -164], [12, -171], [42, -170], [59, -158], [57, -141]]]];
export const roads = { nodes: {}, edges: [], step: 1 }, crossings = [];
for (const k in N) roads.nodes[k] = { x: N[k][0], z: N[k][1], e: [], y: 0 };
for (const [a, b, kind, mid] of E) { const raw = spline([N[a], ...mid, N[b]], false, 1), acc = [0]; for (let i = 1; i < raw.length; i++) acc.push(acc[i - 1] + hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const L = acc.at(-1), n = Math.round(L), p = []; let j = 0; for (let i = 0; i <= n; i++) { const t = L * i / n; while (j < raw.length - 2 && acc[j + 1] < t) j++; const k = (t - acc[j]) / (acc[j + 1] - acc[j] || 1); p.push({ x: mix(raw[j][0], raw[j + 1][0], k), z: mix(raw[j][1], raw[j + 1][1], k), y: 0 }); }
  const e = { a, b, kind, w: kind === 'city' ? 4.6 : 3.6, p, L, d: L / n, xs: [], i: roads.edges.length }; roads.edges.push(e); roads.nodes[a].e.push([e, 1]); roads.nodes[b].e.push([e, -1]); }
const over = (x, z) => river(x, z) < 1.4 && lake(x, z) > .6;
for (const e of roads.edges) { // heights: follow the land, level over bridges, up to the rails at crossings
  const P = e.p; P.forEach((q, i) => { q.wet = over(q.x, q.z); q.y = q.wet ? 5.05 : max(3.6, ground(q.x, q.z)); q.fix = q.wet; }); for (let i = 1; i < P.length; i++) for (let k = 0; k < rail.p.length - 1; k++) { const a = P[i - 1], b = P[i], c = rail.p[k], d = rail.p[k + 1]; if (abs(c.x - a.x) > 4 || abs(c.z - a.z) > 4) continue; const D = (b.x - a.x) * (d.z - c.z) - (b.z - a.z) * (d.x - c.x), t = ((c.x - a.x) * (d.z - c.z) - (c.z - a.z) * (d.x - c.x)) / D, u = ((c.x - a.x) * (b.z - a.z) - (c.z - a.z) * (b.x - a.x)) / D; if (t < 0 || t >= 1 || u < 0 || u >= 1) continue; const hit = { x: mix(a.x, b.x, t), z: mix(a.z, b.z, t), y: mix(c.y, d.y, u), s: c.s, es: (i - 1 + t) * e.d, e, under: c.s > viaduct.a && c.s < viaduct.b }; if (!crossings.some(q => hypot(q.x - hit.x, q.z - hit.z) < 1)) { crossings.push(hit); if (!hit.under) e.xs.push(hit); } }
  for (const x of crossings) if (x.e === e) P.forEach((q, i) => { const d = abs(i * e.d - x.es); if (!x.under && d < 2.4) { q.y = x.y - .03; q.fix = 1; } if (x.under && d < 7) { q.y = 4.1; q.fix = 1; } });
}
for (const k in roads.nodes) { const n = roads.nodes[k]; let y = 0; for (const [e, d] of n.e) y += (d > 0 ? e.p[0] : e.p.at(-1)).y; n.y = y / n.e.length; }
for (const e of roads.edges) { const P = e.p; const pin = () => { P[0].y = roads.nodes[e.a].y; P.at(-1).y = roads.nodes[e.b].y; }; pin(); for (let r = 0; r < 160; r++) { const c = P.map(q => q.y); for (let i = 1; i < P.length - 1; i++) if (!P[i].fix) P[i].y = (c[i - 1] + c[i] + c[i + 1]) / 3; } pin(); P.forEach((q, i) => { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], l = hypot(b.x - a.x, b.z - a.z) || 1; q.tx = (b.x - a.x) / l; q.tz = (b.z - a.z) / l; }); }
const roadD = new Float32Array(W * H).fill(1e3);
{ const rY = new Float32Array(W * H), rW = new Float32Array(W * H); for (const e of roads.edges) for (const q of e.p) { if (q.wet) continue; const I = Math.round((q.x - B.x0) / CELL), J = Math.round((q.z - B.z0) / CELL); for (let b = -7; b <= 7; b++) for (let a = -7; a <= 7; a++) { const i = I + a, j = J + b; if (i < 0 || j < 0 || i >= W || j >= H) continue; const k = j * W + i, d = hypot(B.x0 + i * CELL - q.x, B.z0 + j * CELL - q.z); if (d < roadD[k]) { roadD[k] = d; rY[k] = q.y; rW[k] = e.w / 2; } } }
  for (let k = 0; k < W * H; k++) if (roadD[k] < 9 && hgt[k] > 1.2) { const n = rW[k] + 1.7; hgt[k] = mix(rY[k] - .27, hgt[k], sm(n, n + 4.4, roadD[k])); } }
const roadD0 = (x, z) => bil(roadD, x, z);
export const onEdge = (e, s, o = {}) => { const f = clamp(s / e.d, 0, e.p.length - 1.0001), i = floor(f), k = f - i, a = e.p[i], b = e.p[i + 1]; o.x = mix(a.x, b.x, k); o.z = mix(a.z, b.z, k); o.y = mix(a.y, b.y, k); o.tx = mix(a.tx, b.tx, k); o.tz = mix(a.tz, b.tz, k); const l = hypot(o.tx, o.tz) || 1; o.tx /= l; o.tz /= l; return o; };
// walled pastures: x, z, width, depth, turn, sheep
export const PASTURE = [[47, -108.5, 17, 13, 1.3, 11], [-26, -166, 16, 11.5, .4, 9], [102, -133, 19, 11.5, .6, 12], [-8, -119, 15, 11, .4, 8], [84, -153, 20, 15, .3, 12, 1], [-58, -158, 20, 13, .35, 10, 1], [-1, -176.4, 15, 7, 0, 5, 1], [135, -104, 12, 18, .5, 8, 1]];


// ---- Brazil, at the back: São Paulo on its plateau to the south, Rio Grande do Norte's dunes to the north.
// Dublin above is worked out exactly as it always was, so nobody's house moves; this is set down behind it, over the water
const BRASIL = [[-120, -147], [-150, -157], [-170, -175], [-178, -202], [-162, -230], [-132, -254], [-96, -270], [-58, -280], [-22, -284], [6, -278], [20, -284], [33, -283], [42, -266], [60, -262], [76, -272], [92, -264], [112, -248], [138, -240], [162, -216], [178, -188], [174, -164], [157, -148], [134, -142], [110, -146], [84, -157], [58, -166], [36, -174], [14, -188], [-6, -174], [-32, -163], [-62, -166], [-92, -157]].map(q => P(...q));
const brL = spline(BRASIL, true, 9), brD = (x, z) => { let m = 1e12, inn = false; const n = brL.length; for (let i = 0, j = n - 1; i < n; j = i++) { const a = brL[j], b = brL[i], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1], t = clamp((wx * ex + wz * ez) / (ex * ex + ez * ez), 0, 1), u = wx - ex * t, v = wz - ez * t, q = u * u + v * v; if (q < m) m = q; if ((a[1] > z) !== (b[1] > z) && x < ex * (z - a[1]) / ez + a[0]) inn = !inn; } return inn ? sqrt(m) : -sqrt(m); };
// [x, z, rx, rz, height]
const SERRA = [[-150, -190, 30, 42, 32], [-128, -168, 27, 26, 18], [-160, -216, 18, 21, 14]].map(q => P(...q)), DUNES = [[128, -191, 29, 25, 21], [112, -223, 15, 12, 8], [151, -159, 16, 12, 7], [90, -187, 20, 18, 12]].map(q => P(...q));
export const MORRO = P(66, -254, 17, 24, 23), LAGOA = P(101, -206, 10, 8), CANAL = { x: -87.5, z: -297, w: 5.2 };
export const north = x => sm(7, 25, x), canal = (x, z) => hypot(x - CANAL.x - 2 * sin(z * .08), max(0, z - CANAL.z)) - CANAL.w, lagoa = (x, z) => (hypot((x - LAGOA[0]) / LAGOA[2], (z - LAGOA[1]) / LAGOA[3]) - 1) * 8;
const mound = (x, z, [a, b, rx, rz, q], k = .5) => { const u = hypot((x - a) / rx, (z - b) / rz) + (fbm(x * .04 + a, z * .04) - .47) * k; return u < 1 ? q * (1 - u * u) ** 1.35 : 0; };
export const morro = (x, z) => mound(x, z, MORRO, .15), serra = (x, z) => { let m = 0; for (const h of SERRA) m = max(m, mound(x, z, h)); return m; };
// a dune climbs gently one way and falls off sharply the other
export const dune = (x, z) => { let m = 0; for (const h of DUNES) { const w = (x - h[0]) / h[2]; if (abs(w) < 1.4) m = max(m, mound(x + w * w * 5, z, h, .3)); } return m * (.86 + .14 * sin((x + fbm(x * .05, z * .05) * 26) * .34 + z * .12)); };
export const falesia = (x, z) => G(x, z, 197.5, -267, 33) > .3 ? sm(.3, .55, G(x, z, 197.5, -267, 33)) : 0;
const OLD = { B, NX, NZ, GW: W, GH: H, sdf, ground, tint, slope };
const nB = { x0: CX - RAD - 2.5, x1: CX + RAD + 2.5, z0: CZ - RAD - 2.5, z1: CZ + RAD + 2.5 }, nX = Math.round((nB.x1 - nB.x0) / CELL), nZ = Math.round((nB.z1 - nB.z0) / CELL), gw = nX + 1, gh = nZ + 1, oi = Math.round((B.x0 - nB.x0) / CELL), oj = Math.round((B.z0 - nB.z0) / CELL);
const hN = new Float32Array(gw * gh), sN = new Float32Array(gw * gh), bN = new Float32Array(gw * gh).fill(-1e3), tN = new Uint8Array(gw * gh);
for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
  const k = j * gw + i, x = nB.x0 + i * CELL, z = nB.z0 + j * CELL, a = i - oi, b = j - oj, was = a >= 0 && b >= 0 && a < W && b < H, q = b * W + a, far = was ? 0 : hypot(max(B.x0 - x, 0, x - B.x1), max(B.z0 - z, 0, z - B.z1));
  if (!was && (x - CX) ** 2 + (z - CZ) ** 2 > (RAD + 5) ** 2) { sN[k] = -90; hN[k] = DEEP; continue; }
  let d0 = was ? sdfA[q] : sdf(x, z) - far, h0 = was ? hgt[q] : DEEP + 9 + 24 * fbm(x * .035 + 7, z * .035) + 3 * fbm(x * .12, z * .12); if (was) tN[k] = tint[q];
  sN[k] = d0; hN[k] = h0; const w = z - OZ; if (!FAR || w > -118 || w < -408 || abs(x) > 256 || d0 > 14) continue;
  const d = brD(x, w); bN[k] = d; if (d < -46) continue; const n = fbm(x * .035 + 7, z * .035), n2 = fbm(x * .12, z * .12), N = north(x); let h;
  if (d < 0) { const p = -d, D = sm(-40, 44, x); h = mix(mix(-1.5 - 3 * sm(0, 3, p), -.4 - p * .13, D), DEEP + 9 + 24 * n + 3 * n2, sm(mix(1, 9, D), mix(15, 38, D), p + (n2 - .5) * 7)); if (d0 <= 0) { h = max(h, h0); } else h = h0; }
  else {
    const cl = falesia(x, w), sp = 4.2 * sm(-.6, 2.4, d) + 2.6 * sm(6, 26, d) + (n - .45) * 2 * sm(8, 30, d), rn = mix(4.4 * sm(0, 24, d), 1.2 * sm(0, 6, d) + 8.6 * sm(6, 8.6, d + (n2 - .5) * 3), cl) + (n - .45) * 1.6 * sm(8, 26, d);
    h = mix(sp, rn, N) + serra(x, w) * sm(0, 14, d) + dune(x, w) * sm(7, 22, d) * (1 - cl * .7) + morro(x, w) * sm(-1, 7, d);
    const c = canal(x, w); if (c < 5) h = c < 0 ? -4 : mix(4.4, h, sm(.6, 5, c)); const l = lagoa(x, w); if (l < 9) h = l < -.4 ? -2.4 : mix(1.5, h, sm(.2, 9, l));
    h = mix(max(h, h0), h0, sm(4, 14, d0));
  }
  hN[k] = h; sN[k] = max(d0, d);
}
let rN; const bilN = (A, x, z) => { const u = clamp((x - nB.x0) / CELL, 0, nX - .001), v = clamp((z - nB.z0) / CELL, 0, nZ - .001), i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * gw + i; return mix(mix(A[k], A[k + 1], a), mix(A[k + gw], A[k + gw + 1], a), b); };
const groundN = (x, z) => x < nB.x0 || x > nB.x1 || z < nB.z0 || z > nB.z1 ? DEEP : bilN(hN, x, z), sdfN = (x, z) => bilN(sN, x, z), slopeN = (x, z) => hypot(groundN(x + 1.5, z) - groundN(x - 1.5, z), groundN(x, z + 1.5) - groundN(x, z - 1.5)) / 3;
// ---- its streets, drawn as a plan: a network of their own, with no road to Dublin
{ const join = (k, x, z) => roads.nodes[k] = { x, z, e: [], y: 0, br: 1 }, tie = e => { roads.edges.push(e); roads.nodes[e.a].e.push([e, 1]); roads.nodes[e.b].e.push([e, -1]); };
  const N2 = { consolacao: [-84, -206], trianon: [-54, -206], paraiso: [-12, -206], perdizes: [-109, -226], augusta: [-54, -226.5], bras: [-11, -226], republica: [-54, -247], pinacoteca: [-13, -246], natal: [31, -207], ponta: [40, -235], tirol: [56, -189], pium: [87, -239], touros: [163, -186] };
  for (const k in N2) N2[k] = P(...N2[k]);
  for (const k in N2) join(k, N2[k][0], N2[k][1] + OZ);
  if (!FAR) for (const k in N2) delete roads.nodes[k]; const E2 = !FAR ? [] : [
    ['consolacao', 'trianon', []], ['trianon', 'paraiso', []], ['trianon', 'augusta', []], ['augusta', 'republica', []], ['republica', 'pinacoteca', []], ['pinacoteca', 'bras', []], ['bras', 'paraiso', []],
    ['consolacao', 'perdizes', [[-98, -206], [-107, -211]]], ['perdizes', 'republica', [[-108, -238], [-100, -246], [-84, -248], [-68, -247.5]]], ['perdizes', 'augusta', [[-92, -226.5], [-72, -226.5]]], ['augusta', 'bras', [[-32, -226.5]]],
    ['republica', 'pinacoteca', [[-53.5, -257], [-46, -265], [-30, -267], [-16, -262], [-13, -254]]], ['consolacao', 'trianon', [[-86, -192], [-81, -182], [-69, -178.5], [-58, -181], [-53, -192]]],
    ['paraiso', 'natal', [[2, -206], [18, -207]]], ['natal', 'ponta', [[33, -221]]], ['pinacoteca', 'ponta', [[4, -247], [24, -243]]], ['natal', 'tirol', [[42, -200]]], ['ponta', 'pium', [[54, -235.5], [70, -236]]], ['tirol', 'pium', [[62, -200], [72, -217], [81, -229]]],
    ['pium', 'touros', [[100, -238], [118, -234], [134, -222], [146, -210], [156, -199]]], ['tirol', 'touros', [[66, -176], [82, -169], [102, -168], [126, -169], [146, -173]]]].map(([a, b, m]) => [a, b, m.map(q => P(...q))]);
  for (const [a, b, mid] of E2) { const raw = spline([N2[a], ...mid, N2[b]], false, 1), acc = [0]; for (let i = 1; i < raw.length; i++) acc.push(acc[i - 1] + hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const L = acc.at(-1), n = Math.round(L), p = []; let j = 0; for (let i = 0; i <= n; i++) { const t = L * i / n; while (j < raw.length - 2 && acc[j + 1] < t) j++; const k = (t - acc[j]) / (acc[j + 1] - acc[j] || 1), x = mix(raw[j][0], raw[j + 1][0], k), z = mix(raw[j][1], raw[j + 1][1], k), wet = canal(x, z) < 1.6; p.push({ x, z: z + OZ, wet, fix: wet, y: wet ? 7.3 : max(4.3, groundN(x, z + OZ)) }); }
    tie({ a, b, kind: 'city', w: 4.6, p, L, d: L / n, xs: [], i: roads.edges.length, br: 1 }); }
  const fresh = roads.edges.filter(e => e.br); if (FAR) for (const k in N2) { const n = roads.nodes[k]; n.y = n.e.reduce((y, [e, d]) => y + (d > 0 ? e.p[0] : e.p.at(-1)).y, 0) / n.e.length; }
  for (const e of fresh) { const P = e.p, pin = () => { P[0].y = roads.nodes[e.a].y; P.at(-1).y = roads.nodes[e.b].y; }; pin(); for (let q = 0; q < 220; q++) { const c = P.map(v => v.y); for (let i = 1; i < P.length - 1; i++) if (!P[i].fix) P[i].y = (c[i - 1] + c[i] + c[i + 1]) / 3; } pin(); P.forEach((q, i) => { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], l = hypot(b.x - a.x, b.z - a.z) || 1; q.tx = (b.x - a.x) / l; q.tz = (b.z - a.z) / l; }); }
  // cut and fill: the ground is shaped to the road, never the road draped on the ground
  const rY = new Float32Array(gw * gh); rN = new Float32Array(gw * gh).fill(1e3); for (const e of fresh) for (const q of e.p) { if (q.wet) continue; const I = Math.round((q.x - nB.x0) / CELL), J = Math.round((q.z - nB.z0) / CELL); for (let b = -10; b <= 10; b++) for (let a = -10; a <= 10; a++) { const i = I + a, j = J + b; if (i < 0 || j < 0 || i >= gw || j >= gh) continue; const k = j * gw + i, d = hypot(nB.x0 + i * CELL - q.x, nB.z0 + j * CELL - q.z); if (d < rN[k]) { rN[k] = d; rY[k] = q.y; } } }
  for (let k = 0; k < gw * gh; k++) if (rN[k] < 13 && hN[k] > 1.2) { hN[k] = mix(rY[k] - .27, hN[k], sm(4.2, 11, rN[k])); } }
let whole = false; export const unfold = () => { whole = true; }; // Dublin is planted before Brazil's roads are there to be avoided
export const roadDist = (x, z) => min(roadD0(x, z), !whole || z > -190 ? 1e3 : bilN(rN, x, z));
// how far into Brazil a spot is, and less than nothing in Dublin or at sea
export const brasil = (x, z) => !FAR || z > -186 ? -99 : bilN(bN, x, z);
export { CELL, OLD, nB as B, hN as heights, gw as GW, gh as GH, tN as tint, groundN as ground, sdfN as sdf, slopeN as slope };
