import * as T from 'three';
import {HEAD_AT,NECK} from './doll-measures.js';

// The dolls are made in Blender (scripts/dolls/build_dolls.py --game) and come as one small JSON each beside a handful
// of shared pictures, all in public/dolls. They are read once, before the house is built: main.js waits for them.
export const WHO=['lina','noor','sami'];
export const PICTURES=['linen','linen-relief','wool','wool-relief','leather','leather-relief','lace','down','halo',
 'flyaway','eyel','eyer',...WHO.map(id=>'face-'+id)];
const models=new Map(),pictures=new Map();
const bytes=text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0));
const whole=text=>new Uint16Array(bytes(text).buffer),signed=text=>new Int8Array(bytes(text).buffer);
// How thin the bisque is at a place on the face: most at the tip of the nose, then the cheeks and the chin.
const near=(x,y,sx,sy)=>Math.exp(-((x/sx)**2)-((y/sy)**2));
function thinness(at,lift=0){
 const out=new Float32Array(at.length/3);
 for(let i=0;i<out.length;i++){const x=Math.abs(at[i*3]),y=at[i*3+1]+NECK-HEAD_AT[1]-lift;
  out[i]=at[i*3+2]<.01?.12:Math.min(1,.12+.42*near(x,y+.107,.022,.020)+.66*near(x-.104,y+.135,.052,.050)+
   .34*near(x,y+.205,.040,.022))}
 return out;
}
// One part: whole numbers back into house units. Its shapes (blink, smile, brow) are steps from rest.
export function partGeometry(part){
 const g=new T.BufferGeometry(),n=part.count;
 const set=(name,data,size)=>g.setAttribute(name,new T.BufferAttribute(data,size));
 const at=Float32Array.from(whole(part.at),(v,i)=>part.low[i%3]+v/65535*part.size[i%3]);set('position',at,3);
 set('normal',Float32Array.from(signed(part.normal),v=>v/127),3);
 set('uv',part.uv?Float32Array.from(whole(part.uv),v=>v/65535*part.tile):new Float32Array(n*2),2);
 set('color',Float32Array.from(bytes(part.dye),v=>(v/255)**2.2),3);
 g.setIndex(new T.BufferAttribute(whole(part.index),1));
 if(part.stuff==='face')set('aThin',thinness(at,part.lift),1);
 const shapes=Object.entries(part.shapes??{});
 if(shapes.length){g.morphTargetsRelative=true;g.morphAttributes.position=shapes.map(([name,{most,step}])=>{
  const a=new T.BufferAttribute(Float32Array.from(signed(step),v=>v/127*most),3);a.name=name;return a})}
 g.computeBoundingBox();g.computeBoundingSphere();g.userData.shared=true;return g;
}
const read=async name=>{const r=await fetch(`./dolls/${name}.json`);if(!r.ok)throw new Error('doll not found: '+name);
 return r.json()};
const look=name=>new T.TextureLoader().loadAsync(`./dolls/${name}.webp`);
export async function loadDolls({json=read,picture=look}={}){
 const [made,seen]=await Promise.all([Promise.all(WHO.map(json)),Promise.all(PICTURES.map(picture))]);
 seen.forEach((map,i)=>{const name=PICTURES[i];map.name=name;map.userData.shared=true;map.anisotropy=4;
  map.colorSpace=name.endsWith('relief')?T.NoColorSpace:T.SRGBColorSpace;
  if(/^(linen|wool|leather|lace)/.test(name))map.wrapS=map.wrapT=T.RepeatWrapping;pictures.set(name,map)});
 made.forEach((data,i)=>models.set(WHO[i],{nodes:data.nodes,
  parts:data.parts.map(p=>({node:p.node,stuff:p.stuff,geometry:partGeometry(p)}))}));
}
export const dollPicture=name=>pictures.get(name)??null;
export function dollModel(id){
 if(!models.has(id))throw new Error('The dolls were not read before the house was built: '+id);return models.get(id);
}
