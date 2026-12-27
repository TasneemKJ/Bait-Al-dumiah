import * as T from 'three';
import {dollPicture} from './doll-models.js';
import {letThrough} from './translucent.js';

// The stuffs the dolls are made of, as scripts/dolls/build_dolls.py paints them: every colour lies in the vertices or
// in a picture, so each stuff is one material for all three. Bisque lets light through (translucent.js).
const made=new Map();
const relief=(name,much)=>({normalMap:dollPicture(name+'-relief'),normalScale:new T.Vector2(much,much)});
const soft={transparent:true,depthWrite:false};
const WAYS={
 bisque:()=>({roughness:.8}),
 ear:()=>({roughness:.85,specularIntensity:.1}),
 shade:()=>({roughness:1,specularIntensity:0}),
 linen:()=>({map:dollPicture('linen'),...relief('linen',.7),roughness:.96,side:T.DoubleSide}),
 wool:()=>({map:dollPicture('wool'),...relief('wool',.7),roughness:.74,specularIntensity:.32,
  sheen:1,sheenColor:new T.Color(.055,.030,.020),sheenRoughness:.5}),
 strand:()=>({roughness:.6,specularIntensity:.32}),
 down:()=>({map:dollPicture('down'),roughness:.95,specularIntensity:.32,...soft}),
 halo:()=>({map:dollPicture('halo'),roughness:1,specularIntensity:.32,...soft}),
 flyaway:()=>({map:dollPicture('flyaway'),roughness:1,side:T.DoubleSide,...soft}),
 lace:()=>({map:dollPicture('lace'),roughness:.95,alphaTest:.5,side:T.DoubleSide}),
 thread:()=>({roughness:.72}),
 leather:()=>({map:dollPicture('leather'),...relief('leather',.8),roughness:.58}),
 brass:()=>({roughness:.30,metalness:1}),
};
const eye=name=>()=>({map:dollPicture(name),roughness:.34,specularIntensity:.24});
WAYS.EyeL=eye('eyel');WAYS.EyeR=eye('eyer');
for(const id of ['lina','noor','sami'])WAYS['face-'+id]=()=>({map:dollPicture('face-'+id),
 roughness:.8,sheen:.2,sheenRoughness:.72,sheenColor:new T.Color(1,.93,.86)});
const THROUGH={bisque:'limb',ear:'ear'};
export const isSoft=stuff=>['down','halo','flyaway'].includes(stuff);
// The pale haze of a room does not lie over the dolls (fog: false).
export function dollStuff(stuff,id){
 const key=stuff==='face'?'face-'+id:stuff==='ear'?'ear-'+id:stuff;if(made.has(key))return made.get(key);
 const way=WAYS[key]??WAYS[stuff];if(!way)throw new Error('no such stuff: '+stuff);
 const m=new T.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,fog:false,...way()});
 if(stuff==='ear')m.map=dollPicture('face-'+id);
 m.name='doll-'+key;m.userData.shared=true;const kind=stuff==='face'?'face':THROUGH[stuff];if(kind)letThrough(m,kind);
 made.set(key,m);return m;
}
