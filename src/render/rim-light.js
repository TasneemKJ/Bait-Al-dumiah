import * as T from 'three';

// Fresnel rim light (owner, 2026-12-27). Any surface sends back more of the light that only grazes it, so a doll with a
// light behind her has a thin bright edge on that side. No light is added: her edge answers the cool light that stands
// at the back of the house already, high on the right (BACK_FROM, world-scene.js), in its own colour, day and night.
// That one alone: with every lamp of the house she was lit from both sides, through walls, and it read as an outline.
// How strong, a share of that light; how fast it fades inwards; how much white it has in
// place of the stuff's own colour.
export const RIM={skin:[.50,2.2,.30],cloth:[.50,2.2,.22],hair:[.70,2.6,.14],crown:[.80,4.,.14]};
// Faint in a sunny room, whole at night (world-lighting.js sets it).
export const RIM_DAY=.40,RIM_NOW={value:1};
const LAMPS='#include <lights_fragment_begin>',MOVED='#include <begin_vertex>';
const swap=(text,from,to)=>{
 if(!text.includes(from))throw new Error('three.js changed: '+from);return text.replace(from,to)};
const edge=(what,[much,thin,pale]=RIM[what])=>`${LAMPS}
#if NUM_DIR_LIGHTS > 0
 {vec3 light=directionalLights[0].direction;
 vec3 turned=normalize(${what==='crown'?'vCrown':'vNormal'});
#ifdef DOUBLE_SIDED
 if(!gl_FrontFacing)turned=-turned;
#endif
 float nzRim=nzRimNow*${much.toFixed(3)}*pow(max(0.,1.-abs(dot(turned,geometryViewDir))),${thin.toFixed(1)})
  *(1.-smoothstep(-.35,.2,dot(light,geometryViewDir)))*smoothstep(0.,.7,dot(turned,light));
 // A thing a pixel or two wide would only glitter.
 nzRim*=1.-smoothstep(.3,.9,length(fwidth(turned)));
 reflectedLight.directDiffuse+=nzRim*directionalLights[0].color*mix(material.diffuseColor,vec3(1.),${pale});}
#endif`;
// Called last, once a doll's stuff is otherwise finished (doll-materials.js). A hair is a thin tube, all edge: those on
// a head ('crown') take the round of the head instead, or each would glitter by itself.
export function rimLight(m,what){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),plain=before===T.Material.prototype.onBeforeCompile;
 m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.uniforms.nzRimNow=RIM_NOW;
  s.fragmentShader='uniform float nzRimNow;\n'+swap(s.fragmentShader,LAMPS,edge(what));
  if(what!=='crown')return;s.fragmentShader='varying vec3 vCrown;\n'+s.fragmentShader;
  s.vertexShader='varying vec3 vCrown;\n'+swap(s.vertexShader,MOVED,MOVED+'\nvCrown=normalMatrix*position;')};
 m.customProgramCacheKey=()=>(plain?'':key)+'rim-'+what;m.needsUpdate=true;return m;
}
