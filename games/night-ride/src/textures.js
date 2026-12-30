// Colour, normal and roughness maps baked once on the graphics card. They replace the Poly Haven photos of step 2.
import * as THREE from 'three';
const KINDS = { asphalt: 0, brick: 1, concrete: 2, plaster: 3, paving: 4, shutter: 5, noise: 6 };
const frag = /* glsl */`
precision highp float; varying vec2 vUv; uniform int uKind, uMode; uniform float uPx;
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float vn(vec2 p, float per){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); 
  #define H(o) h1(mod(i+o,per)+.5)
  return mix(mix(H(vec2(0,0)),H(vec2(1,0)),f.x),mix(H(vec2(0,1)),H(vec2(1,1)),f.x),f.y); }
float fbm(vec2 u, float per){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*vn(u*per+float(i)*7.,per); per*=2.; a*=.5; } return s; }
vec3 vor(vec2 u, float per){ vec2 p=u*per,i=floor(p),f=fract(p); float a=9.,b=9.,id=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),c=mod(i+g,per); vec2 o=h2(c+3.7); float d=length(g+o-f); if(d<a){b=a;a=d;id=h1(c+9.1);}else if(d<b)b=d; } return vec3(a,b-a,id); }
float line(float x,float w,float s){ return 1.-smoothstep(w,w+s,abs(x)); }
// h = height, c = colour, r = roughness, m = metalness
void brickAt(vec2 u, out float h, out vec3 c, out float r){ vec2 g=u*vec2(8.,24.); float row=floor(g.y); g.x+=mod(row,2.)*.5; vec2 id=mod(vec2(floor(g.x),row),vec2(8.,24.)), f=fract(g); float rough=fbm(u,16.); vec2 e=min(f,1.-f)*vec2(.25,.0833); float edge=min(e.x,e.y)+(rough-.5)*.006; float b=smoothstep(.0045,.009,edge); float k=h1(id+2.3), chip=smoothstep(.72,.8,vn(u*64.,64.)+k*.12);
  h=b*(.7+.18*k)+rough*.28-chip*b*.22; vec3 a=mix(vec3(.235,.085,.055),vec3(.40,.175,.11),k); a=mix(a,vec3(.12,.07,.06),step(.86,h1(id+7.))*.7); a*=.72+.55*rough; c=mix(vec3(.27,.25,.225)*(.7+.5*rough),a,b); c=mix(c,vec3(.36,.24,.18),chip*b*.5); r=mix(.95,.82,b); }
void surf(vec2 u, out float h, out vec3 c, out float r, out float m){
  m=0.; h=0.; c=vec3(.5); r=.9;
  if(uKind==0){ vec3 a=vor(u,110.), b=vor(u+.37,54.); float n=fbm(u,4.), n2=fbm(u+.21,24.); vec2 w=u+(vec2(fbm(u,6.),fbm(u+.5,6.))-.5)*.16; vec3 k=vor(w,3.); float crack=(1.-smoothstep(.0,.028,k.y))*smoothstep(.46,.58,n); float stone=smoothstep(.62,.2,a.x);
    h=.42+stone*.34*(.5+a.z)+smoothstep(.5,.2,b.x)*.12+n2*.22-crack*.9; float g=.105+.07*a.z*stone+.05*n2; c=vec3(g)*mix(vec3(1.02,1.,.97),vec3(.93,.98,1.06),n)*(0.75+.55*n); c=mix(c,vec3(.24,.235,.225),step(.93,a.z)*stone*.55); c*=1.-crack*.8; r=.78+.2*n2-stone*.12; }
  else if(uKind==1){ brickAt(u,h,c,r); }
  else if(uKind==2){ float n=fbm(u,5.), n2=fbm(u+.3,40.); vec2 p=vec2(u.x*2.,u.y*2.); float seam=max(line(fract(p.x+.5)-.5,.004,.006),line(fract(p.y+.5)-.5,.004,.006)); vec2 q=abs(fract(p*2.)-.5); float hole=1.-smoothstep(.018,.026,length(fract(p*2.)-.5)); float pit=smoothstep(.74,.82,vn(u*70.,70.)); vec3 k=vor(u+(vec2(n,n2)-.5)*.1,3.); float crack=(1.-smoothstep(0.,.012,k.y))*smoothstep(.55,.62,n);
    h=.6+n*.25+n2*.12-seam*.45-hole*.5-pit*.14-crack*.6; c=mix(vec3(.23,.225,.215),vec3(.40,.385,.36),n*.75+n2*.3); c*=1.-.5*seam-.55*hole-.2*pit-.5*crack; c=mix(c,c*vec3(.75,.66,.52),smoothstep(.55,.7,fbm(vec2(u.x,u.y*.25)+.7,8.))*.45); r=.88+.08*n2; }
  else if(uKind==3){ float n=fbm(u,3.), n2=fbm(u+.4,20.); float peel=smoothstep(.545,.575,n*.75+n2*.3); float bh,br; vec3 bc; brickAt(u,bh,bc,br); vec3 k=vor(u+(vec2(n,n2)-.5)*.12,4.); float crack=(1.-smoothstep(0.,.014,k.y))*smoothstep(.42,.5,n);
    vec3 p=mix(vec3(.46,.42,.34),vec3(.60,.56,.47),n2); p*=.72+.5*fbm(u+.13,9.); p*=1.-crack*.6; h=mix(.95+n2*.1-crack*.35,bh*.55,peel); c=mix(p,bc*1.05,peel); c*=1.-.4*line(n*.75+n2*.3-.56,.004,.012); r=.92; }
  else if(uKind==4){ vec2 g=u*vec2(8.,8.); vec2 id=mod(floor(g),8.),f=fract(g); float n=fbm(u,12.); float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)); float b=smoothstep(.012,.035,e); float k=h1(id+4.); h=b*(.7+.12*k)+n*.2; c=mix(vec3(.055),mix(vec3(.17,.165,.16),vec3(.27,.26,.245),k)*(.65+.65*n),b); float gum=smoothstep(.09,.07,length(fract(u*9.+h2(floor(mod(u*9.,9.)))*.7)-.5)); c*=1.-.3*gum; r=.8; }
  else if(uKind==5){ float n=fbm(u,6.), n2=fbm(u+.2,30.); float s=abs(fract(u.y*16.)-.5)*2.; h=smoothstep(0.,.55,s)*.8+n2*.05; c=vec3(.36,.38,.39)*(.7+.5*n); float rust=smoothstep(.56,.68,fbm(vec2(u.x*1.,u.y*.3)+.1,10.)+n2*.12-.05); c=mix(c,mix(vec3(.17,.07,.03),vec3(.30,.13,.05),n2),rust*.85); c*=.45+.55*smoothstep(0.,.3,s); r=mix(.45,.9,rust); m=mix(.75,.1,rust); }
}
void main(){
  if(uKind==6){ gl_FragColor=vec4(fbm(vUv,4.),fbm(vUv+.31,8.),fbm(vUv+.67,16.),vn(vUv*64.,64.)); return; }
  float h,r,m; vec3 c; surf(vUv,h,c,r,m);
  if(uMode==0) gl_FragColor=vec4(c,1.);
  else if(uMode==1){ float hx,hy,r2,m2; vec3 c2; surf(vUv+vec2(uPx,0.),hx,c2,r2,m2); surf(vUv+vec2(0.,uPx),hy,c2,r2,m2); float k=uKind==5?5.:uKind==0?3.2:4.; gl_FragColor=vec4(normalize(vec3((h-hx)*k,(h-hy)*k,1.))*.5+.5,1.); }
  else gl_FragColor=vec4(clamp(.35+h*.8,0.,1.),r,m,1.);
}`;
export function bakeTextures(renderer) {
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), out = {}, aniso = renderer.capabilities.getMaxAnisotropy();
  const mat = new THREE.ShaderMaterial({ uniforms: { uKind: { value: 0 }, uMode: { value: 0 }, uPx: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: frag });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; scene.add(quad);
  const bake = (kind, mode, size) => {
    const t = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: aniso, colorSpace: mode === 0 && kind !== 6 ? THREE.SRGBColorSpace : THREE.NoColorSpace });
    mat.uniforms.uKind.value = kind; mat.uniforms.uMode.value = mode; mat.uniforms.uPx.value = 1 / size; renderer.setRenderTarget(t); renderer.render(scene, cam); return t.texture; };
  const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  for (const [name, kind] of Object.entries(KINDS)) { const s = name === 'asphalt' ? 1024 : name === 'noise' ? 256 : 512; out[name] = name === 'noise' ? bake(kind, 0, s) : { map: bake(kind, 0, s), normalMap: bake(kind, 1, s), orm: bake(kind, 2, s) }; }
  renderer.setRenderTarget(null); renderer.toneMapping = tm; mat.dispose(); quad.geometry.dispose(); return out;
}
