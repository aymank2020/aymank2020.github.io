// Steps 2 and 3: the wet road, its mirror camera, the pavement and the sky.
import * as THREE from 'three';
import { STEP, WET, ROAD, L, U } from './config.js';
import { patch, COMMON, f } from './shared.js';

export class Mirror {                                          // planar reflection of everything above y = 0
  constructor() { this.cam = new THREE.PerspectiveCamera(); this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.uniforms = { uMirror: { value: this.rt.texture }, uMirrorM: { value: new THREE.Matrix4() }, uMirrorPx: { value: 1 } }; this.p = new THREE.Vector3(); this.t = new THREE.Vector3(); this.u = new THREE.Vector3(); this.r = new THREE.Matrix4(); this.scale = 0.5; }
  setSize(w, h) { this.rt.setSize(Math.max(8, Math.round(w * this.scale)), Math.max(8, Math.round(h * this.scale))); }
  render(renderer, scene, camera, hide) {
    const { p, t, u, r, cam } = this; r.extractRotation(camera.matrixWorld); p.setFromMatrixPosition(camera.matrixWorld); t.set(0, 0, -1).applyMatrix4(r).add(p); u.set(0, 1, 0).applyMatrix4(r);
    p.y *= -1; t.y *= -1; u.y *= -1; u.negate(); cam.up.copy(u).negate().multiplyScalar(-1); cam.position.copy(p); cam.lookAt(t); cam.near = camera.near; cam.far = camera.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix); cam.projectionMatrixInverse.copy(camera.projectionMatrixInverse); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    this.uniforms.uMirrorM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    hide(true); renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); hide(false); }
}

export function buildGround(scene, tex, mirror) {
  const flat = STEP === 1, tx = (n) => ({ uC1: { value: tex[n].map }, uN1: { value: tex[n].normalMap }, uO1: { value: tex[n].orm } });
  const head = 'uniform sampler2D uC1,uN1,uO1,uMirror; uniform mat4 uMirrorM; uniform float uMirrorPx; float gPud,gDamp; vec3 gN;\n';
  const noise = /* glsl */`vec2 rp=vec2(vW.x,vW.z-uScroll); vec4 na=texture2D(uNoise,rp/vec2(17.,40.)); vec4 nb=texture2D(uNoise,rp/12.+.37); vec4 nc=texture2D(uNoise,rp/96.);`;
  const roadMat = patch(new THREE.MeshStandardMaterial(flat ? { color: '#465268', roughness: 1 } : { color: '#fff', roughness: 1 }), flat ? { key: 'flatroad' } : {
    key: 'road', uniforms: { ...tx('asphalt'), ...mirror.uniforms }, fragHead: head + /* glsl */`
      vec2 rings(vec2 p){ vec2 s=vec2(0.); for(int k=0;k<2;k++){ vec2 g=p*(k==0?2.6:3.7)+float(k)*5.3, i=floor(g), q=fract(g)-.5; float h=hash1(i.x*7.13+i.y*31.7+float(k)*3.), t=fract(uTime*1.35+h); vec2 o=(vec2(hash1(h*91.),hash1(h*37.))-.5)*.45; float r=length(q-o), w=r-t*.42; s+=normalize(q-o+1e-4)*sin(w*62.)*exp(-w*w*620.)*(1.-t)*step(.35,hash1(h*17.+floor(uTime*1.35+h))); } return s; }`,
    replace: [['#include <color_fragment>', /* glsl */`
      ${noise}
      vec3 a=texture2D(uC1,rp/3.).rgb, a2=texture2D(uC1,rp/8.+.3).rgb; vec4 o1=texture2D(uO1,rp/3.); vec3 alb=mix(a,a2,.35)*(.72+.75*na.r);
      float patchy=step(.60,na.b*.4+nc.g*.65)*step(abs(vW.x-3.2),1.9); alb*=mix(1.,.72,patchy);                                       // repaired squares
      float track=exp(-pow(abs(abs(vW.x-floor(vW.x/4.+.5)*4.)-.85)*2.2,2.)); alb*=1.-.16*track;                                       // darker tyre lanes
      float oil=smoothstep(.62,.75,nb.g)*exp(-pow((vW.x-floor(vW.x/4.+.5)*4.)*1.6,2.)); alb*=1.-.35*oil;
      float wear=smoothstep(.30,.52,nb.b*.55+na.b*.35+o1.r*.18); float lane=step(abs(abs(vW.x)-2.),.075)*step(mod(rp.y,8.),3.); float edge=step(abs(abs(vW.x)-5.52),.05)+step(abs(abs(vW.x)-5.74),.05);
      float zc=mod(rp.y,160.); float zebra=step(abs(zc-74.),1.7)*step(fract(vW.x/1.0),.52); float stopl=step(abs(zc-78.),.2);
      alb=mix(alb,vec3(.62,.61,.57)*(.7+.4*nb.r),(lane+zebra*.8+stopl*.8)*wear*.86); alb=mix(alb,vec3(.55,.36,.08),clamp(edge,0.,1.)*wear*.8);
      vec2 mh=vec2(vW.x-.9,mod(rp.y,60.)-31.); float ml=length(mh); alb=mix(alb,vec3(.05)*(1.+.8*step(.5,fract(mh.x*9.))*step(.5,fract(mh.y*9.))),smoothstep(.36,.35,ml)); alb*=1.-.6*(smoothstep(.41,.39,ml)-smoothstep(.36,.34,ml));
      float gut=smoothstep(4.6,5.9,abs(vW.x)); gPud=${WET ? 'smoothstep(.50,.565,na.r*.62+nb.r*.30+gut*.10+track*.035-o1.r*.02+.045)' : '0.'}; gDamp=${WET ? '1.' : '.0'};
      alb*=mix(.62,.33,gDamp); alb=mix(alb,alb*.55,gPud); diffuseColor.rgb=alb; float mhK=smoothstep(.36,.35,ml);`],
    ['#include <roughnessmap_fragment>', 'float roughnessFactor=mix(o1.g,mix(.62,.40,na.g),gDamp); roughnessFactor=mix(roughnessFactor,.24,gPud); roughnessFactor=mix(roughnessFactor,.3,mhK);'],
    ['#include <normal_fragment_maps>', /* glsl */`
      { vec3 nm=texture2D(uN1,rp/3.).xyz*2.-1.; float dist=length(vW-cameraPosition); vec2 s=nm.xy*mix(1.15,.55,gDamp)*(1.-gPud*.96);
        vec2 rip=(texture2D(uNoise,rp*.55+vec2(uTime*.05,uTime*.11)).rg-.5)*.10; ${STEP >= 8 ? 'if(dist<26.) rip+=rings(rp)*.20*smoothstep(26.,8.,dist);' : ''} s+=rip*(gPud*.8+.12)*gDamp; gN=normalize(vec3(s.x,1.,-s.y)); normal=normalize((viewMatrix*vec4(gN,0.)).xyz); }`]],
    end: WET ? /* glsl */`{ vec3 v=cameraPosition-vW; float dist=length(v); v/=dist; float fr=pow(1.-clamp(dot(v,normalize(mix(vec3(0.,1.,0.),gN,.35))),0.,1.),4.); vec4 q=uMirrorM*vec4(vW,1.); vec2 uv=q.xy/q.w; float rgh=mix(.62+.3*o1.r*na.g,.03,gPud);
        uv+=vec2(gN.x,gN.z*1.6)*mix(.10,.075,gPud)*clamp(9./dist,.25,1.4); float spread=mix(.003,.13,rgh)*clamp(10./dist,.35,1.); float lod=rgh*4.4+gPud*.3; vec3 s=vec3(0.); float w=0.;
        for(int i=-3;i<=3;i++){ float k=float(i); float g=exp(-k*k*.16); vec2 o=vec2(sin(k*2.3+vW.x*9.)*spread*.12,k*spread*.42); s+=min(textureLod(uMirror,clamp(uv+o,vec2(.002),vec2(.998)),lod).rgb,vec3(3.))*g; w+=g; } s/=w;
        float amt=mix(mix(.26,.80,fr),mix(.42,.98,fr),gPud); outgoingLight=outgoingLight*(1.-amt*.55)+s*amt; }
        { vec3 h=vW-uPlayer; float az=-h.z; float beam=exp(-pow(h.x/(.7+az*.16),2.))*smoothstep(1.,5.,az)*exp(-az*.055); outgoingLight+=diffuseColor.rgb*vec3(1.,.93,.82)*beam*3.4*uHead; float tail=exp(-pow(h.x*1.5,2.)-pow((h.z-1.5)*.9,2.)); outgoingLight+=vec3(.9,.03,.015)*tail*.035*uHead*(1.+gPud); }` : ''
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(ROAD * 2, 520, 1, 1), roadMat); road.rotation.x = -Math.PI / 2; road.position.z = -230; road.name = 'road'; road.frustumCulled = false; scene.add(road);
  const walkMat = patch(new THREE.MeshStandardMaterial(flat ? { color: '#77839a', roughness: 1 } : { roughness: 1 }), flat ? { key: 'flatwalk' } : { key: 'walk', uniforms: tx('paving'), fragHead: 'uniform sampler2D uC1,uN1,uO1; float gPud; vec4 wo;\n', replace: [
    ['#include <color_fragment>', `${noise} wo=texture2D(uO1,rp/4.); diffuseColor.rgb=texture2D(uC1,rp/4.).rgb*(.6+.8*na.r); gPud=${WET ? 'smoothstep(.52,.60,nb.r*.7+na.g*.35)' : '0.'}; diffuseColor.rgb*=${WET ? 'mix(.62,.38,gPud)' : '1.'}; diffuseColor.rgb*=1.-.45*smoothstep(1.4,0.,ROADW-abs(vW.x));`.replace('ROADW', f(ROAD + 5.4))],
    ['#include <roughnessmap_fragment>', `float roughnessFactor=${WET ? 'mix(.45,.08,gPud)' : 'wo.g'};`],
    ['#include <normal_fragment_maps>', '{ vec3 nm=texture2D(uN1,rp/4.).xyz*2.-1.; vec2 s=nm.xy*(1.-gPud*.85); normal=normalize((viewMatrix*vec4(normalize(vec3(s.x,1.,-s.y)),0.)).xyz); }']] });
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 520), walkMat); w.rotation.x = -Math.PI / 2; w.position.set(s * (ROAD + 4.1), 0.15, -230); w.name = 'walk'; w.frustumCulled = false; scene.add(w); }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: U, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); }', fragmentShader: COMMON + `varying vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d); float n=texture2D(uNoise,d.xz/(abs(d.y)+.25)*.12+uTime*.001).r; c*=${flat ? '1.' : 'mix(1.,.7+.6*n,smoothstep(.02,.3,d.y))'}; gl_FragColor=vec4(c,1.); }` }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  return { road, sky };
}

export function nightEnvironment(renderer) {                    // small lit room that metal, paint and glass reflect
  const s = new THREE.Scene(), add = (c, k, x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 16, 12), new THREE.MeshBasicMaterial({ color: '#070b10', side: THREE.BackSide })));
  add('#0b0d10', 1, 0, -4, 0, 40, 0.2, 40); for (let i = -2; i <= 2; i++) for (const q of [-1, 1]) add('#ffb066', 9, q * 6, 7, i * 7, 1.6, 0.3, 0.8);
  add('#ff3a24', 3.4, -9, 3, -4, 0.3, 5, 1.6); add('#35d6e6', 3, 9, 3.5, 3, 0.3, 4, 1.6); add('#ffcf8a', 2.2, -9, 0.5, 6, 0.3, 2.4, 3); add('#ffcf8a', 1.8, 9, 0.5, -7, 0.3, 2.4, 3); add('#8fb6ff', 0.7, 0, 13, 0, 14, 0.2, 14);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.03).texture; p.dispose(); return t;
}
