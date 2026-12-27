// Renderer, contact shadows, and applying the live moment.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { Studio, G } from './studio.js';
import { Live, light, when } from './live.js';
import { mix, sm, clamp } from './layout.js';
export const dev = self.DUBLIN_DEV, still = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = Math.min(innerWidth, innerHeight) < 500;
export const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const R = new THREE.WebGLRenderer({ canvas: $('view'), powerPreference: 'high-performance', antialias: false });
R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false;
export const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(15, 1, 1, 6000), sky = new Studio(R, scene), live = new Live();
const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', IGN = 'float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }';
const RTS = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: dev ? 0 : 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }), RTA = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
const aoU = { d: { value: RTS.depthTexture }, ip: { value: new THREE.Matrix4() }, pr: { value: new THREE.Matrix4() }, res: { value: new THREE.Vector2() }, rad: { value: 5 } };
const aoQ = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: aoU, vertexShader: VS, fragmentShader: `uniform sampler2D d; uniform mat4 ip,pr; uniform vec2 res; uniform float rad; ${IGN} vec3 P(vec2 q){ vec4 p=ip*vec4(vec3(q,texture2D(d,q).r)*2.-1.,1.); return p.xyz/p.w; }
  void main(){ vec2 u=(floor(gl_FragCoord.xy)*2.+.5)/res; float z=texture2D(d,u).r; if(z>.99999){ gl_FragColor=vec4(1.); return; } vec3 p=P(u); vec2 e=1./res; vec3 a=P(u+vec2(e.x,0))-p,b=p-P(u-vec2(e.x,0)),c=P(u+vec2(0,e.y))-p,f=p-P(u-vec2(0,e.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(f.z)?c:f)); vec2 g4=mod(floor(gl_FragCoord.xy),4.); float o=0.,j=fract((g4.x+g4.y*4.+.5)/16.*7.); 
  for(int k=0;k<2;k++){ float R=rad*(k==0?1.:3.6); float s=clamp(R*pr[1][1]*.5/-p.z,.002,.2); for(int i=0;i<9;i++){ float t=(float(i)+.5+j*.5)/9.5,g=6.2832*(float(i)*.381966+j)+float(k); vec2 q=u+vec2(cos(g)*res.y/res.x,sin(g))*s*t; vec3 v=P(q)-p; float l=dot(v,v); o+=max(0.,dot(v,n)-.02*rad)/(l+.03*R*R)*R*smoothstep(R*R*5.,R*R*.6,l)*(k==0?1.:.62); } }
  gl_FragColor=vec4(vec3(clamp(1.-o*.085,0.,1.)),1.); }` }));
const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, s: { value: null }, d: { value: null }, ao: { value: null }, nf: { value: new THREE.Vector2() }, res: { value: new THREE.Vector2() }, night: G.night }, vertexShader: VS,
  fragmentShader: `varying vec2 u; uniform sampler2D s,d,ao; uniform vec2 nf,res; uniform float night; float Z(vec2 q){ float z=texture2D(d,q).r*2.-1.; return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x)); }
  void main(){ float a=0.,w=0.,z=Z(u); vec2 e=1./res; for(int i=-1;i<3;i++) for(int j=-1;j<3;j++){ vec2 o=(vec2(i,j)-.5)*e*2.; float k=exp(-abs(Z(u+o)-z)*.6); a+=texture2D(ao,u+o).r*k; w+=k; } a=w>0.?a/w:1.; gl_FragColor=vec4(texture2D(s,u).rgb*mix(mix(vec3(.26,.20,.26),vec3(.12,.12,.22),night),vec3(1.),a),1.); gl_FragColor.rgb=min(max(gl_FragColor.rgb,vec3(0.)),vec3(48.)); }` });
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, asp: { value: 1 }, ex: { value: 1 }, rush: { value: 0 }, way: { value: new THREE.Vector2(.5, .5) }, night: G.night }, vertexShader: VS,
  fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform float t,asp,ex,night,rush; uniform vec2 way; float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    vec3 curve(vec3 x){ x=max(vec3(0),x); vec3 l=x; vec3 hi=1.-exp(-(x-.55)*1.55)*.45; return mix(l,hi,step(.55,x)); }
    void main(){ vec2 d=u-.5; vec3 c=texture2D(tDiffuse,u).rgb;
      // speed: the edges streak away from where you are heading, the bird itself stays sharp
      if(rush>.004){ float m=smoothstep(.17,.62,length((u-vec2(.5,.45))*vec2(min(asp,1.5),1.))); if(m>.001){ vec2 v=(way-u)*rush*m*.1; float w=1.,j=h(gl_FragCoord.xy)*.6; for(int i=1;i<14;i++){ float f=(float(i)-j)/13.; float k=1.-f*.55; c+=texture2D(tDiffuse,u+v*f).rgb*k; w+=k; } c/=w; } }
      c*=ex; float l=dot(c,vec3(.21,.72,.07)); c=mix(vec3(l),c,mix(1.10,1.02,night)); c=curve(c); c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.16); c*=1.-dot(d*vec2(asp,1.),d*vec2(asp,1.))*.16; c+=(h(gl_FragCoord.xy*1.3+fract(t)*91.)-.5)*.016; gl_FragColor=vec4(c,1.); }` });
lens.uniforms.s.value = RTS.texture; lens.uniforms.d.value = RTS.depthTexture; lens.uniforms.ao.value = RTA.texture; lens.uniforms.night = grade.uniforms.night = G.night; // the passes copy their inputs, so link these by hand
const comp = new EffectComposer(R, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .2, .7, 1.1); comp.addPass(lens); comp.addPass(bloom); comp.addPass(grade);
// how fast it feels, 0 to 1, and where on the screen you are going
export const rush = { k: 0, x: .5, y: .5 };
export let quality = dev?.dpr ?? Math.min(devicePixelRatio, 1.6); export const sizers = []; export const focus = { rad: 5 };
export function setQuality(q) { quality = q; size(); }
export function size() { const w = innerWidth, h = innerHeight, W = Math.round(w * quality), H = Math.round(h * quality); R.setPixelRatio(quality); R.setSize(w, h, false); comp.setPixelRatio(quality); comp.setSize(w, h); RTS.setSize(W, H); RTA.setSize(W >> 1, H >> 1); aoU.res.value.set(W, H); lens.uniforms.res.value.set(W, H); G.res.value.set(W, H); cam.aspect = w / h; grade.uniforms.asp.value = w / h; for (const f of sizers) f(W, H); }
addEventListener('resize', size);

export const keyL = new THREE.DirectionalLight(0xffffff, 5); keyL.castShadow = true; keyL.shadow.mapSize.set(4096, 4096); keyL.shadow.bias = -.0004; keyL.shadow.radius = 3; scene.add(keyL, keyL.target);
export const shadowBox = { x: 0, z: 0, r: 250, every: 2 }; let sTick = 0, sR = 0;
function shadows() { const r = shadowBox.r, c = keyL.shadow.camera; if (sR !== r) { c.left = -r; c.right = r; c.top = r * .85; c.bottom = -r * .85; c.near = 5; c.far = 1100; c.updateProjectionMatrix(); keyL.shadow.normalBias = r > 150 ? .22 : .1; sR = r; sTick = 0; }
  const t = 2 * r / 4096, sx = Math.round(shadowBox.x / t / 8) * t * 8, sz = Math.round(shadowBox.z / t / 8) * t * 8; if (sTick-- <= 0) { keyL.target.position.set(sx, 0, sz); keyL.position.copy(G.key.value).multiplyScalar(480).add(keyL.target.position); keyL.target.updateMatrixWorld(); keyL.updateMatrixWorld(); R.shadowMap.needsUpdate = true; sTick = shadowBox.every; } }

export const day = { mode: 'live', now: () => day.mode === 'live' ? Date.now() : day.at }; export let lit = null;
// crossing the water: another clock, another sun, other weather
export function visit(k) { if (!live.go(k)) return false; if (day.mode !== 'live') day.at = when(day.mode); moment(); live.step(); return true; }
const C3 = a => new THREE.Color(a[0], a[1], a[2]), cur = { ex: 1, cover: .5, wet: 0, amp: .4, rain: 0, snow: 0, sea: 0, keyC: new THREE.Color(), keyI: 4, fill: 1, key: V(0, 1, 0), night: 0, wx: 0, wz: -5, A: new THREE.Color(), B: new THREE.Color(), M: new THREE.Color(), T: new THREE.Color(), D: new THREE.Color() }; export const now = cur, fest = { on: false }; let first = true, stamp = 0, envT = 9, settle = 0;
export function moment() { lit = light(day.now(), live); settle = 3.5; }
export function setDay(m) { day.mode = m; if (m !== 'live') day.at = when(m); moment(); }
export function update(dt, T) {
  if (!lit || T - stamp > 20 || first) { lit = light(day.now(), live); stamp = T; settle = Math.max(settle, 1); } const L = live, k = first ? 1 : 1 - Math.exp(-dt * 1.9), l = (a, b) => a + (b - a) * k;
  cur.ex = l(cur.ex, lit.exposure); const wintry = fest.on && !L.abroad; cur.cover = l(cur.cover, wintry ? Math.max(L.cloud, .62) : L.cloud); cur.wet = l(cur.wet, !wintry && L.rain > 0 && !(L.snow > 0) ? clamp(.4 + L.rain * .25, 0, 1) : 0); cur.rain = l(cur.rain, wintry ? 0 : L.rain); cur.snow = l(cur.snow, fest.on ? Math.max(L.snow, 1.2) : L.snow); { const w = fest.on ? 1 : L.white ? .85 : 0; G.snowed.value = first ? w : G.snowed.value + (w - G.snowed.value) * (1 - Math.exp(-dt * .9)); } cur.amp = l(cur.amp, clamp(.22 + L.wave * .42, .2, 1.7)); cur.sea = l(cur.sea, clamp(L.tide * .55, -1.2, 1.2)); cur.night = l(cur.night, lit.night); cur.keyI = l(cur.keyI, lit.keyI); cur.fill = l(cur.fill, lit.fill); cur.keyC.lerp(C3(lit.keyColor), k); cur.key.lerp(V(...lit.key), k).normalize(); cur.A.lerp(C3(lit.bg[0]), k); cur.M.lerp(C3(lit.bg[1]), k); cur.B.lerp(C3(lit.bg[2]), k); cur.T.lerp(C3(lit.wT), k); cur.D.lerp(C3(lit.wD), k);
  const [wx, wz] = L.windV, ms = L.wind / 3.6; cur.wx = l(cur.wx, wx * ms); cur.wz = l(cur.wz, wz * ms);
  G.time.value = T; G.night.value = cur.night; G.wet.value = cur.wet; G.sea.value = cur.sea; G.amp.value = cur.amp; G.key.value.copy(cur.key); G.wind.value.set(cur.wx, 0, cur.wz); G.glow.value.copy(cur.keyC).multiplyScalar(Math.min(1.35, cur.keyI / 6)); G.bgA.value.copy(cur.A); G.bgM.value.copy(cur.M); G.bgB.value.copy(cur.B); G.wTop.value.copy(cur.T); G.wDeep.value.copy(cur.D); G.lit.value = cur.night > .4 ? (lit.hour >= 16 && lit.hour < 23 ? .7 : lit.hour === 23 ? .5 : lit.hour < 2 ? .34 : lit.hour < 6 ? .18 : .55) : .5;
  keyL.color.copy(cur.keyC); keyL.intensity = cur.keyI; scene.environmentIntensity = cur.fill; settle -= dt; envT += dt; if ((settle > 0 && envT > .4) || envT > 15 || first) { envT = 0; scene.environment = sky.environment(); } first = false;
}
// the weather came in after the first look was set: start again from it
export const anew = () => { first = true; };
// ready every material before the first picture, off to the side where the browser can
// first only what is in view; all: the rest, once there is time for it
export const warm = all => { R.setRenderTarget(RTS); const p = R.compileAsync({ traverse: f => all ? scene.traverse(f) : scene.traverseVisible(f), traverseVisible: () => { } }, cam, scene).catch(() => { }); R.setRenderTarget(null); return p; };
let stageOn = scene; export const stage = s => { stageOn = s ?? scene; sTick = 0; };
export function draw(dt, T) {
  const home = stageOn !== scene; if (home) { stageOn.environment = scene.environment; stageOn.environmentIntensity = .12; R.shadowMap.needsUpdate = true; } else shadows(); R.setRenderTarget(RTS); R.render(stageOn, cam); aoU.ip.value.copy(cam.projectionMatrixInverse); aoU.pr.value.copy(cam.projectionMatrix); aoU.rad.value = focus.rad; R.setRenderTarget(RTA); aoQ.render(R); R.setRenderTarget(null);
  const U = lens.uniforms; U.nf.value.set(cam.near, cam.far); grade.uniforms.t.value = T % 10; grade.uniforms.rush.value = home ? 0 : rush.k; grade.uniforms.way.value.set(rush.x, rush.y); grade.uniforms.ex.value = home ? 1.05 : cur.ex; bloom.strength = mix(.12, .34, cur.night); bloom.threshold = mix(1.25, .7, cur.night); comp.render(dt);
}
