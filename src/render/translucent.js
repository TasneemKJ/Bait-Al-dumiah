import * as T from 'three';

// Subsurface scattering (owner, 2026-12-27). Light does not stop at the surface of a doll's skin or a leaf: it goes in,
// wanders and comes out a little further on, so the edge between light and shade is soft, and a small thing (a finger,
// an ear) is lit nearly all round. The cloth of a lampshade or a curtain is thin enough to be lit from behind.
// Everything else (wood, stone, brass, glaze, clothes on a body) stays as it was. One drawing pass, nothing blurred.

// How far light goes in, in house units, for red, green and blue; and how round the thing is (its radius).
export const SKIN=[.15,.065,.03];
const SOLID={face:[SKIN,.25,0],limb:[SKIN,.045,.45],ear:[SKIN,.02,1]};
// What comes out again past the edge of the light is terracotta (owner, 2026-12-27: #d86848). How much depends on how
// thin the bisque is: on a face each point says so itself (aThin: nose tip, cheeks, chin), an ear is thin all over.
export const TERRACOTTA=0xd86848;
export const GLOWING=.34;
// A shadow map cuts the light off where it only grazes a cheek, in steps, just where scattered light should fade. So
// skin asks for its shade from above itself, in house units: things that stand off it still shade it.
export const LIFT={face:.080,limb:.010,ear:.010};
const lifted=by=>swap(T.ShaderChunk.shadowmap_vertex,'spotLightShadows[ i ].shadowNormalBias',by.toFixed(4));
// A leaf or a petal is a thin sheet: its sunny side is as it was, and this share of the light shows on the far side.
export const LEAF=[.30,.42,.06];
export const PETAL=[.45,.20,.22];
const THIN={leaf:LEAF,petal:PETAL};
// Fitted to light wandering at random inside a ball (tests/light-through-2026-12-27.test.mjs): a share comes out
// anywhere, the rest near where it went in. `m` is the reach over the radius. As much light leaves as before.
const deep=m=>.55*m/(m+.55),wrap=m=>.25*m/(m+.40);
export const spread=(x,m)=>deep(m)*.25+(1-deep(m))*Math.max(0,x+wrap(m))/(1+wrap(m))**2;

// The light behind cloth: the bulb in a shade, and the sky at a window. applyLighting sets both in every frame.
export const BULB=[1,.74,.44];   // its colour, warm white
export const GLOW=.20;           // how strong it stands in its shade, beside the room's own lamp
export const SKY=.22;            // the sun's light in the sky at a window, a share
export const SHEER=[.80,.62,.40]; // what one straight pass through the cloth leaves of the light
// A curtain is sheer (owner, 2026-12-27): so much of it is thread on the crest of a pleat. Along a pleat's side
// one looks through more cloth, the hem is folded double, and the window and wall behind show through the rest.
export const VEIL=.36,PLEATED=.60; // on a crest, and on average over all its pleats (the film draws no pleats)
export const PLEAT={deep:.048,turns:4,held:.48,wide:.32}; // depth, number, how flat if held
const HEM=.045,STEEP=PLEAT.deep*PLEAT.turns*2*Math.PI/PLEAT.wide; // the hem's share of the height; a pleat's slope
export const BEHIND={lamp:{value:new T.Vector3()},sky:{value:new T.Vector3()}};
export function lightBehind(house,key){
 const lamps=house.lights.filter(l=>l.isLight&&l.userData.room),[glass]=house.windows;
 BEHIND.lamp.value.set(...BULB).multiplyScalar(GLOW*lamps.reduce((s,l)=>s+l.intensity,0)/Math.max(1,lamps.length));
 const sky=new T.Color(0);if(glass)sky.copy(glass.emissive).multiplyScalar(glass.emissiveIntensity);
 BEHIND.sky.value.setFromColor(sky.add(key.color.clone().multiplyScalar(key.intensity*SKY)));
}
// How much of the window a place on a curtain has behind it: all of it well inside the pane, none far to its side.
export function beforeGlass(geometry,side){
 const p=geometry.attributes.position,data=new Float32Array(p.count),inside=d=>.5+.5*d/Math.hypot(d,.25);
 for(let i=0;i<p.count;i++){const x=p.getX(i)+side*.53,y=p.getY(i);
  data[i]=(inside(.435-x)+inside(.435+x)-1)*(inside(y+.675)+inside(.795-y)-1)}
 geometry.setAttribute('aGlass',new T.BufferAttribute(data,1));
}
const vec=v=>`vec3(${v.map(n=>n.toFixed(4)).join()})`;
const inside=(uniforms,spread)=>`#include <lights_physical_pars_fragment>
uniform vec3 ${uniforms};
void nzDirect(const in IncidentLight light,const in vec3 at,const in vec3 n,const in vec3 eye,const in vec3 cc,
 const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
 RE_Direct_Physical(light,at,n,eye,cc,material,reflectedLight);float x=dot(n,light.direction);
 vec3 spread=${spread};
 reflectedLight.directDiffuse+=(spread-saturate(x))*light.color*BRDF_Lambert(material.diffuseColor);}
#undef RE_Direct
#define RE_Direct nzDirect`;
// The band lies across the terminator: nothing in full light, most just past it, gone where no light could reach.
const ROUND=inside('nzDeep,nzWrap,nzWarm','nzDeep*.25+(1.-nzDeep)*max(vec3(0.),x+nzWrap)/((1.+nzWrap)*(1.+nzWrap))')
 .replace('uniform vec3','varying float vThin;\nuniform float nzEven;\nuniform vec3')
 .replace('BRDF_Lambert(material.diffuseColor);}',`BRDF_Lambert(material.diffuseColor);
 float band=smoothstep(-.62,.02,x)*(1.-smoothstep(.02,.72,x));
 reflectedLight.directDiffuse+=nzWarm*(nzEven+vThin)*band*light.color*RECIPROCAL_PI;}`);
const SHEET=inside('nzThin','vec3(saturate(x))+nzThin*saturate(-x)');
// Slanted light passes through more cloth, so it comes out dimmer and warmer. A shade is brightest beside its bulb and
// dim at its hems; its folds, and a curtain's, hold light back. Some light goes nearly straight on, so the bulb is a
// warmer patch where one looks towards it: read from the angle round the lamp, as the cloth's slope breaks at its join.
const CLOTH={
 shade:[`float a=uv.x*6.283185;
 vCloth=vec3(uv,normalize(normalMatrix*vec3(sin(a),0.,cos(a))).z);`,
  `float t=clamp((vCloth.y-.3333)*3.,0.,1.),r=mix(.985,.62,t);
 float q=((t-.5)*.97+.05)/r;
 float near=1./(1.+q*q),hem=vCloth.y<.334||vCloth.y>.666?.45:1.;
 vec3 through=pow(${vec(SHEER)},vec3(inversesqrt(near)))*pow(near,1.5)/(r*r)*hem*(.85+.15*cos(vCloth.x*150.796));
 through*=.75+1.5*pow(min(1.,abs(vCloth.z)),6.)*exp(-5.*q*q);`],
 curtain:['vCloth=vec3(aGlass,uv);',
  `float thick=sqrt(1.+pow2(${STEEP.toFixed(3)}*(1.-${PLEAT.held}*pow2(sin(vCloth.z*3.14159)))*sin(vCloth.y*${
   (PLEAT.turns*2*Math.PI).toFixed(3)})));
 diffuseColor.a=1.-pow(1.-diffuseColor.a,thick*(2.-step(${HEM},vCloth.z)));
 vec3 through=vCloth.x*pow(${vec(SHEER)},vec3(min(thick,3.3)));`],
};
const swap=(text,from,to)=>{
 if(!text.includes(from))throw new Error('three.js changed: '+from);return text.replace(from,to)};
// Called once a material is otherwise finished; `what` is told where the thing is made (userData.through).
export function letThrough(m,what=m.userData.through){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 const solid=SOLID[what],thin=THIN[what],cloth=CLOTH[what];
 m.onBeforeCompile=(s,r)=>{before.call(m,s,r);
  if(solid){const [reach,round,even]=solid,of=f=>({value:new T.Vector3(...reach.map(d=>f(d/round)))});
   s.uniforms.nzDeep=of(deep);s.uniforms.nzWrap=of(wrap);
   s.uniforms.nzWarm={value:new T.Color(TERRACOTTA).multiplyScalar(GLOWING)};s.uniforms.nzEven={value:even};
   s.vertexShader=swap(s.vertexShader,'#include <shadowmap_vertex>',lifted(LIFT[what]));
   s.vertexShader=swap(swap(s.vertexShader,'#include <common>',
    '#include <common>\n'+(what==='face'?'attribute float aThin;':'')+'varying float vThin;'),
    '#include <project_vertex>','#include <project_vertex>\n vThin='+(what==='face'?'aThin;':'0.;'))}
  if(thin)s.uniforms.nzThin={value:new T.Vector3(...thin)};
  if(!cloth){s.fragmentShader=swap(s.fragmentShader,'#include <lights_physical_pars_fragment>',solid?ROUND:SHEET);
   return}
  s.uniforms.nzBehind=m.userData.lamp??(what==='shade'?BEHIND.lamp:BEHIND.sky);
  const own=(what==='curtain'?'attribute float aGlass;':'')+'varying vec3 vCloth;';
  s.vertexShader=swap(swap(s.vertexShader,'#include <common>','#include <common>\n'+own),
   '#include <project_vertex>','#include <project_vertex>\n '+cloth[0]);
  s.fragmentShader=swap(swap(s.fragmentShader,'#include <common>',`#include <common>
uniform vec3 nzBehind;varying vec3 vCloth;`),'#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {${cloth[1]}totalEmissiveRadiance+=nzBehind*through*diffuseColor.rgb;}`);
 };
 const plain=before===T.Material.prototype.onBeforeCompile,kind=solid?what:thin?'sheet':what;
 m.customProgramCacheKey=()=>kind+':'+(plain?'':key);
 m.needsUpdate=true;return m;
}
