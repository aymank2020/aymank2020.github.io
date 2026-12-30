// Step 8 (rain, wheel spray) and the headlight beams of step 5. All movement happens in the vertex shaders.
import * as THREE from 'three';
import { U, LAMP_GAP, mulberry } from './config.js';
import { COMMON, f } from './shared.js';
const LIT = `float lampAt(vec3 w){ float a=0.; for(int i=0;i<2;i++){ float s=i==0?-1.:1., off=(i==0?0.:${f(LAMP_GAP / 2)})+uScroll; float lz=floor((w.z-off)/${f(LAMP_GAP)}+.5)*${f(LAMP_GAP)}+off; vec3 d=vec3(s*5.2,7.3,lz)-w; float q=dot(d,d); a+=smoothstep(.3,.95,d.y/sqrt(q))*14./(q+4.); } return a; }`;
export function rain(scene, n = 5000) {
  const r = mulberry(5), a = new Float32Array(n * 2 * 4), g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { const v = [r(), r(), r()]; for (let e = 0; e < 2; e++) a.set([...v, e], (i * 2 + e) * 4); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('aR', new THREE.BufferAttribute(a, 4));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: COMMON + LIT + /* glsl */`attribute vec4 aR; varying float vA; varying vec3 vC; uniform float uTravel; void main(){ vec3 B=vec3(26.,13.,34.); float v=9.5+3.*aR.x; vec3 p=vec3(aR.x*B.x+uTime*.9,aR.y*B.y-uTime*v,aR.z*B.z+uTravel); vec3 c=vec3(cameraPosition.x,6.5,cameraPosition.z-13.); p=mod(p-c+B*.5,B)-B*.5+c; vec3 vel=vec3(.9,-v,uSpeed*.75); p-=vel*aR.w*.026; float l=lampAt(p); float d=length(p-cameraPosition); vA=(.085+l*1.05)*smoothstep(.6,3.,d)*smoothstep(28.,12.,d)*(aR.w>.5?.25:1.); vC=mix(vec3(.55,.68,.85),vec3(1.,.72,.42),clamp(l*2.,0.,1.)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: 'varying float vA; varying vec3 vC; void main(){ gl_FragColor=vec4(vC*vA,1.); }' })); m.frustumCulled = false; m.renderOrder = 8; scene.add(m); m.userData.full = n; return m;
}
export function spray(scene, vehicles, per = 150) {
  const n = vehicles.length * per, r = mulberry(9), a = new Float32Array(n * 4), k = new Float32Array(n), g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { a.set([r(), r(), r(), r()], i * 4); k[i] = Math.floor(i / per); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aR', new THREE.BufferAttribute(a, 4)); g.setAttribute('aV', new THREE.BufferAttribute(k, 1));
  const uV = { value: vehicles.map(() => new THREE.Vector4()) }, uPx = { value: 700 };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { ...U, uV, uPx }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: COMMON + LIT + /* glsl */`uniform vec4 uV[${vehicles.length}]; uniform float uPx; attribute vec4 aR; attribute float aV; varying float vA; varying vec3 vC; void main(){ vec4 v=uV[int(aV+.5)]; float life=.35+.4*aR.w, t=fract(uTime/life+aR.x)*life; float k=clamp(v.w/45.,0.,1.2); vec3 vel=vec3((aR.y-.5)*2.4,1.2+2.6*aR.z*k,2.+5.*k*aR.w); vec3 p=v.xyz+vec3((aR.y-.5)*.16,.05,.05)+vel*t+vec3(0.,-4.6*t*t,0.); p.y=max(p.y,.02); float q=t/life; vec4 mv=viewMatrix*vec4(p,1.); float l=lampAt(p); vA=k*(1.-q)*smoothstep(0.,.15,q)*(.018+.05*l)*smoothstep(1.2,2.6,-mv.z); vC=mix(vec3(.7,.8,.95),vec3(1.,.74,.45),clamp(l*2.,0.,1.)); gl_Position=projectionMatrix*mv; gl_PointSize=min((.10+.42*q)*uPx/-mv.z,uPx*.16); }`,
    fragmentShader: 'varying float vA; varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vC*vA*pow(max(0.,1.-d),1.5),1.); }' })); m.frustumCulled = false; m.renderOrder = 7; scene.add(m);
  return { mesh: m, uPx, update(speed) { vehicles.forEach((o, i) => uV.value[i].set(o.position.x, 0, o.position.z + 0.05, i === vehicles.length - 1 ? speed : 20)); } };
}
export function beams(scene, n) {                                // soft cone in front of every headlight
  const g = new THREE.CylinderGeometry(0.06, 1.5, 11, 22, 8, true); g.rotateX(Math.PI / 2); g.translate(0, 0.72, -5.5 - 1.75);
  const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vW,vN; varying float vT; void main(){ vec4 w=instanceMatrix*vec4(position,1.); vT=(-position.z-1.75)/11.; vW=w.xyz; vN=mat3(instanceMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: COMMON + 'varying vec3 vW,vN; varying float vT; void main(){ vec3 v=normalize(cameraPosition-vW); vec3 n=normalize(vN); float e=pow(abs(n.x*v.x+n.y*v.y)/max(.05,length(v.xy)),2.2); float k=texture2D(uNoise,vec2(vW.x*.2,(vW.z-uScroll)*.08)).r; float a=pow(1.-clamp(vT,0.,1.),2.2)*smoothstep(0.,.06,vT)*e*smoothstep(.2,.8,k); gl_FragColor=vec4(vec3(1.,.92,.8)*a*.16,1.); }' }), n); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return m;
}
