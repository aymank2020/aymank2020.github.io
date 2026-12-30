// The image pipeline: scene -> depth of field + speed blur (9) -> bloom (4) -> tone mapping -> colour grade (6).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { STEP, GRADE, BLOOM } from './config.js';
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';

class FilmPass extends Pass {
  constructor(scene, camera) { super(); this.scene = scene; this.camera = camera; this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, uNF: { value: new THREE.Vector2() }, uVan: { value: new THREE.Vector2(0.5, 0.6) }, uRider: { value: new THREE.Vector4(0.5, 0.35, 0.12, 0.2) }, uBlur: { value: 0 }, uDof: { value: STEP >= 9 ? 1 : 0 }, uAsp: { value: 1 }, uT: { value: 0 } }, vertexShader: VS,
      fragmentShader: /* glsl */`varying vec2 vUv; uniform sampler2D tC; uniform highp sampler2D tD; uniform vec2 uNF,uVan; uniform vec4 uRider; uniform float uBlur,uDof,uAsp,uT;
      float dist(vec2 u){ float z=texture2D(tD,u).x*2.-1.; return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)); }
      float rider(vec2 u,float d){ vec2 q=(u-uRider.xy)/uRider.zw; return smoothstep(1.35,.9,length(q))*step(d,6.6); }
      void main(){ vec4 c=texture2D(tC,vUv); if(any(isnan(c.rgb))) c.rgb=vec3(0.); if(uBlur+uDof<.001){ gl_FragColor=c; return; }
        float d=dist(vUv), me=rider(vUv,d), coc=uDof*smoothstep(24.,95.,d)*.0042; vec2 dir=(vUv-uVan); float len=length(dir*vec2(uAsp,1.)); vec2 mv=dir*uBlur*smoothstep(.10,.75,len)*(1.-me);
        if(coc+length(mv)<.0004){ gl_FragColor=c; return; } float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+uT,vec2(.06711056,.00583715)))); vec3 s=c.rgb*.5; float w=.5;
        for(int i=0;i<12;i++){ float k=(float(i)+j)/12., an=float(i)*2.39996+j*6.283; vec2 o=vec2(cos(an)/uAsp,sin(an))*sqrt(k)*coc-mv*(k-.35); vec2 u=clamp(vUv+o,vec2(.001),vec2(.999)); float dd=dist(u); float g=1.-rider(u,dd); g*=mix(1.,smoothstep(12.,26.,dd),step(.0004,coc)); vec3 q=min(texture2D(tC,u).rgb,vec3(6.)); if(any(isnan(q))) q=vec3(0.); g*=1.+dot(q,vec3(.25))*uDof; s+=q*g; w+=g; }
        gl_FragColor=vec4(mix(s/w,c.rgb,me),1.); }` }); this.quad = new FullScreenQuad(this.mat); }
  setSize(w, h) { this.rt.setSize(w, h); this.mat.uniforms.uAsp.value = w / h; }
  render(renderer, write) { renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(this.scene, this.camera); this.mat.uniforms.uNF.value.set(this.camera.near, this.camera.far); renderer.setRenderTarget(write); this.quad.render(renderer); }
}
const gradeShader = { uniforms: { tDiffuse: { value: null }, uOn: { value: 1 }, uT: { value: 0 }, uAsp: { value: 1 } }, vertexShader: VS, fragmentShader: /* glsl */`
  varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uOn,uT,uAsp; const vec3 SH=vec3(${GRADE.shadows.map((v) => v.toFixed(4))}), HI=vec3(${GRADE.highlights.map((v) => v.toFixed(4))});
  float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; if(uOn>.5){ vec2 d=vUv-.5; float r=dot(d,d); vec2 a=d*r*${(GRADE.aberration * 6).toFixed(5)}; c.r=texture2D(tDiffuse,vUv+a).r; c.b=texture2D(tDiffuse,vUv-a).b; float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,${GRADE.saturation.toFixed(3)}); c+=SH*(1.-smoothstep(0.,.5,l))+HI*smoothstep(.35,.95,l); c=clamp(c,0.,1.); vec3 s=c*c*(3.-2.*c); c=mix(c,s,${GRADE.contrast.toFixed(3)}); c=max(c,vec3(.008,.012,.016)); c*=1.-${GRADE.vignette.toFixed(3)}*smoothstep(.12,.62,dot(d*vec2(mix(1.,uAsp,.3),1.),d*vec2(mix(1.,uAsp,.3),1.))*1.6); c+=(h(gl_FragCoord.xy+floor(uT*24.)*17.)-.5)*${GRADE.grain.toFixed(4)}*(1.-l*.6); } gl_FragColor=vec4(c,1.); }` };

export function pipeline(renderer, scene, camera) {
  renderer.toneMapping = STEP === 1 ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = STEP === 1 ? 1 : 1.12;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType })), film = new FilmPass(scene, camera); composer.addPass(film);
  let bloom = null, grade = null; const q = { bloom: 1 };
  if (STEP >= 4) { bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), BLOOM.strength, BLOOM.radius, BLOOM.threshold); const set = bloom.setSize.bind(bloom); bloom.setSize = (w, h) => set(Math.round(w * q.bloom), Math.round(h * q.bloom)); composer.addPass(bloom); }
  composer.addPass(new OutputPass()); if (STEP >= 6) { grade = new ShaderPass(gradeShader); composer.addPass(grade); }
  return { composer, film, bloom, grade, q };
}
