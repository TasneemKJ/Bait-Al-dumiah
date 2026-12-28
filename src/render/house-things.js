// The small things of the house that belong to no story (three blind players, 2026-12-24: jars, basket, hoop and
// flowers were touched for a clue and gave no sign). Each is built in its own group that turns about its foot, or its
// nail; a touch rocks it once and it comes to rest. Numbers: MOTION.md §"A touched thing".
import * as T from 'three';
import {ROOMS,HOUSE_THINGS} from '../content.js';
import {batch} from './primitives.js';
import {hanging} from './hanging.js';

export const NUDGE=Object.freeze({seconds:1.1,rate:15,decay:4.2,delay:.07});
// One rock that dies away: 0 at the touch, 0 at the end, never past its first swing.
export function nudgeAt(t){
 if(!(t>0)||t>=NUDGE.seconds)return 0;
 return Math.sin(t*NUDGE.rate)*Math.exp(-t*NUDGE.decay)*(1-t/NUDGE.seconds);
}
// Parts keep the room's own coordinates; the group turns about `foot`.
export function thing(parent,id,foot,build){
 const root=new T.Group(),parts=new T.Group();root.position.fromArray(foot);
 parts.position.fromArray(foot).multiplyScalar(-1);root.add(parts);parent.add(root);build(parts);batch(parts);
 root.userData={thing:id,noBatch:true,rest:foot[1]};return root;
}
export function createHouseThings(root){
 const parts=new Map(HOUSE_THINGS.map(x=>[x.id,[]])),touched=new Map();
 root.traverse(o=>{if(o.userData.thing)parts.get(o.userData.thing)?.push(o)});
 const hidden=new T.MeshBasicMaterial({visible:false}),geometry=new T.BoxGeometry(1,1,1);
 const targets=HOUSE_THINGS.map(x=>{const r=ROOMS.find(q=>q.id===x.room),hit=new T.Mesh(geometry,hidden);
  hit.position.set(r.x+x.position[0],r.y+x.position[1],x.position[2]);hit.scale.fromArray(x.size);
  hit.name='thing:'+x.id;hit.userData={thing:x.id,room:x.room};root.add(hit);return hit});
 // What hangs swings: a thing on its nail when it is touched, a cage or a mobile when a doll is set down in its room.
 const swings=new Map(),swingOf=(o,length)=>{if(!swings.has(o))swings.set(o,hanging(length));return swings.get(o)};
 let clock=0;
 return {targets,parts,
  nudge(id){const x=HOUSE_THINGS.find(q=>q.id===id);if(!x)return false;
   if(x.hangs)for(const o of parts.get(id))swingOf(o,x.hangs).push(x.swing);else touched.set(id,clock);return true},
  setDown(room){root.traverse(o=>{const h=o.userData.hangs;if(h?.room===room)swingOf(o,h.length).push(h.swing)})},
  update(state,dt){
   if(Number.isFinite(dt))clock+=Math.max(0,dt);
   for(const [o,s] of swings)o.rotation.z=s.update(Number.isFinite(dt)?Math.max(0,dt):0,state.settings.reducedMotion);
   for(const [id,at] of touched){const x=HOUSE_THINGS.find(q=>q.id===id),list=parts.get(id);let moving=false;
    list.forEach((o,i)=>{const t=clock-at-i*NUDGE.delay,k=state.settings.reducedMotion?0:nudgeAt(t);
     o.rotation.z=k*x.swing;o.position.y=o.userData.rest+Math.abs(k)*(x.hop??0);if(t<NUDGE.seconds)moving=true});
    if(!moving)touched.delete(id)}
  }};
}
