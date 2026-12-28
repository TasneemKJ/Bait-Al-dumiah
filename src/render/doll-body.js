import * as T from 'three';
import {dollModel} from './doll-models.js';
import {dollStuff,isSoft} from './doll-materials.js';
import {SHOULDER,UPPER,FORE,FORES,ARM_REST,LEG_X,HIP,KNEE,WAIST,NECK} from './doll-measures.js';

// Hangs the parts Blender made on the joints the game moves. Every part lies about its own pivot, hanging straight.
const group=(parent,name,x,y,z)=>{const g=new T.Group();g.name=name;g.userData.noBatch=true;g.position.set(x,y,z);
 parent.add(g);return g};
// The wool below casts for the hairs, the cloth for its stitches (a sock is all thread); a bead lies in its socket.
const UNSHADED=new Set(['strand','EyeL','EyeR']),casts=(node,stuff)=>!isSoft(stuff)&&!UNSHADED.has(stuff)&&
 (stuff!=='thread'||node.endsWith('Shin'));
function fill(parent,id,node){
 const found=dollModel(id).parts.filter(p=>p.node===node);
 return found.map(({stuff,geometry})=>{const light=isSoft(stuff),
   mesh=new T.Mesh(geometry,dollStuff(node==='HairStrands'&&stuff==='strand'?'crown':stuff,id));
  mesh.name=node+':'+stuff;
  mesh.castShadow=casts(node,stuff);mesh.receiveShadow=!light&&!stuff.startsWith('Eye');
  if(light)mesh.renderOrder=1;parent.add(mesh);return mesh});
}
const at=(id,node)=>dollModel(id).nodes[node].at;

function arm(body,id,sign){
 const side=sign>0?'Left':'Right',upper=group(body,'upper-arm',sign*SHOULDER[0],SHOULDER[1],SHOULDER[2]);
 fill(upper,id,side+'Arm');const fore=upper.forearm=group(upper,'articulated-forearm',0,-UPPER,0);
 fill(fore,id,side+'Forearm');
 upper.hand=group(fore,'articulated-hand',0,-(FORES[id]??FORE),.010);fill(upper.hand,id,side+'Hand');
 upper.rotation.z=sign*ARM_REST;return upper;
}
// Only the points that can touch the floor: the walk looks at them in every frame (groundWalkingFeet).
const soles=new WeakMap();
function sole(shoe){
 const g=shoe.geometry;if(!soles.has(g)){const p=g.attributes.position,low=g.boundingBox.min.y+.02,keep=[];
  for(let i=0;i<p.count;i++)if(p.getY(i)<low)keep.push(p.getX(i),p.getY(i),p.getZ(i));
  soles.set(g,new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(keep,3)))}
 const o=new T.Object3D();o.name='sole';o.geometry=soles.get(g);return o;
}
function leg(body,id,sign){
 const side=sign>0?'Left':'Right',root=group(body,'articulated-leg',sign*LEG_X,HIP,0);
 fill(root,id,side+'Leg');root.shin=group(root,'articulated-shin',0,KNEE-HIP,0);root.foot=group(root.shin,'shoe',0,0,0);
 const parts=fill(root.foot,id,side+'Shin');root.foot.sole=sole(parts.find(m=>m.name.endsWith('leather')));
 root.foot.add(root.foot.sole);return root;
}
function hair(head,id){
 const from=at(id,'Hair'),root=group(head,'wool-hair',from[0],from[1]-NECK,from[2]),tails=[];
 for(const node of ['Hair','HairStrands','HairSoft'])fill(root,id,node);
 for(const side of ['R','L']){const node='Plait'+side;if(!dollModel(id).nodes[node])continue;const p=at(id,node);
  const tail=group(root,'lina-plait',p[0]-from[0],p[1]-from[1],p[2]-from[2]);tails.push(tail);
  for(const part of [node,node+'Strands',node+'Soft'])fill(tail,id,part)}
 return {root,tails};
}
export function createBody(body,id){
 const legs=[-1,1].map(s=>leg(body,id,s)),torso=group(body,'torso',0,WAIST,0);fill(torso,id,'Torso');
 const boy=id==='sami',garments=group(torso,boy?'overalls':'gathered-dress',0,0,0);
 fill(garments,id,boy?'Overalls':'Dress');
 const arms=[-1,1].map(s=>arm(body,id,s)),head=group(body,'doll-head',0,NECK,0),face=fill(head,id,'Head');
 const eyes=['EyeR','EyeL'].map(node=>{const p=at(id,node),e=group(head,'portrait-eye',p[0],p[1]-NECK,p[2]);
  [e.iris]=fill(e,id,node);e.iris.name='bead-eye';return e});
 const hairStyle=hair(head,id);let spectacles=null;
 if(boy){const p=at(id,'Glasses');spectacles={root:group(head,'fitted-spectacles',p[0],p[1]-NECK,p[2])};
  fill(spectacles.root,id,'Glasses')}
 return {torso,garments,skirt:boy?null:garments,arms,legs,head,face,eyes,hairStyle,spectacles};
}
