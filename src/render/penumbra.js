import * as T from 'three';
import {HEAD_AT,SMALL} from './doll-measures.js';
import {windowsInWorld} from './window-light.js';

// Penumbra (owner, 2026-12-27: "penumbra"). A light with a size throws a shadow with a dark core and a half-lit
// border, and the border widens the farther the shadow falls. The key lamp's shadow has that already
// (soft-shadow.js); the lamps of the rooms and the windows threw none at all. Now a doll stands in their way: by day
// her shadow falls away from the window, at night away from each lamp. She is four balls, so nothing is drawn twice
// and there is no shadow map. The same shade reaches the soft light of the room, or that would fill the core again.
// The dolls take none.
export const LAMP_SIZE=.16,WINDOW_SIZE=.46; // half the width of a shaded lamp and of a window's glass, in house units
export const CORE=[.20,.14,.20];            // what her shadow leaves of the light it blocks: plum, never black
export const SOFT=[.26,.19,.28];            // and of the room's soft light, where that light is in full
export const WARM=[1,.95,.88];              // the half-lit border leans warm
export const REACH=.022;                    // a light fainter than this at a place throws less of a shadow there
// head, chest, skirt and legs: height, radius, how far forward, in the doll's own units
export const BALLS=[[HEAD_AT[1],.21,HEAD_AT[2]],[.80,.17,0],[.52,.21,0],[.20,.14,0]];
const COUNT=BALLS.length*3,packed=new Float32Array((COUNT+1)*4);
export const packedBalls=()=>packed;

const f=n=>n.toFixed(4),vec=v=>`vec3(${v.map(f).join(',')})`;
const PARS=`
uniform vec4 nzBall[${COUNT+1}];
float nzHeld=1.;
// Only the full look has it (soft-shadow.js, edge): the others do not carry its code.
#if defined(NZ_DOLL)||!defined(SHADOWMAP_TYPE_PCF_SOFT)
float nzLit(const in vec3 l,const in vec3 p,const in float size){return 1.;}
#else
float nzLit(const in vec3 l,const in vec3 p,const in float size){
 if(nzBall[${COUNT}].x<.5)return 1.;
 vec3 d=l-p;float len=max(length(d),1e-3),lit=1.;d/=len;
 for(int k=0;k<${COUNT};k++){vec4 s=nzBall[k];vec3 c=s.xyz-p;float t=dot(c,d);
  if(s.w<=0.||t<=0.||t>=len||dot(c,c)<s.w*s.w)continue;
  float w=max(size*min(t/len,.95),.004),h=length(c-d*t);
  lit=min(lit,smoothstep(s.w-w,s.w+w,h)+1.-smoothstep(0.,.12,t)*min(1.,s.w*s.w/(w*w)));}
 return min(lit,1.);}
#endif
vec3 nzShade(const in vec3 l,const in vec3 p,const in float size,const in vec3 light){
 float lit=nzLit(l,p,size);nzHeld=min(nzHeld,mix(1.,lit,smoothstep(0.,${f(REACH)},dot(light,vec3(.3333)))));
 return mix(${vec(CORE)},vec3(1.),lit)*mix(vec3(1.),${vec(WARM)},4.*lit*(1.-lit));}
vec3 nzWorld(const in vec3 v){return transpose(mat3(viewMatrix))*v+cameraPosition;}
`;
const POINT='getPointLightInfo( pointLight, geometryPosition, directLight );';
const LAMP=`${POINT}
		if(directLight.visible)directLight.color*=nzShade(nzWorld(pointLight.position),nzWorld(geometryPosition),
		 ${f(LAMP_SIZE)},directLight.color);`;
// A lamp of the next room reaches a dot with a strength of nought, and three.js works its whole light out all the
// same: three lamps of four, on every dot of the screen. Skipped, and the picture is the same.
const SUM='RE_Direct( directLight,',REACHED='if(directLight.visible)'+SUM;
const GLASS='wlSum+=wlTint[w]*wlForm(wlP,wlN,w);';
const PANE=`{vec3 wlSky=wlTint[w]*wlForm(wlP,wlN,w);
   wlSum+=wlSky*nzShade((wlCorner[w*4]+wlCorner[w*4+2])*.5,wlP,${f(WINDOW_SIZE)},wlSky);}`;
const SOFTLY=`\nreflectedLight.indirectDiffuse*=mix(${vec(SOFT)},vec3(1.),nzHeld);\n`;

// Written once, before the first material is compiled. Every lit material reads the same balls.
let written=false;
export function penumbraChunks(){
 if(written)return;written=true;const C=T.ShaderChunk;
 if(![POINT,SUM].every(x=>C.lights_fragment_begin.includes(x))||
  !C.lights_fragment_end.includes(GLASS))
  throw new Error('the light loop or the window light changed');
 C.lights_pars_begin+=PARS;C.lights_fragment_begin=C.lights_fragment_begin.replace(SUM,REACHED).replace(POINT,LAMP);
 C.lights_fragment_end=C.lights_fragment_end.replace(GLASS,PANE)+SOFTLY;
 for(const m of ['standard','physical','phong','lambert','toon'])T.ShaderLib[m].uniforms.nzBall={value:packed};
}

// The same sum as the shader's, for the gate: how much of a light of this size a place keeps past the balls
// [x,y,z,r].
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
export function litBy(balls,p,l,size){
 const P=new T.Vector3(...p),d=new T.Vector3(...l).sub(P),len=Math.max(d.length(),1e-3);d.divideScalar(len);let lit=1;
 for(const [x,y,z,r] of balls){const c=new T.Vector3(x,y,z).sub(P),t=c.dot(d);
  if(r<=0||t<=0||t>=len||c.lengthSq()<r*r)continue;
  const w=Math.max(size*Math.min(t/len,.95),.004),h=c.addScaledVector(d,-t).length();
  lit=Math.min(lit,smooth(r-w,r+w,h)+1-smooth(0,.12,t)*Math.min(1,r*r/(w*w)));}
 return Math.min(lit,1);
}
// A doll is lit as before: the shade is for what stands round her.
export function spareDolls(roots){
 for(const r of roots)r.traverse(o=>{const m=o.material;if(!o.isMesh||!m||Array.isArray(m)||m.userData.spared)return;
  const was=m.onBeforeCompile,key=m.customProgramCacheKey;m.userData.spared=true;
  m.onBeforeCompile=(sh,rd)=>{was?.call(m,sh,rd);sh.fragmentShader='#define NZ_DOLL\n'+sh.fragmentShader};
  m.customProgramCacheKey=()=>(key?key.call(m):'')+'spared';m.needsUpdate=true});
}
// The balls follow the dolls each frame, in the house's world, so any camera (the reflections too) sees the same
// shade. A doll out of sight throws none. Off where the shadows are off (Low).
export function lampShadows(roots){
 penumbraChunks();spareDolls(roots);const v=new T.Vector3();
 return {update(on){
  packed[COUNT*4]=on?1:0;if(!on)return;
  roots.slice(0,3).forEach((r,d)=>{r.updateWorldMatrix(true,false);
   BALLS.forEach(([h,R,z],s)=>{const k=(d*BALLS.length+s)*4;v.set(0,h,z).applyMatrix4(r.matrixWorld);
    packed[k]=v.x;packed[k+1]=v.y;packed[k+2]=v.z;packed[k+3]=r.visible?R*SMALL:0})})}};
}
// Where the middle of each window's glass is, for the gate.
export const panes=()=>windowsInWorld().map(({room,corners:c})=>({room,at:[0,1,2].map(i=>(c[i]+c[6+i])/2)}));
