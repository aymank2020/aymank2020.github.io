// One patch for MeshStandardMaterial: scrolling street, textures in metres, sun with building shadows, street lamps, shop glow, dusty air.
import { U, L, BEHIND, LAMP_GAP, FACE } from './config.js';
export const f = (x) => { const s = String(x); return /[.e]/.test(s) ? s : s + '.'; };
export const COMMON = /* glsl */`
uniform float uScroll,uLap,uTime,uSpeed,uDensity,uLamp,uNeon,uWin,uHead,uSign,uWet,uLampX,uLampH; uniform vec3 uCold,uWarm,uGlow,uPlayer,uSunD,uSunC,uLampC; uniform sampler2D uNoise,uProfile;
float hash1(float n){ return fract(sin(mod(n,911.)*12.9898)*43758.5453); }
vec3 skyCol(vec3 d){ float up=max(d.y,0.); float s=max(dot(d,uSunD),0.); vec3 c=mix(uCold,uWarm,exp(-up*5.2)); float end=exp(-pow(abs(d.x)*2.4,2.))*exp(-up*7.)*uWet; return c*(1.+end*.8)+uGlow*(pow(s,7.)*.34+pow(s,64.)*.6); }
vec3 applyFog(vec3 c, vec3 w){ vec3 d=w-cameraPosition; float dist=length(d); float k=dist*uDensity; float a=1.-exp(-k*k-k*.2); return mix(c,skyCol(d/dist),clamp(a,0.,1.)); }
float sunAt(vec3 w){ float s=uSunD.x<0.?-1.:1.; float t=(s*${f(FACE)}-w.x)/(uSunD.x+s*1e-4); if(t<=0.02) return 1.; float h=w.y+uSunD.y*t, z=w.z+uSunD.z*t; vec2 p=texture2D(uProfile,vec2(fract((z-uScroll)/${f(L)}),.5)).rg*64.; float H=s<0.?p.r:p.g; return smoothstep(H-.35-t*.018,H+.35+t*.018,h); }
`;
export const SCROLL = /* glsl */`float wrapZ(float c){ return ${f(BEHIND)}-mod(${f(BEHIND)}-(c+uScroll),${f(L)})-c; } float lapOf(float c){ return uLap-floor((${f(BEHIND)}-(c+uScroll))/${f(L)}); }`;
const LIGHTS = /* glsl */`
{ IncidentLight il; il.visible=true;
  #define LIT(V,C) il.color=C; il.direction=normalize((viewMatrix*vec4(V,0.)).xyz); RE_Direct(il,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  LIT(uSunD,uSunC*sunAt(vW))
  if(uLamp>.01) for(int i=0;i<2;i++){ float s=i==0?-1.:1., off=(i==0?0.:${f(LAMP_GAP / 2)})+uScroll; float lz=floor((vW.z-off)/${f(LAMP_GAP)}+.5)*${f(LAMP_GAP)}+off; vec3 d=vec3(s*uLampX,uLampH,lz)-vW; float q=dot(d,d); float dn=d.y/sqrt(q); LIT(d,uLampC*uLamp*430.*smoothstep(.30,.90,dn)/(q+4.)) }
  if(uNeon>.01){ float s=vW.x<0.?-1.:1.; float cell=floor((vW.z-uScroll)/20.), fz=(vW.z-uScroll)/20.-cell; float hh=hash1(cell+s*37.+uLap*3.); vec3 nc=hh<.34?vec3(.75,1.,.92):hh<.62?vec3(1.,.72,.42):hh<.76?vec3(.35,1.,.45):hh<.9?vec3(1.,.25,.15):vec3(0.); vec3 d=vec3(s*9.6,3.4,(cell+.5)*20.+uScroll)-vW; float q=dot(d,d); LIT(d,nc*uNeon*22.*pow(sin(fz*3.14159),2.)/(q+3.)) }
  #ifdef RIM
  LIT(vec3(-.45,.8,.75),vec3(1.,.86,.66)*RIM) LIT(vec3(.8,.35,.4),vec3(.45,.65,1.)*RIM*.6)
  #endif
}`;
// opts: scroll (instanced street part), tile, dirt, rim, uniforms, varying, vertHead, vert, fragHead, replace, end, key
export function patch(mat, o = {}) {
  mat.defines = { ...(mat.defines || {}) }; if (o.rim) mat.defines.RIM = f(o.rim);
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U, o.uniforms || {}); mat.userData.shader = s;
    const V = `varying vec3 vW; varying vec2 vWUv; ${o.scroll ? 'attribute float aC; attribute vec4 aE; flat varying vec4 vE; flat varying float vLap;' : ''}\n${o.varying || ''}`;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + COMMON + V + (o.scroll ? SCROLL : '') + (o.vertHead || '')).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vertN || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vert || ''))
      .replace('#include <project_vertex>', /* glsl */`
        vec4 wp=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        wp=instanceMatrix*wp;
        #endif
        ${o.scroll ? 'vec3 an=abs(mat3(instanceMatrix)*normal); vec3 lp=wp.xyz; vWUv=an.x>an.y&&an.x>an.z?lp.zy:an.y>an.z?lp.xz:lp.xy; vE=aE; vLap=lapOf(aC); wp.z+=wrapZ(aC);' : 'vWUv=wp.xz;'}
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
    let F = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + V.replace(/attribute [^;]+;/g, '') + (o.fragHead || '')).replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n' + LIGHTS)
      .replace('#include <fog_fragment>', '').replace('#include <opaque_fragment>', (o.end || '') + '\n#include <opaque_fragment>\nif(any(isnan(gl_FragColor.rgb))||any(isinf(gl_FragColor.rgb))) gl_FragColor.rgb=vec3(0.); gl_FragColor.rgb=applyFog(min(gl_FragColor.rgb,vec3(24.)),vW);');
    if (o.dirt) F = F.replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
      { vec4 n1=texture2D(uNoise,vec2(vWUv.x*.23,vWUv.y*.018)); vec4 n2=texture2D(uNoise,vWUv*.05); float fl=fract((vWUv.y-4.4)/3.2); float streak=smoothstep(.42,.72,n1.g*.7+n1.r*.45)*smoothstep(.0,.9,fl); float foot=exp(-max(vW.y-.15,0.)*1.1); diffuseColor.rgb*=1.-${f(o.dirt)}*clamp(streak*.75+n2.r*.35+foot*.45-.1,0.,.9); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.34,.24),.10+.12*n2.g*(1.-uWet)); }`);
    for (const [a, b] of o.replace || []) F = F.replace(a, b); s.fragmentShader = F; };
  mat.customProgramCacheKey = () => JSON.stringify([o.scroll, o.tile, o.dirt, o.rim, o.vert, o.vertN, o.end, (o.replace || []).length, o.key]); return mat;
}
