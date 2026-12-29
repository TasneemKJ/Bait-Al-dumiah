import {Vector3,Plane} from 'three';
import {ROOMS} from '../content.js';
import {bindAll} from '../event-bindings.js';

// A finger is wider than a doll's teacup (2026-11-14, owner: "most things are not tappable"):
// a tap that misses every target takes the nearest one whose centre is within slop CSS px on screen.
const at=new Vector3();
export const HAND_SLOP=60;
export function nearestTarget(targets,camera,rect,x,y,slop=36){
 let best=null,bestD=slop*slop;
 for(const target of targets){
  if(!target.userData||!Object.keys(target.userData).length)continue;
  target.getWorldPosition(at).project(camera);
  if(at.z<-1||at.z>1)continue;
  const dx=rect.left+(at.x+1)/2*rect.width-x,dy=rect.top+(1-at.y)/2*rect.height-y,d=dx*dx+dy*dy;
  if(d<bestD){bestD=d;best=target}
 }
 return best;
}

// A small thing that lies inside a larger one's touch volume (the bear on the bed, a spool in the tin) answers first.
export const firstHit=hits=>(hits.find(h=>h.object.userData.inner)??hits[0])?.object??null;

// The room whose open front a ray crosses (the house's facade plane), or null outside the house.
const facade=new Plane(),crossing=new Vector3(),normal=new Vector3(0,0,1);
export function roomUnder(ray,house){
 const origin=house.root.getWorldPosition(new Vector3());
 facade.setFromNormalAndCoplanarPoint(normal,origin.setZ(origin.z+1.9));
 if(!ray.ray.intersectPlane(facade,crossing))return null;house.root.worldToLocal(crossing);
 return ROOMS.find(r=>Math.abs(crossing.x-r.x)<2.3&&crossing.y>=r.y&&crossing.y<r.y+3.2)?.id??null;
}
// In a room, a touch on the veiled room beside it goes there. It used to open things through the veil, or make the
// doll here wave, and four strangers went out to the whole house for every room (blind play, 2026-12-28).
// A thing in the hand is still given to whoever is touched, and a close look keeps the touch.
export function nextDoor({focused,looking,holding,under,hitRoom}){
 return focused&&!looking&&under&&under!==focused&&hitRoom!==focused&&!(holding&&hitRoom)?{roomTap:under}:null;
}
const standsIn=(o,house)=>{o.getWorldPosition(at);house.root.worldToLocal(at);
 return ROOMS.find(r=>Math.abs(at.x-r.x)<2.4&&at.y>=r.y-.1&&at.y<r.y+3.1)?.id??null};
// Touch and pointer input on the canvas: taps pick residents, objects, the ghost or a placement slot.
// The music box key's two gestures (src/render/music-boxes.js): a drag that carries the key to another room, and
// a circle of the finger round a box that winds it. Both hold the camera still while the finger is down.
const TAU=Math.PI*2,wrap=a=>a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a;
function screenOf(point,camera,rect){point.project(camera);
 return {x:rect.left+(point.x+1)/2*rect.width,y:rect.top+(1-point.y)/2*rect.height}}
function musicGestures(w,onPick,cast){
 const {st,canvas,camera,controls,musicBoxes,house}=w;let g=null;
 const release=()=>{if(g?.controls!==undefined)controls.enabled=g.controls;musicBoxes.hold(false);g=null};
 return {
  down(e){const m=st.music;if(g||!m||st.placement||st.lost||!controls.enabled)return false;
   const hit=cast(e,musicBoxes.targets)?.userData;if(!hit)return false;
   if(hit.musicKey)g={kind:'key',x:e.clientX,y:e.clientY,moved:false,controls:controls.enabled};
   else if(hit.musicBox&&m.open&&m.key===hit.room){const c=screenOf(musicBoxes.point('box',hit.musicBox),camera,
    canvas.getBoundingClientRect());g={kind:'wind',doll:hit.musicBox,c,a:Math.atan2(e.clientY-c.y,e.clientX-c.x),
    total:0,best:0,controls:controls.enabled}}
   if(g)controls.enabled=false;return Boolean(g)},
  move(e){if(!g)return;
   if(g.kind==='key'){if(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>10){g.moved=true;musicBoxes.hold(true)}
    return}
   const a=Math.atan2(e.clientY-g.c.y,e.clientX-g.c.x),d=wrap(a-g.a);g.a=a;if(Math.abs(d)>Math.PI/2)return;
   g.total+=d;const best=Math.abs(g.total)/TAU;
   if(best>g.best+.02){onPick({wind:{doll:g.doll,turns:best-g.best}});g.best=best}},
  // True when the gesture used the touch, so it is not also a tap.
  up(e){if(!g)return false;const used=g.kind==='key'?g.moved:g.best>=.05;
   if(g.kind==='key'&&g.moved){const box=cast(e,musicBoxes.targets.filter(x=>x.userData.musicBox))?.userData;
    const room=box?.room??roomUnder(cast.ray(e),house);if(room)onPick({keyTo:room})}
   release();return used},
  cancel:release,
 };
}
// A finger that goes down on a doll and moves lifts her (doll-carry.js). The camera holds still meanwhile; let go over
// a room, she goes there; anywhere else, or if the touch is broken off, she goes back. So she does when a second finger
// makes it a pinch, and when a sheet or a pause locks the camera.
const PICK_UP=12;
function dollCarry(w,onPick,cast){
 const {st,controls,residents,house}=w;let g=null;
 const local=e=>{const {origin,direction}=cast.ray(e).ray;
  return {origin:house.root.worldToLocal(origin.clone()),direction:direction.clone()}};
 const locked=()=>st.requestedEnabled===false||Boolean(w.working?.());
 const drop=()=>{if(g.lifted&&!g.dropped)residents.release();g.dropped=true};
 const end=()=>{if(!g)return false;const {lifted}=g;drop();controls.enabled=g.controls&&!locked();
  g=null;return lifted};
 return {
  down(e){if(g||st.placement||st.lost||st.holding||!controls.enabled)return;
   const id=cast(e,residents.targets)?.userData.doll;if(!id)return;
   g={id,pointer:e.pointerId,x:e.clientX,y:e.clientY,ray:local(e),lifted:false,controls:controls.enabled};
   controls.enabled=false},
  // Before the camera hears of a second finger: not lifted yet, both are the camera's; lifted, she is let go.
  second(){if(g?.lifted)drop();else end()},
  move(e){if(!g||e.pointerId!==g.pointer)return;controls.enabled=false;if(locked())drop();if(g.dropped)return;
   if(!g.lifted&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>PICK_UP){
    if(residents.grab(g.id,g.ray))g.lifted=true;else return void end()}
   if(g.lifted)residents.carryTo(local(e))},
  // True when the touch carried her, so it is not also a tap.
  up(e){if(!g||e.pointerId!==g.pointer)return false;const {id}=g,kept=g.lifted&&!g.dropped&&!locked();
   const room=kept&&roomUnder(cast.ray(e),house),carried=end();if(room)onPick({dollTo:{id,room}});return carried},
  cancel:end,
 };
}
// With a thing in the hand: the whole house opens the room under the finger; in a room, a lit spot takes the thing and
// a neighbour opens. No touch on the house is thrown away.
export function placingPick({focused,room,near}){
 if(focused&&near?.room===focused)return {slot:near};
 return room&&room!==focused?{roomTap:room}:null;
}
export const withFullHand=(targets,{holding,answers})=>holding?targets.filter(o=>o.userData.thing===answers):targets;
// By day no box catches a touch on the whole house. While a thing is searched for none does at all: the box by the bed
// answered for the paw print beside it (blind play, 2026-12-29).
export const musicTouch=(targets,{whole,open,seeking})=>seeking||whole&&!open?[]:targets;
export function bindScenePointers(w,{onPick,onError}){
 const {st,canvas,camera,controls,ray,mouse,residents,objects,ghost,slots,tapGesture,scenePointers,mischief,house,
   musicBoxes,courtyard,lanterns,things}=w;
 const aim=e=>{const rect=canvas.getBoundingClientRect();
  mouse.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(mouse,camera);
  return ray};
 const cast=(e,targets)=>firstHit(aim(e).intersectObjects(targets,false));cast.ray=aim;
 const music=musicGestures(w,onPick,cast),carry=dollCarry(w,onPick,cast);
 const pointerup=e=>{
  scenePointers.delete(e.pointerId);
  if(music.up(e)||carry.up(e)){tapGesture.cancel();return}
  if(!tapGesture.up(e)||!controls.enabled||st.lost)return;
  const rect=canvas.getBoundingClientRect();aim(e);
  if(st.placement){const shown=slots.targets.filter(o=>o.visible);
   const near=firstHit(ray.intersectObjects(shown,false))??nearestTarget(shown,camera,rect,e.clientX,e.clientY,64);
   const pick=placingPick({focused:st.focusedRoom,room:roomUnder(aim(e),house),near:near?.userData.slot});
   if(pick)onPick(pick);return}
  const whole=!st.focusedRoom&&!st.focusedDoll;
  const targets=[...residents.targets,...objects.targets,...mischief.targets,
    ...musicTouch(musicBoxes.targets,{whole,open:st.music?.open,seeking:st.seeking}),
    ...(courtyard?[courtyard.doorHit,courtyard.fountainHit]:[]),...(ghost.root.visible?[ghost.hit]:[])];
  // With a full hand the finger is meant for a doll or a place, so it reaches further and passes over the small things.
  // The one that has something to say about what is sought still answers (blind play, 2026-12-28).
  const small=withFullHand(things?.targets??[],st);
  const exact=firstHit(ray.intersectObjects([...targets,...(lanterns?.targets??[])],false))??
   firstHit(ray.intersectObjects(small,false));
  const hit=exact??nearestTarget([...targets,...small],camera,rect,e.clientX,e.clientY,st.holding?HAND_SLOP:36);
  // On the whole house a prop is a few pixels wide, so a touch on or near one opens its room first
  // (iOS QA: a near touch snapped to the basin and the room never opened); in the room it selects.
  // Residents and the ghost still answer at once. A touch that hits nothing opens the room under it.
  const beside=nextDoor({focused:st.focusedRoom,looking:st.lean,holding:st.holding,under:roomUnder(ray,house),
   hitRoom:hit&&standsIn(hit,house)});if(beside)return onPick(beside);
  if(hit&&!(whole&&(hit.userData.object||hit.userData.thing)))onPick(hit.userData);
  else if(whole){const room=roomUnder(ray,house);
   if(room)onPick({roomTap:room});else if(hit)onPick(hit.userData)}
  // Inside a room a touch on a bare wall or floor still gets an answer: whoever lives there looks up.
  else if(!hit&&st.focusedRoom)onPick({roomTouch:st.focusedRoom})
 };
 const cancel=()=>{scenePointers.clear();tapGesture.cancel();music.cancel();carry.cancel()};
 return bindAll([
  [canvas,'pointerdown',()=>{if(scenePointers.size)carry.second()},true],
  [canvas,'pointerdown',e=>{scenePointers.add(e.pointerId);tapGesture.down(e);
   if(scenePointers.size===1&&!music.down(e))carry.down(e)},false],
  [canvas,'pointermove',e=>{tapGesture.move(e);music.move(e);carry.move(e)},false],[canvas,'pointerup',pointerup,false],
    [canvas,'pointercancel',cancel,false],
  [canvas,'webglcontextlost',e=>{e.preventDefault();st.lost=true;onError('context')},false],
 ]);
}
