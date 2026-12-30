// One patch for MeshStandardMaterial: street that scrolls on the graphics card, textures in real metres, street lamps, shop glow and layered fog.
import { U, L, BEHIND, LAMP_GAP, ROAD } from './config.js';
export const f = (x) => { const s = String(x); return /[.e]/.test(s) ? s : s + '.'; };
export const COMMON = /* glsl */`
uniform float uScroll,uLap,uTime,uSpeed,uDensity,uLamp,uNeon,uWin,uHead,uSign; uniform vec3 uCold,uWarm,uPlayer; uniform sampler2D uNoise;
float hash1(float n){ return fract(sin(mod(n,911.)*12.9898)*43758.5453); }
vec3 skyCol(vec3 d){ float up=max(d.y,0.); float end=exp(-pow(abs(d.x)*2.6,2.))*exp(-up*7.); return mix(uCold,uWarm,clamp(exp(-up*4.5)*.35+end*.75,0.,1.))*(1.+end*.35); }
vec3 applyFog(vec3 c, vec3 w){ vec3 d=w-cameraPosition; float dist=length(d); float k=dist*uDensity; float a=1.-exp(-k*k-k*.16); vec3 fog=skyCol(d/dist); return mix(c,fog,clamp(a,0.,1.)); }
`;
export const SCROLL = /* glsl */`float wrapZ(float c){ return ${f(BEHIND)}-mod(${f(BEHIND)}-(c+uScroll),${f(L)})-c; } float lapOf(float c){ return uLap-floor((${f(BEHIND)}-(c+uScroll))/${f(L)}); }`;
const LAMPS = /* glsl */`
#ifdef LAMPS
{ IncidentLight il; il.visible=true;
  for(int i=0;i<2;i++){ float s=i==0?-1.:1., off=(i==0?0.:${f(LAMP_GAP / 2)})+uScroll; float lz=floor((vW.z-off)/${f(LAMP_GAP)}+.5)*${f(LAMP_GAP)}+off;
    vec3 d=vec3(s*5.2,7.3,lz)-vW; float q=dot(d,d); float dn=d.y/sqrt(q); il.color=vec3(1.,.60,.27)*uLamp*430.*smoothstep(.30,.90,dn)/(q+4.); il.direction=normalize((viewMatrix*vec4(d,0.)).xyz); RE_Direct(il,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); }
  float s=vW.x<0.?-1.:1.; float cell=floor((vW.z-uScroll)/20.); float fz=(vW.z-uScroll)/20.-cell; float hh=hash1(cell+s*37.+uLap*3.); vec3 nc=hh<.38?vec3(1.,.13,.07):hh<.62?vec3(.10,.75,.95):hh<.8?vec3(1.,.45,.12):vec3(0.);
  vec3 d=vec3(s*8.6,4.6,(cell+.5)*20.+uScroll)-vW; float q=dot(d,d); il.color=nc*uNeon*30.*pow(sin(fz*3.14159),2.)/(q+4.); il.direction=normalize((viewMatrix*vec4(d,0.)).xyz); RE_Direct(il,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  #ifdef RIM
  il.color=vec3(1.,.72,.42)*RIM; il.direction=normalize((viewMatrix*vec4(-.55,.75,.62,0.)).xyz); RE_Direct(il,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  il.color=vec3(.30,.62,1.)*RIM*.8; il.direction=normalize((viewMatrix*vec4(.85,.45,.25,0.)).xyz); RE_Direct(il,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  #endif
}
#endif`;
// opts: scroll (instanced street part), tile (metres per texture repeat), dirt, rim, vert / frag / begin (extra GLSL)
export function patch(mat, o = {}) {
  mat.defines = { ...(mat.defines || {}), LAMPS: '' }; if (o.rim) mat.defines.RIM = f(o.rim);
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    const V = `varying vec3 vW; varying vec2 vWUv; ${o.scroll ? 'attribute float aC; attribute vec4 aE; flat varying vec4 vE; flat varying float vLap; varying vec3 vBox;' : ''}\n${o.varying || ''}`;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + COMMON + V + (o.scroll ? SCROLL : '') + (o.vertHead || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vert || ''))
      .replace('#include <project_vertex>', /* glsl */`
        vec4 wp=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        wp=instanceMatrix*wp;
        #endif
        ${o.scroll ? 'vec3 an=abs(mat3(instanceMatrix)*normal); vec3 lp=wp.xyz; vWUv=an.x>an.y&&an.x>an.z?lp.zy:an.y>an.z?lp.xz:lp.xy; vBox=position; vE=aE; vLap=lapOf(aC); wp.z+=wrapZ(aC);' : 'vWUv=wp.xz;'}
        wp=modelMatrix*wp; vW=wp.xyz; vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;
        ${o.scroll && o.tile ? `{ vec2 tuv=vWUv/${f(o.tile)};
        #ifdef USE_MAP
        vMapUv=tuv;
        #endif
        #ifdef USE_NORMALMAP
        vNormalMapUv=tuv;
        #endif
        #ifdef USE_ROUGHNESSMAP
        vRoughnessMapUv=tuv;
        #endif
        #ifdef USE_METALNESSMAP
        vMetalnessMapUv=tuv;
        #endif
        }` : ''}`);
    let F = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + V.replace(/attribute [^;]+;/g, '') + (o.fragHead || ''))
      .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n' + LAMPS)
      .replace('#include <fog_fragment>', '').replace('#include <opaque_fragment>', (o.end || '') + '\n#include <opaque_fragment>\nif(any(isnan(gl_FragColor.rgb))||any(isinf(gl_FragColor.rgb))) gl_FragColor.rgb=vec3(0.); gl_FragColor.rgb=applyFog(min(gl_FragColor.rgb,vec3(24.)),vW);');
    if (o.dirt) F = F.replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
      { vec4 n1=texture2D(uNoise,vec2(vWUv.x*.23,vWUv.y*.018)); vec4 n2=texture2D(uNoise,vWUv*.05); float fl=fract((vWUv.y-4.4)/3.2); float streak=smoothstep(.42,.72,n1.g*.7+n1.r*.45)*smoothstep(.0,.9,fl); float foot=exp(-max(vW.y-.15,0.)*1.1); diffuseColor.rgb*=1.-${f(o.dirt)}*clamp(streak*.75+n2.r*.35+foot*.55-.1,0.,.9); }`);
    for (const [a, b] of o.replace || []) F = F.replace(a, b);
    s.fragmentShader = F; };
  mat.customProgramCacheKey = () => JSON.stringify([o.scroll, o.tile, o.dirt, o.rim, o.vert, o.end, (o.replace || []).length, o.key]);
  return mat;
}
export { U, ROAD };
