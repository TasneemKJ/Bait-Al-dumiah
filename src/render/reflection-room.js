import * as T from 'three';
import {ROOMS} from '../content.js';

// Reflection probes (owner, 2026-12-27): a shiny thing reflects the room it stands in. Each room has one picture of
// what is around it (reflection-probe.js), packed in one atlas: the rooms across, the day row and the night row under.
// Here: the pure rules (which room, how much shine, where the reflected ray meets the room's walls, how much of the
// picture's shape is added) and the patch that hands them to the materials. Matt surfaces keep the warm studio light.
export const TILE=128,COLS=ROOMS.length,ROWS=2;
export const HOUSE_LIFT=.26;                       // the house root's height (house.js)
// where the rooms meet: the left and right, the lower and upper floor
export const SPLIT={x:0,y:3.2+HOUSE_LIFT};
// the world units a doll takes to pass from one room's light to the next
export const BAND=.35;
// The shape of the picture, not its level: its difference from the room's own mean, added to the studio light and
// kept between 40 percent and 250 percent of it (owner, 2026-12-27). The polished ones read a sharper
// picture; wax keeps
// 40 percent of the window's glint, or the wood turns chalky.
export const CONTRAST=3,POLISH={look:.27,k:3.2},WOOD={look:.28,k:1.2,shine:.5},LIFT_MIN=.4,LIFT_MAX=2.5;

const smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
// The room i (in ROOMS order: kitchen, parlor, studio, bedroom): its walls and the point its picture is taken from.
export function roomBox(i){
 const r=ROOMS[i],y=r.y+HOUSE_LIFT;
 return {min:[r.x-2.4,y+.1,-1.68],max:[r.x+2.4,y+3.05,1.75],at:[r.x,y+1.6,-.2]};
}
// How much of each room's picture a point sees: the sides and floors blend over BAND, so a doll walks from one to next.
export function roomWeights(x,y){
 const sx=smooth(SPLIT.x-BAND,SPLIT.x+BAND,x),sy=smooth(SPLIT.y-BAND,SPLIT.y+BAND,y);
 return ROOMS.map((_,i)=>(i%2?sx:1-sx)*(i>1?sy:1-sy));
}
// Inside the house (the open front and the cut side walls included); the roof and the garden see the studio.
export function insideWeight(x,y){
 return (1-smooth(4.6,4.9,Math.abs(x)))*smooth(0,.3,y)*(1-smooth(6.2,6.5,y));
}
// Shine: a glaze, brass, a glass eye or window glass takes the room; a rough surface keeps the studio
// (roughness .42 to .60).
export const shineWeight=r=>1-smooth(.42,.60,r);
// Where a ray from P along D leaves the room box, as a direction from the room's picture point (box projection).
export function boxDirection(P,D,min,max,at){
 const d=D.map(v=>v>=0?Math.max(v,1e-5):Math.min(v,-1e-5));
 const t=[0,1,2].map(i=>Math.max((max[i]-P[i])/d[i],(min[i]-P[i])/d[i]));
 const k=Math.min(...t);return [0,1,2].map(i=>P[i]+d[i]*k-at[i]);
}
// Octahedral mapping of a direction into 0..1 (and back): one square picture holds every direction.
export function octEncode(d){
 const s=Math.abs(d[0])+Math.abs(d[1])+Math.abs(d[2]),n=d.map(c=>c/s),sg=[n[0]>=0?1:-1,n[1]>=0?1:-1];
 const e=n[2]>=0?[n[0],n[1]]:[(1-Math.abs(n[1]))*sg[0],(1-Math.abs(n[0]))*sg[1]];
 return [e[0]*.5+.5,e[1]*.5+.5];
}
export function octDecode(q){
 const f=[q[0]*2-1,q[1]*2-1],n=[f[0],f[1],1-Math.abs(f[0])-Math.abs(f[1])],t=Math.max(-n[2],0);
 n[0]+=n[0]>=0?-t:t;n[1]+=n[1]>=0?-t:t;const l=Math.hypot(...n);return n.map(c=>c/l);
}
// The part of the atlas that holds one room by day (night 0) or by night (night 1), as [u0, v0, u1, v1].
export function tileRect(room,night){return [room/COLS,night/ROWS,(room+1)/COLS,(night+1)/ROWS]}
// The studio light plus the picture's shape, kept between LIFT_MIN and LIFT_MAX times the studio light, per channel.
export function liftClamp(studio,lift){
 return studio.map((s,i)=>Math.min(s*LIFT_MAX,Math.max(s*LIFT_MIN,lift[i])));
}
// A pause of CONTRAST_COOL seconds between two pictures of the same light, so the house is not drawn again each change.
export const BAKE_COOL=3;
export const bakeReady=(now,last,cool=BAKE_COOL)=>now-last>=cool;
// How a material reads the room: [look roughness (-1 is its own), contrast gain, shine (-1 is by roughness)].
// Polished: metal that is smooth, a glaze (clearcoat), window glass. Waxed wood gets only a soft hint.
export function tuneFor(m){
 const wood=m.map?.name?.startsWith('waxed-walnut');
 if(wood)return [WOOD.look,WOOD.k,WOOD.shine];
 if(m.clearcoat>0||(m.metalness>=.3&&m.roughness<=.4)||(m.transparent&&m.roughness<=.15)||
    /^doll-(EyeL|EyeR|brass)$/.test(m.name))
  return [POLISH.look,POLISH.k,-1];
 return [-1,CONTRAST,-1];
}

export const ROOM_UNIFORMS={uRoomAtlas:{value:null},
 uRoomMin:{value:ROOMS.map((_,i)=>new T.Vector3(...roomBox(i).min))},
 uRoomMax:{value:ROOMS.map((_,i)=>new T.Vector3(...roomBox(i).max))},
 uRoomAt:{value:ROOMS.map((_,i)=>new T.Vector3(...roomBox(i).at))},
 uRoomSplit:{value:new T.Vector2(SPLIT.x,SPLIT.y)},uRoomBand:{value:BAND},
 uRoomNight:{value:0},uRoomOn:{value:0},uRoomGain:{value:1}};
// A portrait is drawn with the studio alone: its doll is not in any room.
export function withoutRooms(draw){
 const on=ROOM_UNIFORMS.uRoomOn,was=on.value;on.value=0;
 try{return draw()}finally{on.value=was}
}

// The studio's own radiance is kept under a new name; the room's one takes its place for every shiny surface.
const STUDIO=T.ShaderChunk.envmap_physical_pars_fragment.replaceAll('getIBLRadiance(','getStudioRadiance(');
const WORLD=`#include <worldpos_vertex>
#ifdef USE_INSTANCING
vRoomP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
vRoomP=(modelMatrix*vec4(transformed,1.)).xyz;
#endif`;
const ROOM_FRAG=`#ifdef USE_ENVMAP
uniform sampler2D uRoomAtlas;uniform vec3 uRoomMin[4];uniform vec3 uRoomMax[4];uniform vec3 uRoomAt[4];
uniform vec2 uRoomSplit;uniform float uRoomBand,uRoomNight,uRoomOn,uRoomGain;uniform vec3 uRoomTune;
float roomInside(vec3 p){return (1.-smoothstep(4.6,4.9,abs(p.x)))*smoothstep(0.,.3,p.y)*(1.-smoothstep(6.2,6.5,p.y));}
float roomWeight(int i,vec2 p){
 float sx=smoothstep(uRoomSplit.x-uRoomBand,uRoomSplit.x+uRoomBand,p.x);
 float sy=smoothstep(uRoomSplit.y-uRoomBand,uRoomSplit.y+uRoomBand,p.y);
 return (mod(float(i),2.)>.5?sx:1.-sx)*(float(i)>1.5?sy:1.-sy);
}
vec4 roomPicture(int i,vec3 p,vec3 r,float lod){
 vec3 d=r+(step(0.,r)*2.-1.)*1e-5,tf=max((uRoomMax[i]-p)/d,(uRoomMin[i]-p)/d);
 vec3 n=p+d*min(min(tf.x,tf.y),tf.z)-uRoomAt[i];n/=dot(abs(n),vec3(1.));
 vec2 e=n.z>=0.?n.xy:(1.-abs(n.yx))*(step(0.,n.xy)*2.-1.);
 vec2 t=(e*.5+.5)*(127./128.)+.5/128.,uv=vec2((float(i)+t.x)*.25,t.y*.5);
 vec4 day=uRoomNight<1.?textureLod(uRoomAtlas,uv,lod):vec4(0.);
 vec4 night=uRoomNight>0.?textureLod(uRoomAtlas,uv+vec2(0.,.5),lod):vec4(0.);
 return mix(day,night,uRoomNight);
}
// The room's own mean: the last mip of its tile is one texel, the average of all of it.
vec3 roomMean(int i){
 vec2 c=vec2((float(i)+.5)*.25,.25);
 vec3 day=uRoomNight<1.?textureLod(uRoomAtlas,c,7.).rgb:vec3(0.);
 vec3 night=uRoomNight>0.?textureLod(uRoomAtlas,c+vec2(0.,.5),7.).rgb:vec3(0.);
 return mix(day,night,uRoomNight);
}
vec3 getIBLRadiance(const in vec3 viewDir,const in vec3 normal,const in float roughness){
 vec3 studio=getStudioRadiance(viewDir,normal,roughness);
 float shine=uRoomTune.z>=0.?uRoomTune.z:1.-smoothstep(.42,.60,roughness);
 shine*=uRoomOn*roomInside(vRoomP);
 if(shine<.002)return studio;
 float look=uRoomTune.x>0.?uRoomTune.x:roughness;
 vec3 r=inverseTransformDirection(normalize(mix(reflect(-viewDir,normal),normal,look*look)),viewMatrix);
 vec3 d=vec3(0.),glint=vec3(0.);
 for(int i=0;i<4;i++){float w=roomWeight(i,vRoomP.xy);if(w<.002)continue;
  vec4 seen=roomPicture(i,vRoomP,r,look*3.);d+=w*(seen.rgb-roomMean(i));
  glint+=w*roomPicture(i,vRoomP,r,look*3.).a*seen.rgb/1.5;}
 vec3 lift=studio+uRoomTune.y*uRoomGain*envMapIntensity*d;
 return mix(studio,clamp(lift,studio*0.40,studio*2.50)+glint*uRoomGain*(uRoomTune.z>=0.?0.4:1.),shine);
}
#endif`;

const patched=new WeakSet();
// Gives a material the room pictures: shared uniforms, its own tune, and one vertex value (its world place) per pixel.
export function roomShader(s,tune=[-1,CONTRAST,-1]){
 Object.assign(s.uniforms,ROOM_UNIFORMS,{uRoomTune:{value:new T.Vector3(...tune)}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRoomP;')
  .replace('#include <worldpos_vertex>',WORLD);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRoomP;')
  .replace('#include <envmap_physical_pars_fragment>',STUDIO+'\n'+ROOM_FRAG);
 return s;
}
export function reflectRooms(m){
 if(!m?.isMeshStandardMaterial||patched.has(m))return m;patched.add(m);
 const prior=m.onBeforeCompile,key=m.customProgramCacheKey,tune=tuneFor(m);
 m.onBeforeCompile=(s,r)=>{prior(s,r);roomShader(s,tune)};
 m.customProgramCacheKey=()=>(key?key.call(m):'')+'|rooms';
 m.needsUpdate=true;return m;
}
