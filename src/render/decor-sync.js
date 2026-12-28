import * as T from 'three';
import {ROOMS,SLOTS} from '../content.js';
import {standsAt} from './placement-preview.js';
import {slotTaken} from '../simulation.js';
import {makeFurniture} from './house.js';
import {softTexture} from './textiles.js';
import {poolOpacity} from './lamp-pool.js';
import {handmade} from './surface-noise.js';
import {compactStatic} from './batching.js';
import {BEHIND} from './translucent.js';

// Slot markers shown while placing or moving a keepsake: a visible ring and an
// invisible larger disk that takes the touch.
export function createSlotMarkers(root){
 const targets=[];
 const group=new T.Group();group.name='slot-marks';root.add(group);
 for(const room of ROOMS)for(let i=0;i<SLOTS.length;i++){
  const slot=SLOTS[i],material=new T.MeshBasicMaterial({map:softTexture(),color:0xffe0a0,
    transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending});
  // A pool of warm light on the floor, as wide as the thing that will stand in it; a thin ring keeps its edge by day.
  const mesh=new T.Mesh(new T.PlaneGeometry(1.5,1.5),material);
  const edge=new T.Mesh(new T.RingGeometry(.40,.43,40),new T.MeshBasicMaterial({color:0xfff3d2,transparent:true,
    opacity:.9,depthWrite:false,side:T.DoubleSide}));edge.position.z=.004;mesh.add(edge);mesh.rotation.x=-Math.PI/2;
  mesh.position.set(room.x+slot.x,room.y+.14,slot.z);mesh.userData.slot={room:room.id,slot:i};
  const disk=new T.Mesh(new T.CircleGeometry(.55,20),
    new T.MeshBasicMaterial({visible:false}));disk.rotation.x=-Math.PI/2;
  disk.position.copy(mesh.position);disk.userData.slot={room:room.id,slot:i};group.add(mesh,disk);targets.push(disk);
 }
 group.visible=false;
 const free=(state,hiddenId)=>o=>{o.visible=!slotTaken(state,o.userData.slot.room,o.userData.slot.slot,hiddenId)};
 return {
  targets,
  setActive(on){group.visible=Boolean(on)},
  // Only empty slots stay offered; the keepsake being moved frees its own slot.
  refresh(state,hiddenId){targets.forEach(free(state,hiddenId));group.children.forEach(free(state,hiddenId))},
 };
}

// A lamp the player owns can be put out, so its shade has a light of its own.
function ownShade(lamp){
 const shade=lamp.getObjectByName('pleated-lampshade'),m=shade.material=shade.material.clone();
 m.userData.lamp={value:new T.Vector3()};return m;
}
// Mirrors state.decor as furniture meshes: adds new pieces, animates used ones, disposes removed ones.
// A keepsake moves as one, so it is joined: one draw for each of its paints (a plant's 17 pieces are 6).
export function createDecorSync(root){
 const decor=new Map();
 return {
  items:decor,
  add(state){
   for(const d of state.decor)if(!decor.has(d.id)){const obj=makeFurniture(d.item),
     room=ROOMS.find(r=>r.id===d.room),slot=SLOTS[d.slot];
   obj.position.set(room.x+slot.x,room.y+standsAt(room),slot.z);obj.userData.bornAt=state.elapsed>0?state.elapsed:-1;
   if(d.item==='lamp'){const light=new T.PointLight(0xffc07a,0,3.4,2);
   light.name='owned-keepsake-light';light.position.set(0,1.05,0);light.castShadow=false;obj.add(light);
   obj.userData.ownedLight=light;obj.userData.shade=ownShade(obj)}
   compactStatic(obj);handmade(obj);root.add(obj);decor.set(d.id,obj)}
  },
  place(state,{reducedMotion,nightMix,hiddenId}){
   for(const d of state.decor){const obj=decor.get(d.id),
     room=ROOMS.find(r=>r.id===d.room),slot=SLOTS[d.slot],recent=state.elapsed-(d.lastUse??-10)<5,
     phase=Math.max(0,state.elapsed-(d.lastUse??-10)),age=obj.userData.bornAt>0?state.elapsed-obj.userData.bornAt:1,
     settle=!reducedMotion&&age>=0&&age<.35?.86+.14*(1-(1-age/.35)**2):1;
   obj.position.set(room.x+slot.x,room.y+standsAt(room),slot.z);
   obj.scale.setScalar((d.item==='plant'&&d.tendedDay===state.day?1.08:1)*settle);
   obj.rotation.y=(d.rotation??0)*Math.PI/2+(d.item==='musicbox'&&recent?(reducedMotion ? .14 : phase*2.4):0);
   obj.rotation.z=d.item==='mobile'&&recent?(reducedMotion ? .06 : Math.sin(phase*5)*.12):0;
   if(obj.userData.ownedLight){
   obj.userData.shade.userData.lamp.value.copy(BEHIND.lamp.value).multiplyScalar(Number(d.active));
   obj.userData.ownedLight.intensity=d.active?(.25+nightMix*2.15):0;
   if(obj.userData.pool)obj.userData.pool.material.opacity=poolOpacity(d.active?.2+nightMix*.8:0)}
   obj.visible=d.id!==hiddenId}
  },
  prune(state){
   for(const [id,obj] of decor)if(!state.decor.some(d=>d.id===id)){obj.removeFromParent();obj.userData.shade?.dispose();
   obj.traverse(o=>{const own=o.material?.map&&!o.material.userData.shared;
   if(own){o.material.map.dispose();o.material.dispose()}
   if(own||o.bakedParts||o.geometry?.attributes.aPart)o.geometry?.dispose()});decor.delete(id)}
  },
 };
}
