// what is cut out of the game's own files on their way to the browser: [file, from, to]
const F='world-frame.js',S='world-scene.js',N='surface-noise.js',L='miniature-lens.js';
export const CUT={
 noise:[[N,'diffuseColor.rgb*=max(.3,1.+v);diffuseColor.rgb*=vec3(1.+warm,1.,1.-warm);','']],
 normals:[[N,'normal=normalize(normal-sl+dot(sl,normal)*normal);',''],[N,'m.normalMap=reliefFor(m.map);','']],
 rough:[[N,'nzR=rough;',''],[N,'m.roughnessMap??=roughFor(m.map);','']],
 ao:[[N,'SHADE_LIGHT+BOUNCE_LIGHT',"'#include <aomap_fragment>\\n'+BOUNCE_LIGHT"]],
 bounce:[[N,'SHADE_LIGHT+BOUNCE_LIGHT','SHADE_LIGHT']],
 softshadow:[[S,'softShadows(key);scene.add(key)','scene.add(key)']],
 shadows:[[S,'key.castShadow=true;','key.castShadow=false;']],
 contact:[[F,'w.contact.update(state,st.wall);',''],['ground-contact.js','house.add(sheet);','house.add(sheet);sheet.visible=false;']],
 penumbra:[[S,'lamps:lampShadows(residents.dolls.map(d=>d.root))','lamps:{update(){}}']],
 arealight:[['window-light.js','const TERM=`\n{','const TERM=`\n#if 0\n{'],['window-light.js','material.diffuseColor.rgb*wlSum;}\n','material.diffuseColor.rgb*wlSum;}\n#endif\n']],
 probes:[['reflection-room.js','export function reflectRooms(m){','export function reflectRooms(m){return m;'],['reflection-probe.js','update({nightMix,dt=0}){','update({nightMix,dt=0}){return;']],
 mirror:[[F,/(w\.mirrors\.update\(\{[^}]*?on:)st\.look==='full'/,'$1false']],
 caustics:[[F,/(w\.caustics\.update\(\{[^}]*?on:)state\.settings\.quality!=='low'/,'$1false']],
 sss:[['translucent.js','export function letThrough(m,what=m.userData.through){','export function letThrough(m,what=m.userData.through){if(SOLID[what]||THIN[what])return m;']],
 sheer:[['translucent.js','export function letThrough(m,what=m.userData.through){','export function letThrough(m,what=m.userData.through){if(CLOTH[what])return m;']],
 rim:[['rim-light.js','export function rimLight(m,what){','export function rimLight(m,what){return m;']],
 clouds:[['atmosphere.js',/clouds\?\.update\([^;]*;/,'']],
 displace:[['displacement.js','export function paving(w,h){','export function paving(w,h){return new T.PlaneGeometry(w,h);'],
  ['displacement.js','rugRelief=(w,h)=>','rugRelief=(w,h)=>new T.PlaneGeometry(w,h),rugWas=(w,h)=>'],['displacement.js','padded=(w,h)=>','padded=(w,h)=>new T.PlaneGeometry(w,h),padWas=(w,h)=>']],
 alphamask:[['leaf-mask.js','map:maskTexture(teeth),alphaTest:.5,alphaToCoverage:true,','']],
 bloom:[[L,'composer.addPass(glow);','']],
 blur:[[L,'blur.enabled=soft>1e-4;','blur.enabled=false;']],
 lens:[[F,"lens.draw({on:state.settings.quality!=='low',",'lens.draw({on:false,']],
 batching:[['batching.js','export function compactStatic(root){','export function compactStatic(root){return root;']],
 studio:[['world-lighting.js','scene.environmentIntensity=look.room','scene.environmentIntensity=0']],
 film:[[S,'renderer.toneMapping=T.ACESFilmicToneMapping','renderer.toneMapping=T.LinearToneMapping']],
};
CUT.surface=[...CUT.noise,...CUT.normals,...CUT.rough];
CUT.allsurface=[...CUT.surface,[N,'SHADE_LIGHT+BOUNCE_LIGHT',"'#include <aomap_fragment>'"]];
CUT.everything=[...CUT.allsurface,...['shadows','contact','penumbra','arealight','probes','mirror','caustics','sss','rim','clouds','displace','lens'].flatMap(k=>CUT[k])];
CUT.base=[];CUT.dpr2=[];CUT.dpr1=[];
export const DENSITY={dpr2:2,dpr1:1};
// always: the scene is handed to the bench, and sharpness never steps down by itself
export const ALWAYS=[['world.js','const w={...parts,','const w=window.__w={...parts,'],['visual-policy.js','return {resting:()=>rest>0,spent:()=>spent,ratio(max,dt){','return {resting:()=>false,spent:()=>spent,ratio(max,dt){return max;']];
CUT.lean=[...CUT.softshadow,...CUT.bloom];
// how many separate things the still house is made of, before and after they are joined
CUT.counted=[['batching.js','export function compactStatic(root){','export function compactStatic(root){const n=()=>{let k=0;root.traverse(o=>{if(o.isMesh)k++});return k},a=n(),out=compactWas(root);(window.__joined??=[]).push([root.name,a,n()]);return out}\nfunction compactWas(root){']];
const V='room-frame.js';
CUT.noveil=[[V,'const goal=focus&&id!==focus?.33:0;','const goal=0;']];
CUT.noveillens=[...CUT.noveil,...CUT.lens];
// Bundles for a phone (phone-speed-2026-12-28.md)
CUT.dpr15=[];DENSITY.dpr15=1.5;
CUT.p1=[...CUT.softshadow,...CUT.bloom,...CUT.penumbra];            // plain shadow edges, no glow, no separate doll shadow
CUT.p2=[...CUT.p1];DENSITY.p2=2;
CUT.p3=[...CUT.p1,...CUT.lens,...CUT.mirror];DENSITY.p3=2;
CUT.p4=[...CUT.lens];DENSITY.p4=2;
CUT.floor=[...CUT.everything];DENSITY.floor=1;
CUT.p5=[...CUT.p3,...CUT.arealight,...CUT.probes];DENSITY.p5=2;
CUT.p6=[...CUT.p1,...CUT.mirror];DENSITY.p6=2;
CUT.p7=[...CUT.p1,...CUT.lens];DENSITY.p7=2;
// `phone`: the game as a phone on Auto draws it (since 28 December the lens stays in place by itself: `stay` is the game).
CUT.phone=[];DENSITY.phone=3;export const QUALITY={phone:'auto'};
// `fine` (29 December 2026): the phone's picture with twice the dots of its screen each way, to hold the others against.
CUT.fine=[['visual-policy.js','LIGHT_PIXELS=3','LIGHT_PIXELS=6']];DENSITY.fine=6;QUALITY.fine='auto';
