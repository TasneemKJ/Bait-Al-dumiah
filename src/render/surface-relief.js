import * as T from 'three';

// Normal and roughness maps for the laid tiles (owner, 2026-12-27). Only the joints are cut in: the pattern of a
// cement tile is colour, level with its face, and a rug's is dyed wool. Carved stars and raised rug borders were
// tried the same day, and a blind judge called them stamped plastic. Worked out once, from the painters' own measures
// (paintTile in textiles.js, floorMap in levantine-setting.js), so a joint falls where it is painted.
const SIZE=128,UNITS=64,DEPTH=1.8; // one tile a map, 64 units a side
const rise=d=>{const t=Math.max(0,Math.min(1,d/1.7*.5+.5));return t*t*(3-2*t)};
// How dry each is, as a share of the floor's own roughness: feet polish the face of a tile, never its joint.
const JOINT=1,FACE=.6;
// Rounded shoulders fall from the face of the tile into a joint `gap` units wide on each side.
function jointMap(rough,gap,name,repeat){
 const step=UNITS/SIZE,data=new Uint8Array(SIZE*SIZE*4),face=(x,y)=>{
  const a=((x+SIZE)%SIZE+.5)*step,b=((y+SIZE)%SIZE+.5)*step;
  return rise(Math.min(a,b,UNITS-a,UNITS-b)-gap-1.4)},h=(x,y)=>DEPTH*face(x,y);
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){const i=(y*SIZE+x)*4;
  if(rough){data.set([0,Math.round(255*(JOINT+(FACE-JOINT)*face(x,y))),0,255],i);continue}
  const du=(h(x+1,y)-h(x-1,y))/(2*step),dv=(h(x,y+1)-h(x,y-1))/(2*step),l=Math.hypot(du,dv,1);
  data.set([-du/l,-dv/l,1/l].map(n=>Math.round(127.5+127.5*n)).concat(255),i);
 }
 const map=new T.DataTexture(data,SIZE,SIZE,T.RGBAFormat);map.name=name;map.colorSpace=T.NoColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(...repeat);map.magFilter=T.LinearFilter;
 map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
 map.userData.shared=true;return map;
}
// A room's painting holds 8 by 8 tiles; the courtyard's 4 by 4, laid 7 by 1.5 times.
const LAID={tile:[1.5,'room-tile',[8,8]],court:[2,'court-tile',[28,6]]};
const made=new Map();
function laid(kind,rough){const key=(rough?'rough-':'relief-')+LAID[kind][1];
 if(!made.has(key))made.set(key,jointMap(rough,LAID[kind][0],key,LAID[kind][2]));return made.get(key)}
export const reliefMap=kind=>laid(kind,false),roughMap=kind=>laid(kind,true);
// Which of them belong to a painted map; null for a pattern that lies level.
const laidKind=map=>map?.userData.pattern?.startsWith('eight-point')?'tile':map?.name==='courtyard-stone'?'court':null;
export function reliefFor(map){const kind=laidKind(map);return kind&&reliefMap(kind)}
export function roughFor(map){const kind=laidKind(map);return kind&&roughMap(kind)}
