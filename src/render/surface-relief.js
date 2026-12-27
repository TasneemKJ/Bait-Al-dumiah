import * as T from 'three';

// Normal maps for the laid tiles (owner, 2026-12-27: normal mapping). Only the joints are cut in: the pattern of a
// cement tile is colour, level with its face, and a rug's is dyed wool. Carved stars and raised rug borders were
// tried the same day, and a blind judge called them stamped plastic. Worked out once, from the painters' own measures
// (paintTile in textiles.js, floorMap in levantine-setting.js), so a joint falls where it is painted.
const SIZE=128,UNITS=64,DEPTH=1.8; // one tile a map, 64 units a side
const rise=d=>{const t=Math.max(0,Math.min(1,d/1.7*.5+.5));return t*t*(3-2*t)};
// Rounded shoulders fall from the face of the tile into a joint `gap` units wide on each side.
function jointMap(gap,name,repeat){
 const step=UNITS/SIZE,data=new Uint8Array(SIZE*SIZE*4),h=(x,y)=>{
  const a=((x+SIZE)%SIZE+.5)*step,b=((y+SIZE)%SIZE+.5)*step;
  return DEPTH*rise(Math.min(a,b,UNITS-a,UNITS-b)-gap-1.4)};
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
  const du=(h(x+1,y)-h(x-1,y))/(2*step),dv=(h(x,y+1)-h(x,y-1))/(2*step),l=Math.hypot(du,dv,1);
  data.set([-du/l,-dv/l,1/l].map(n=>Math.round(127.5+127.5*n)).concat(255),(y*SIZE+x)*4);
 }
 const map=new T.DataTexture(data,SIZE,SIZE,T.RGBAFormat);map.name=name;map.colorSpace=T.NoColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(...repeat);map.magFilter=T.LinearFilter;
 map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
 map.userData.shared=true;return map;
}
// A room's painting holds 8 by 8 tiles; the courtyard's 4 by 4, laid 7 by 1.5 times.
const MAKE={tile:()=>jointMap(1.5,'relief-room-tile',[8,8]),court:()=>jointMap(2,'relief-court-tile',[28,6])};
const made=new Map();
export function reliefMap(kind){if(!made.has(kind))made.set(kind,MAKE[kind]());return made.get(kind)}
// Which relief belongs to a painted map; null for a pattern that lies level.
export function reliefFor(map){
 if(map?.userData.pattern?.startsWith('eight-point'))return reliefMap('tile');
 return map?.name==='courtyard-stone'?reliefMap('court'):null;
}
