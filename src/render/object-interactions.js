import * as T from 'three';
import {INTERACTIVE_PROPS,ROOMS,SLOTS} from '../content.js';
import {storyStatus,storyPointing,storyPicks,clothAtHand} from '../simulation.js';
import {BEAR_TORN,BEAR_HOME} from './story-props.js';
import {CLOSE_UP,createPickTargets,opensFront} from './sign-props.js';
import {softTexture} from './textiles.js';
import {buildDropTargetCue,updateDropTargetCue} from './drop-target-cue.js';

// Simple invisible authored volumes survive static art batching; they never
// intercept input outside the canvas and never change the simulation.
function makeRing(inner,outer,color,opacity,parent,name){
 const m=new T.Mesh(new T.RingGeometry(inner,outer,36),new T.MeshBasicMaterial({color,transparent:true,
   opacity,side:T.DoubleSide,depthWrite:false}));
 m.rotation.x=-Math.PI/2;if(name)m.name=name;parent.add(m);return m;
}
// The bear's touch volume follows it: torn on the quilt, in the player's hand (none), or home by the pillow.
function syncStoryTargets(state,selected,picks,bear){
 const st=storyStatus(state),first=st.index===0,room=ROOMS.find(r=>r.id==='bedroom'),at=first?BEAR_TORN:BEAR_HOME;
 const open=storyPicks(state)?.key;picks.update(open===selected?open:null);picks.cloth=clothAtHand(state);
 bear.visible=!(first&&st.step===2);bear.position.set(room.x+at[0],room.y+at[1]+(first?.225:.09),at[2]-(first?0:.18));
}
// The bookcase stands before the cabinet from the house's usual side; it is looked at from the other.
const EYES={'prop:music-cabinet':[-9,5.6,20]};
// What the camera fills the picture with: the open place itself when there is one, else the whole thing.
function closeUpOf(key,targets,picks){
 const t=targets.get(key);if(!t?.visible)return null;const own=picks.list.length&&CLOSE_UP[key];
 const c=picks.cloth&&own?.withCloth||own;
 if(!c)return {at:t.position.toArray(),size:t.scale.toArray(),opens:opensFront(key,t.position.z),
  room:t.userData.room,eye:EYES[key]};
 const r=ROOMS.find(r=>r.id===t.userData.room);
 return {at:[r.x+c.at[0],r.y+c.at[1],c.at[2]],size:c.size,fill:c.fill,room:r.id,eye:EYES[key]};
}
// The glint and ring on the object the story waits for: only once the player has asked for the answer.
function pointAtNext(state,{targets,selected,glow,nextRing,hideGuides}){
 const next=storyPointing(state)?storyStatus(state).next:null,target=next&&targets.get('prop:'+next.object);
 const showCue=Boolean(target)&&!state.paused&&!hideGuides;
 glow.visible=showCue;nextRing.visible=showCue&&selected!==('prop:'+next?.object);
 if(target){const wave=state.settings.reducedMotion?1:.5+.5*Math.sin(state.elapsed*2.4);
 glow.position.copy(target.position);glow.position.y+=target.scale.y/2+.18+wave*.06;
 glow.scale.setScalar(.44+.12*wave);glow.material.opacity=.62+.26*wave;
 nextRing.position.set(target.position.x,target.position.y-target.scale.y/2+.02,target.position.z);
 nextRing.scale.setScalar(Math.max(.55,target.scale.x+.14+wave*.1));
 nextRing.material.opacity=.42+.32*wave}
}
function projectTargets(root,targets,camera,width,height){
 root.updateWorldMatrix(true,true);
 return [...targets].map(([key,target])=>{const p=target.getWorldPosition(new T.Vector3()).project(camera);
  return {key,room:target.userData.room,x:(p.x+1)*width/2,y:(1-p.y)*height/2}});
}
export function createObjectInteractions(parent){
 const root=new T.Group();root.name='object-interactions';parent.add(root);
 const targets=new Map(),material=new T.MeshBasicMaterial({visible:false}),geometry=new T.BoxGeometry(1,1,1);
 const frame=new T.Group();frame.box=new T.Box3();frame.name='selected-object-frame';
 frame.visible=false;parent.add(frame);
 const medallion=makeRing(.44,.48,0xe9c18b,.88,frame);
 const glow=new T.Sprite(new T.SpriteMaterial({map:softTexture(),color:0xffe494,
   transparent:true,opacity:.8,depthWrite:false}));
 glow.name='object-clue-glint';glow.scale.set(.48,.48,1);parent.add(glow);
 const nextRing=makeRing(.34,.41,0xf3b85e,.75,parent,'object-clue-ring');nextRing.visible=false;
 const burst=makeRing(.22,.31,0xffe494,0,parent,'object-select-burst');burst.visible=false;
 let selected=null,burstAt=0,lastElapsed=0;const dropCue=buildDropTargetCue(T,root);
 function add(key,room,position,size){
  const r=ROOMS.find(r=>r.id===room);let target=targets.get(key);
  if(!target){target=new T.Mesh(geometry,material);target.name=key;
  target.userData.object=key;root.add(target);targets.set(key,target)}
  target.position.set(r.x+position[0],r.y+position[1],position[2]);
  target.scale.set(...size);target.userData.room=room;return target;
 }
 for(const p of INTERACTIVE_PROPS){const t=add('prop:'+p.id,p.room,p.position,p.size);t.userData.inner=Boolean(p.inner)}
 const picks=createPickTargets(root,geometry,material);
 const syncStory=state=>syncStoryTargets(state,selected,picks,targets.get('prop:noor-bear'));
 function syncDecor(state){
  const live=new Set(INTERACTIVE_PROPS.map(p=>'prop:'+p.id));
  for(const d of state.decor){const slot=SLOTS[d.slot],
    height=d.item==='rug'?.08:d.item==='mobile'?1.2:d.item==='lamp'?1.3:.85;
  live.add('decor:'+d.id);add('decor:'+d.id,d.room,[slot.x,.13+height/2,slot.z],[.9,height,.9])}
  for(const [key,target] of targets)if(!live.has(key)){target.removeFromParent();targets.delete(key)}
 }
 function clear(){selected=null;frame.visible=false}
 const shown=()=>[...targets.values()].filter(t=>t.visible);
 return {root,frame,sync(state){syncDecor(state);syncStory(state)},
  closeUp:key=>closeUpOf(key,targets,picks),
  get targets(){return [...shown(),...picks.list]},
  get selected(){return selected},
  clear,
  select(key){if(!targets.has(key))return false;selected=key;burstAt=lastElapsed;
  const t=targets.get(key);burst.position.set(t.position.x,t.position.y-t.scale.y/2+.025,t.position.z);return true},
  update(state,hideGuides=false){
   lastElapsed=state.elapsed||0;syncStory(state);
   syncDecor(state);
   if(selected&&!targets.has(selected))clear();
   if(selected){const t=targets.get(selected),half=t.scale.clone().multiplyScalar(.5),
     pulse=state.settings.reducedMotion?1:1+.04*Math.sin(lastElapsed*3.2);
   frame.box.min.copy(t.position).sub(half);
   frame.box.max.copy(t.position).add(half);frame.position.set(t.position.x,t.position.y-half.y+.012,t.position.z);
   medallion.scale.set(Math.max(.5,t.scale.x+.12)*pulse,Math.max(.5,t.scale.z+.12)*pulse,1);
   frame.visible=!opensFront(selected,t.position.z);frame.updateMatrixWorld(true)}
   if(hideGuides)frame.visible=false;
   const age=lastElapsed-burstAt;
   const showBurst=burstAt>0&&age>=0&&age<.55&&!state.settings.reducedMotion&&!hideGuides;
   burst.visible=showBurst;
   if(showBurst){const p=age/.55;burst.scale.setScalar(.8+p*1.6);burst.material.opacity=.72*(1-p)}
   pointAtNext(state,{targets,selected,glow,nextRing,hideGuides});
   updateDropTargetCue(dropCue,state,targets,hideGuides);
  },
  project:(camera,width,height)=>projectTargets(root,targets,camera,width,height),
 };
}
