// The studio the miniature sits in: backdrop, soft light, and the block of water you can see into.
import * as THREE from 'three';
import { CX, CZ, RAD } from './layout.js';
export const BASE = -86;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = () => new THREE.Color();
export const G = {
  key: { value: V3(0, 1, 0) }, glow: { value: C() }, night: { value: 0 }, wet: { value: 0 }, time: { value: 0 }, wind: { value: V3(1, 0, .3) }, lampT: { value: null }, landT: { value: null }, box: { value: new THREE.Vector4() }, sea: { value: 0 }, lit: { value: .6 },
  bgA: { value: C() }, bgB: { value: C() }, wTop: { value: C() }, wDeep: { value: C() }, amp: { value: .5 }, res: { value: new THREE.Vector2(1, 1) },
};
const WAVE = 'uniform float sea,amp; float wave(vec2 p){ return amp*(sin(p.x*.11+time*.9)*.45+sin(p.y*.15-time*1.1+p.x*.05)*.35+sin((p.x-p.y)*.23+time*1.5)*.2); }';
export const COMMON = /* glsl */`
uniform vec3 key,glow,bgA,bgB,wTop,wDeep; uniform float night,wet; uniform sampler2D lampT,landT; uniform vec4 box; uniform vec2 res;
#define CC vec2(${CX.toFixed(1)},${CZ.toFixed(1)})
#define RAD ${RAD.toFixed(1)}
vec2 drum(vec3 ro,vec3 rd,float top){ vec2 p=ro.xz-CC; float a=max(1e-7,dot(rd.xz,rd.xz)),b=dot(p,rd.xz),h=b*b-a*(dot(p,p)-RAD*RAD); if(h<0.) return vec2(1e9,-1e9); h=sqrt(h); float y0=(-86.-ro.y)/rd.y,y1=(top-ro.y)/rd.y; return vec2(max((-b-h)/a,min(y0,y1)),min((-b+h)/a,max(y0,y1))); }
float hh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vnz(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y); }
float caus(vec2 uv){ vec2 p=mod(uv*6.2831853,6.2831853)-250.; vec2 i=p; float c=1.; for(int n=0;n<4;n++){ float t=time*.55*(1.-3.5/float(n+1)); i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x)); c+=1./length(vec2(p.x/(sin(i.x+t)/.005),p.y/(cos(i.y+t)/.005))); } c=1.17-pow(c/4.,1.4); return min(pow(abs(c),8.),2.); }
${WAVE}
vec2 mapUV(vec2 p){ return (p-box.xy)/box.zw; }
vec3 backdrop(){ float v=gl_FragCoord.y/res.y; return mix(bgB,bgA,smoothstep(.05,.95,v)); }
float riv(vec2 p){ float z=p.y,x=23.5+2.4*sin(z*.05+.6),w=mix(5.6,6.6,smoothstep(-70.,-30.,z))-2.6*smoothstep(-104.,-128.,z); return smoothstep(3.2,-.2,abs(p.x-x)-w)*smoothstep(24.,-4.,z)*smoothstep(-137.,-124.,z); }
vec3 sunk(vec3 c, vec3 w){ vec3 ro=cameraPosition,rd=w-ro; float D=length(rd); rd/=D; vec2 hb=drum(ro,rd,sea); float t0=max(0.,hb.x); float L=max(0.,min(D,hb.y)-t0); if(L<=0.) return c;
  float y=min(0.,w.y-sea); c*=exp(-vec3(.026,.006,.0048)*L)*mix(1.,exp(y*.011),.75); vec3 e=ro+rd*t0,x=ro+rd*(t0+L); vec3 p=mix(e,x,.4); float dp=clamp((sea-p.y)/76.,0.,1.); vec3 body=mix(wTop,wDeep,pow(dp,.8)); float mr=max(riv(p.xz),riv(e.xz)); if(mr>.001){ c*=exp(-vec3(.055,.050,.085)*L*mr)*mix(1.,.80,mr); body=mix(body,vec3(dot(wTop,vec3(.36)))*vec3(.40,.385,.20),mr); }
  float sh=0.; for(int i=0;i<5;i++){ vec3 q=mix(e,x,(float(i)+.5)/5.); vec2 k=q.xz+key.xz/max(.35,key.y)*(sea-q.y); sh+=pow(vnz(k*.085+time*.06),4.)*exp((q.y-sea)*.03); } body*=1.+sh*.55*(1.-night*.6)*(1.-mr*.7); return mix(c,body,1.-exp(-L*(.0092+.056*mr+.0085*smoothstep(150.,900.,t0)))); }
vec3 haze(vec3 c, vec3 w){ return (w.y<sea-.02&&length(w.xz-CC)<RAD+.5)||(cameraPosition.y<sea&&length(cameraPosition.xz-CC)<RAD)?sunk(c,w):c; }
vec3 lamps(vec3 w){ vec2 u=mapUV(w.xz); float g=max(textureLod(landT,u,0.).r,-1.); vec3 l=textureLod(lampT,u,0.).rgb; l/=1.+.55*max(0.,l.g-.22)*2.2; return l*night*1.5*exp(-max(0.,w.y-g)/6.); }`;

const share = () => ({ key: G.key, glow: G.glow, night: G.night, wet: G.wet, lampT: G.lampT, landT: G.landT, box: G.box, time: G.time, wind: G.wind, lit: G.lit, sea: G.sea, bgA: G.bgA, bgB: G.bgB, wTop: G.wTop, wDeep: G.wDeep, amp: G.amp, res: G.res });
export class Studio {
  constructor(renderer, scene) {
    this.r = renderer; 
    // seamless backdrop; the block throws a soft shadow and a ripple of light across it
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(6000, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...share(), sunP: { value: V3() }, moonP: { value: V3() }, orbs: { value: new THREE.Vector2() }, sunC: { value: C() } }, vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
      fragmentShader: `varying vec3 vD; uniform float time; uniform vec3 sunP,moonP; uniform vec2 orbs; uniform vec3 sunC; ${COMMON} void main(){ vec3 d=normalize(vD); vec3 c=backdrop(); if(d.y<-.004){ float t=(${BASE.toFixed(1)}-cameraPosition.y)/d.y; vec3 p=cameraPosition+d*t; float s=0.,th=0.; float j=hh(gl_FragCoord.xy); for(int i=0;i<10;i++){ float a=(float(i)+j)*2.4,r=sqrt((float(i)+j)/10.)*.13; vec3 l=normalize(key+vec3(cos(a)*r,sin(a)*r*.5,sin(a)*r)); vec2 h=drum(p+vec3(0,.05,0),l,0.); if(h.y>max(h.x,0.)){ s+=.1; th+=(h.y-max(h.x,0.))*.1; } }
        float ed=max(0.,length(p.xz-CC)-RAD); float f=exp(-length(p.xz)*.0006); float k=min(1.,dot(glow,vec3(.4))+.25); c*=1.-s*.46*k*f; c*=1.-.34*exp(-ed/16.); c+=s*f*wTop*(.30+1.1*caus(p.xz/92.))*dot(glow,vec3(.33))*.9*exp(-ed*.004); } { float a=acos(clamp(dot(d,normalize(sunP-cameraPosition)),-1.,1.)),b=acos(clamp(dot(d,normalize(moonP-cameraPosition)),-1.,1.)); c+=sunC*orbs.x*(exp(-a*30.)*.75+exp(-a*7.)*.24); c+=vec3(.62,.74,1.)*orbs.y*(exp(-b*30.)*.20+exp(-b*7.)*.07); } if(cameraPosition.y<sea&&length(cameraPosition.xz-CC)<RAD) c=sunk(c,cameraPosition+d*2000.); gl_FragColor=vec4(c,1.); }` }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -10; scene.add(this.dome);
    // inside faces of the block, so looking right through it still reads as deep water
    const g = new THREE.CylinderGeometry(RAD, RAD, 1, 160, 1, true); g.translate(CX, .5, CZ); this.back = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: share(), vertexShader: `varying vec3 w; uniform float sea; void main(){ w=position; w.y=mix(${BASE.toFixed(1)},sea-.06,position.y); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`, fragmentShader: `varying vec3 w; uniform float time; ${COMMON} void main(){ if(w.y>sea-.07) discard; gl_FragColor=vec4(sunk(mix(bgA,bgB,.5)*.55,w),1.); }` })); this.back.frustumCulled = false; scene.add(this.back);
    // surface and the wet front faces
    const top = new THREE.RingGeometry(.01, RAD, 260, 100); top.rotateX(-Math.PI / 2); top.translate(CX, 0, CZ);
    this.surf = new THREE.Mesh(top, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: share(), vertexShader: `varying vec3 w; uniform float time; ${WAVE} void main(){ w=position; w.y=sea+wave(w.xz); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `varying vec3 w; uniform float time; uniform vec3 wind; ${COMMON} void main(){ vec2 wind2=wind.xz; vec3 v=normalize(w-cameraPosition); vec2 p=w.xz; float e=.25; vec2 g=vec2(wave(p+vec2(e,0))-wave(p-vec2(e,0)),wave(p+vec2(0,e))-wave(p-vec2(0,e)))/(2.*e); for(int i=0;i<3;i++){ float f=.28*pow(2.1,float(i)); vec2 q=p*f+time*vec2(.35,.22)*float(i+1); g+=vec2(vnz(q+vec2(.2,0))-vnz(q-vec2(.2,0)),vnz(q+vec2(0,.2))-vnz(q-vec2(0,.2)))*(.30+amp*.24)*pow(.72,float(i)); }
        vec3 N=normalize(vec3(-g.x,1.,-g.y)); if(v.y>0.) N=-N; vec3 r=reflect(v,N); float F=.03+.97*pow(1.-max(0.,dot(-v,N)),5.); float sp=max(0.,dot(r,key)); vec3 sky=mix(bgB,bgA,.5+.5*r.y)*1.25; vec2 u=mapUV(p); float dep=sea-textureLod(landT,u,0.).r; float net=caus(p/58.)*(.5+.5*vnz(p*.05+time*.05));
        float ln=vnz(p*.22+time*.12); float foam=smoothstep(.62,.0,dep+.35*sin(time*.9+ln*8.))+smoothstep(.72,.98,sin(dep*2.4+time*1.1+ln*4.))*smoothstep(3.,.3,dep)*.5*step(0.,dep); foam=clamp(foam,0.,1.)*step(-.7,dep); foam=max(foam,smoothstep(.8,1.05,wave(p)/max(amp,.1)+vnz(p*.8+time*.4)*.35)*smoothstep(.5,1.3,amp)*.6);
        vec3 lt=glow*(.35+.65*max(0.,key.y))+(bgA+bgB)*.5; vec3 c=sky*F+glow*(pow(sp,420.)*9.+pow(sp,60.)*.55+pow(sp,14.)*.07); float a=clamp(F*1.1+.10,0.,.8); vec3 teal=mix(wTop*1.5,wTop,smoothstep(0.,9.,dep)); c+=teal*.26; a=max(a,.26); c+=lt*net*.24; a=min(1.,a+net*.12); 
        if(night>.01){ vec2 dr=normalize(v.xz+N.xz*1.4); vec3 l=vec3(0); for(int i=1;i<6;i++) l+=textureLod(lampT,mapUV(p+dr*float(i*i)*.9),1.+float(i)*.4).rgb*(1.-float(i)*.13); c+=l*night*.42*(.5+F*2.); }
        if(v.y<0.&&cameraPosition.y>sea){ float ds=length(w-cameraPosition),far=smoothstep(45.,430.,ds); // from afar the surface has a colour of its own
          float big=vnz(p*.017+time*.012)*.6+vnz(p*.041-time*.02)*.4, st=vnz(vec2(dot(p,normalize(wind2+.001))*.05-time*.10,dot(p,vec2(-wind2.y,wind2.x)/max(.001,length(wind2)))*.34)); vec3 sh=vec3(.16,.60,.60),dp=vec3(.022,.275,.345); float q=smoothstep(.2,34.,dep+(big-.5)*13.);
          vec3 bc=mix(sh,dp,pow(q,.62)); bc=mix(bc,bc*vec3(.80,.92,1.05),smoothstep(.45,.75,big)); bc*=.90+.22*smoothstep(.35,.8,st); float ch=(vnz(p*.55+time*vec2(.5,.3))+vnz(p*1.25-time*vec2(.4,.6)))*.5; bc*=.84+.34*ch; bc*=lt*.62+glow*.12*max(0.,dot(N,key)); float crest=smoothstep(.66,.80,ch+amp*.05)*smoothstep(.45,.75,st)*smoothstep(3.,9.,dep); float op=far*mix(.30,.90,smoothstep(.0,9.,dep)); c=c*(1.-op*.35)+bc*op+lt*crest*far*.55; a=max(1.-(1.-a)*(1.-op),crest*far*.6); }
        { float mr=riv(p); if(mr>.001&&v.y<0.&&cameraPosition.y>sea){ float sw=vnz(vec2(p.x*.5,p.y*.13-time*.22))*.6+vnz(p*.9+time*.15)*.4; vec3 rb=lt*vec3(.074,.076,.040)*(.7+.6*sw); float o=mr*.80; c=c*(1.-o*.62)+rb*o; a=1.-(1.-a)*(1.-o); } }
        c=mix(c,lt*1.05+textureLod(lampT,u,0.).rgb*night,foam*.9); a=max(a,foam*.92); float ed=RAD-length(p-CC); c+=lt*.55*smoothstep(1.1,.2,ed); a=max(a,.75*smoothstep(1.1,.2,ed)); gl_FragColor=vec4(c/max(a,.001)*1.,a); gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(9.)); }` })); this.surf.frustumCulled = false; this.surf.renderOrder = 3; scene.add(this.surf);
    const P = [], U = [], ix = [], NS = 420, RS = RAD + .06; for (let i = 0; i <= NS; i++) { const a = i / NS * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), o = i * 2; for (const y of [0, 1]) { P.push(CX + c * RS, y, CZ + q * RS); U.push(c, q, i / NS); } if (i < NS) ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute('nn', new THREE.Float32BufferAttribute(U, 3)); sg.setIndex(ix);
    this.side = new THREE.Mesh(sg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: share(), vertexShader: `attribute vec3 nn; varying vec3 w,n; uniform float time; ${WAVE} void main(){ w=position; w.y=position.y>.5?sea+wave(w.xz):${BASE.toFixed(1)}; n=nn; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `varying vec3 w,n; uniform float time; ${COMMON} void main(){ vec3 v=normalize(w-cameraPosition),N=vec3(n.x,0.,n.y); float land=textureLod(landT,clamp(mapUV(w.xz),.003,.997),0.).r; if(w.y<land) discard; float F=.03+.55*pow(1.-abs(dot(v,N)),3.)+pow(max(0.,dot(reflect(v,N),key)),40.)*.5; float s=sea+wave(w.xz)-w.y; vec3 lt=glow*.6+(bgA+bgB)*.5; float e=0.; float net=caus(vec2(w.x+w.z,w.y*1.6)/64.)*exp(-s*.06); vec3 c=mix(bgB,bgA,.6)*F+lt*(smoothstep(1.,.15,s)*.55+e*.18+net*.09); float a=clamp(F+smoothstep(1.,.15,s)*.55+e*.2+net*.08,0.,.9); gl_FragColor=vec4(c/max(a,.001),a); }` })); this.side.frustumCulled = false; this.side.renderOrder = 4; scene.add(this.side);
    // a big soft room for reflections and fill light
    this.room = new THREE.Scene(); this.rm = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ...share() }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; uniform vec3 bgA,bgB,key,glow; void main(){ vec3 v=normalize(d); vec3 c=mix(bgB*.62,bgA*1.75,smoothstep(-.5,.9,v.y)); float s=max(0.,dot(v,key)); c+=glow*(smoothstep(.86,.95,s)*1.1+pow(s,3.)*.22); gl_FragColor=vec4(c,1.); }' }); this.room.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), this.rm)); this.pm = new THREE.PMREMGenerator(renderer);
  }
  environment() { const o = this.env; this.env = this.pm.fromScene(this.room, .03, 1, 200); o?.dispose(); return this.env.texture; }
  haze(mat, extra) {
    mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, share());
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHz; uniform float time; uniform vec3 wind;').replace('#include <project_vertex>', '#include <project_vertex>\n vec4 hz=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n hz=instanceMatrix*hz;\n#endif\n vHz=(modelMatrix*hz).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHz; uniform float time,lit;' + COMMON).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,roughnessFactor*.45,wet); diffuseColor.rgb*=1.-.18*wet;')
        .replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*lamps(vHz); if(vHz.y<sea) outgoingLight+=diffuseColor.rgb*(glow*1.1+bgA*.3)*(1.-.8*riv(vHz.xz))*caus((vHz.xz+key.xz/max(.35,key.y)*(sea-vHz.y))/44.)*exp((vHz.y-sea)*.022);\n#include <opaque_fragment>\n gl_FragColor.rgb=haze(gl_FragColor.rgb,vHz);'); extra?.(sh); };
    mat.customProgramCacheKey = () => extra ? extra.toString() : 'plain'; return mat;
  }
}
