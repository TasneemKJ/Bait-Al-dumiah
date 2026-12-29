import {openNear} from './lean-camera.js';
import * as T from 'three';
import {isNight,stitchStatus,musicStatus,storyStatus,answersNow} from '../simulation.js';
import {houseWaits} from '../sim-queries.js';
import {ROOMS} from '../content.js';
import {detail,pixelGovernor,duskGlow,lensKeeper,lensTop} from './visual-policy.js';
import {DOTS,clothDots} from './textile.js';
import {applyLighting,revealLampDip,revealTremorPx} from './world-lighting.js';
import {panRules} from './look-close.js';
import {setShadows} from './soft-shadow.js';
import {DEPTH} from './miniature-lens.js';
import {PHONE_PAN_WIDTH,HOUSE_PAN_MAX_X,ROOM_PAN_MAX_X,clampHorizontalPan} from './camera-motion.js';

// Looking close at the back wall opens the front of the house (lean-camera.js openNear).
const viewDir=new T.Vector3(),leanAt=new T.Vector3();
function openFront({st,camera,controls,objects,house,working},dt){
 st.near??=camera.near;const near=st.lean&&!working()?objects.closeUp(st.lean):null;
 const centre=near?.opens?house.root.localToWorld(leanAt.set(...near.at)).toArray():null;
 let goal=openNear(st.near,camera.position.toArray(),camera.getWorldDirection(viewDir).toArray(),centre,near?.size);
 // The sewing table is seen from above, through the roof edge: that edge steps aside too.
 if(st.stitchActive)
  goal=openNear(st.near,camera.position.toArray(),viewDir.toArray(),controls.target.toArray(),[0,0,0]);
 const next=st.reducedMotion?goal:T.MathUtils.damp(camera.near,goal,5,dt);
 const nails=st.frontNails??=house.root.getObjectByName('front-nails');
 if(nails)nails.visible=next<st.near+.5;
 if(Math.abs(next-camera.near)<1e-4)return;camera.near=Math.abs(next-goal)<.01?goal:next;
   camera.updateProjectionMatrix();
}
// The thing being looked at close, in its room's own x, so the dolls can step out of the picture (dolls.js).
function lookedAt({st,objects,working}){
 const close=st.lean&&!working()?objects.closeUp(st.lean):null,room=close&&ROOMS.find(r=>r.id===close.room);
 return room?{room:room.id,x:close.at[0]-room.x,half:close.size[0]*.86}:null;
}
function revealLampJuice(st,canvas,state){
 if(st.lastJournalLen===undefined)st.lastJournalLen=state.journal.length;
 if(state.journal.length>st.lastJournalLen)st.revealAt=state.elapsed;
 st.lastJournalLen=state.journal.length;
 const age=state.elapsed-(st.revealAt??-Infinity);
 const tremor=revealTremorPx(age,st.reducedMotion);
 const tx=(Math.sin(state.elapsed*47)*tremor).toFixed(2);
 const ty=(Math.cos(state.elapsed*53)*tremor*.6).toFixed(2);
 if(canvas.style)canvas.style.transform=tremor>0?`translate(${tx}px,${ty}px)`:'';
 return revealLampDip(age,st.reducedMotion);
}
function updateAndClampPhonePan(w){
 const {st,canvas,camera,controls,cameraMove,working}=w;
 const width=canvas.clientWidth,phone=width>0&&width<PHONE_PAN_WIDTH&&!working()&&!st.homeStage;
 const {pan:canPan,rotate,clamp}=panRules({phone,lean:working()?null:st.lean});
 controls.enablePan=canPan;controls.enableRotate=rotate;
 if(controls.touches)controls.touches.ONE=canPan?T.TOUCH.PAN:T.TOUCH.ROTATE;
 if(controls.mouseButtons)controls.mouseButtons.LEFT=canPan?T.MOUSE.PAN:T.MOUSE.ROTATE;
 controls.enableDamping=!working()&&!st.reducedMotion;controls.update();
 if(clamp&&!cameraMove.active&&st.panBase)clampHorizontalPan(controls.target,camera,width,
   {maxX:st.focusedRoom||camera.zoom>1.15?ROOM_PAN_MAX_X:HOUSE_PAN_MAX_X,baseY:st.panBase.y,baseZ:st.panBase.z});
}

// The small things a touch has rocked, and whether the hand is full (world-pointers.js reaches further then).
function handAndThings(w,state,dt){w.things?.update(state,dt);w.st.holding=Boolean(storyStatus(state).held);
 w.st.answers=answersNow(state)}

// One animation frame: sync every layer with the state, then draw. `w` holds the scene parts and the world's
// mutable view state.
// The table and the paper stay in play; `open` lets dusk and night into the room (home-backdrop.js).
const homeRoomOf=({st,camera,renderer,house})=>({mix:1,open:1-st.homeMix,camera,renderer,house:house?.root??house});
// Sharpness and shadows, as the player chose and the device can carry. False: nothing is drawn this frame and the last
// picture stays, because the governor asks how fast frames come without it. A resized canvas is empty, so it is drawn.
function fitDetail({st,canvas,renderer,scene,resize,lamps,sharpness},state,dt){
 const budget=detail(canvas.clientWidth,canvas.clientHeight,state.settings.quality,window.devicePixelRatio||1);
 // Another look is another picture to carry: it begins at the sharpness that worked for it last time.
 if(st.look!==budget.look){const look=st.look=budget.look;
  st.pixels=pixelGovernor({floor:budget.floor,start:sharpness?.recall(look),keep:v=>sharpness?.remember(look,v)})}
 const top=budget.pixelRatio;budget.pixelRatio=st.pixels.ratio(top,dt);
 st.keepLens??=lensKeeper();const near=lensTop(st.look,top);
 st.fine=st.keepLens(state.settings.quality,budget.pixelRatio,near,st.pixels.spent());
 const densityChanged=st.pixelRatio!==budget.pixelRatio;
 if(st.quality!==budget.level||densityChanged){st.quality=budget.level;st.pixelRatio=budget.pixelRatio;
 renderer.setPixelRatio(budget.pixelRatio);DOTS.value=clothDots(budget.pixelRatio);resize()}
 // The dolls breathe slowly: their shadows are drawn again every other frame, which is half the cost.
 st.shadeTurn=!st.shadeTurn;renderer.shadowMap.needsUpdate=st.shadeTurn||densityChanged;
 setShadows(renderer.shadowMap,scene,budget.shadows,st.look==='full');
 lamps.update(st.look==='full');
 const still=st.pixels.resting()&&dt>0&&!st.resized;st.resized=false;return !still;
}
// Behind a doll seen close it is soft. An open room is sharp to its back wall (owner, 2026-12-29), and so is all while
// the player searches a thing, works at a table or chooses a place.
export const softBehind=(st,busy)=>!busy&&!st.lean&&!st.placement&&!st.homeStage&&st.focusedDoll?DEPTH.doll:0;
const DOLL_PLANE=.88,plane=new T.Vector3();
function drawThroughLens({st,renderer,lens,camera,controls,house,working},state,dt){
 const goal=softBehind(st,working());
 st.soft=st.reducedMotion?goal:T.MathUtils.damp(st.soft??0,goal,4,dt);
 plane.set(0,0,DOLL_PLANE);house.root.localToWorld(plane);plane.set(controls.target.x,controls.target.y,plane.z);
 st.smooth??=renderer.getContextAttributes().antialias;
 // Low goes without the lens, but only where the screen smooths by itself: chosen in play, it does from the next start.
 lens.draw({on:state.settings.quality!=='low'||!st.smooth,glow:st.fine&&st.look==='full',soft:st.fine?st.soft:0,
   focus:plane.sub(camera.position).dot(camera.getWorldDirection(viewDir))});
}
// A doll seen close who goes to another room takes the camera along, once she stands there.
export function followPortrait({st,scene,residents,cameraMove,focusPose}){
 if(!st.focusedDoll){scene.userData.portraitRoom=null;return}
 const v=residents.dolls.find(d=>d.id===st.focusedDoll);if(v?.carry||v?.room===scene.userData.portraitRoom)return;
 scene.userData.portraitRoom=v?.room;cameraMove.moveTo(focusPose(),st.reducedMotion);
}
// The first frame puts everything in its place and asks for the shaders; the picture follows when they are ready.
function opening({st,warm,onDrawing}){
 if(st.warm===undefined)return 'first';if(st.warm)return 'open';
 const ready=warm.ready();if(!st.drawing&&warm.drawing()){st.drawing=true;onDrawing?.()}
 if(!ready)return 'wait';st.warm=true;return 'open';
}
export function renderFrame(w,state,dt,selected){
 const {st,canvas,renderer,scene,camera,controls,depthFog,hemi,key,fill,house,residents,
   ghost,courtyard,lanterns,details,atmosphere,roomEffects,roomFrame,
   preview,restoration,objects,storyProps,teaTable,sewingPlay,moonChimes,decorSync,slots,
     cameraMove,working,setWorkActivity}=w;
 if(st.disposed||st.lost)return;
 const door=opening(w),first=door==='first';if(door==='wait')return;
 st.reducedMotion=state.settings.reducedMotion;
 const work=state.activities.active;setWorkActivity(work?.id,work?.cups?.length<3?'near':work?.mode);
 st.stitchSections=st.stitchActive?(stitchStatus(state)?.sections??[]):[];
 // The camera is presentation, not time: a glide finishes even while a sheet pauses the game (round 7: a glide
 // caught by a sheet used to stay frozen, and the house kept reporting itself as moving).
 cameraMove.tick(dt,st.reducedMotion);
 if(!fitDetail(w,state,dt))return;
 decorSync.add(state);
 decorSync.place(state,{reducedMotion:st.reducedMotion,nightMix:st.nightMix,hiddenId:st.previewPose?.moveId});
 objects.update(state,working());
 decorSync.prune(state);slots.refresh(state,st.previewPose?.moveId);
 // Exponential interpolation is frame-rate independent; reduced motion switches instantly.
 const night=isNight(state);
 if(!st.lightingReady){st.nightMix=Number(night);st.lightingReady=true}
 else st.nightMix=state.settings.reducedMotion?Number(night):T.MathUtils.damp(st.nightMix,Number(night),2.2,dt);
 // A room's focus lamp eases like the night does, so landing in a room (or the intro clearing focus) never
 // switches its brightness in one frame.
 const focusRoom=working()?null:st.focusedRoom;st.lampFocus??={};
 for(const {id:room} of ROOMS)st.lampFocus[room]=state.settings.reducedMotion?
   Number(room===focusRoom):T.MathUtils.damp(st.lampFocus[room]??0,Number(room===focusRoom),3,dt);
 w.firstWeek.update(state,dt,st.reducedMotion);
 const lampDip=revealLampJuice(st,canvas,state);
 applyLighting({renderer,scene,depthFog,hemi,key,fill,house,courtyard},{state,
   nightMix:st.nightMix,focusedRoom:st.focusedRoom,lampFocus:st.lampFocus,rainMix:w.firstWeek.rainMix,lampDip});
 if(!first)w.probes.update({nightMix:st.nightMix,dt});
 st.homeMix=st.homeStage?1:state.settings.reducedMotion?0:Math.max(0,(st.homeMix??0)-dt/.7);
 details.update(st.nightMix);lanterns?.update(st.nightMix,houseWaits(state),st.reducedMotion);
 atmosphere.update(state,st.nightMix,st.quality,homeRoomOf(w));
 roomEffects.update(state,st.nightMix,{lampFocus:st.lampFocus,rainMix:w.firstWeek.rainMix});
 restoration.update(state,st.nightMix,dt);
 storyProps.update(state,st.nightMix,objects.selected);
 if(house.originalTeaSet)house.originalTeaSet.visible=!st.teaActive&&!storyProps.cupsOut();teaTable.update(state);
   sewingPlay.update(state);moonChimes.update(state,st.chimeSelection);
 roomFrame.show(working()?null:st.focusedRoom);roomFrame.tint(st.nightMix,dt,st.reducedMotion);
 preview.update(st.previewPose,state);
 residents.setLookedAt(lookedAt(w));
 viewDir.subVectors(camera.position,controls.target);
 residents.update(state,dt,selected,Math.atan2(viewDir.x,viewDir.z),Math.asin(viewDir.y/viewDir.length()));
 w.mischief.update(state,dt,{residents,hidden:working()});
 st.music=musicStatus(state);st.seeking=Boolean(state.mischief?.item);
 w.musicBoxes.update(state,dt,residents);handAndThings(w,state,dt);
 // Drawn rooms (rain night, idle visit), not saved ones, decide what a scene hides or follows.
 for(const doll of residents.dolls){const room=doll.room;
 doll.root.visible=!(st.teaActive&&room==='kitchen'||st.stitchActive&&room==='studio'||
   st.chimeActive&&room==='bedroom')}
 followPortrait(w);
 w.canary.update(state,state.settings.reducedMotion||state.paused);
 ghost.update(state.elapsed,night,state.settings.reducedMotion||state.paused,state.journal.length);
 if(working())ghost.root.visible=false;
 updateAndClampPhonePan(w);if(first){st.warm=false;w.warm.begin();return}
 drawHouse(w,state,dt);
}
function drawHouse(w,state,dt){
 const {st,renderer,camera,atmosphere}=w;
 w.mirrors.update({renderer,camera,uniforms:atmosphere.table,
  on:st.look==='full',light:st.nightMix+duskGlow(state.clock)});
 w.caustics.update({renderer,camera,time:st.reducedMotion?0:state.elapsed,
  on:state.settings.quality!=='low',night:st.nightMix});
 openFront(w,dt);st.wall=(st.wall??0)+dt;w.contact.update(state,st.wall);drawThroughLens(w,state,dt);
 // Play is offered over a house that is drawn already: its shadows come with the second picture.
 st.shown=(st.shown??0)+1;if(st.shown===2)w.onReady?.();
}
