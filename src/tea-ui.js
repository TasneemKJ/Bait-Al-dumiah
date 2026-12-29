import {teaStatus} from './simulation.js';
import {TEA_TABLE} from './content.js';
import {teaPercent as percent} from './readouts.js';
import {teaGoing} from './tea-to-her.js';
import {translate} from './i18n.js';
import {setText,setAttribute} from './dom-sync.js';
import {captureCanvas,claimCanvas,releasePointer,surfaceBlocked} from './canvas-aria.js';
import {bindTeaInput} from './tea-input-bindings.js';
import {createTeaGesture,createTeaKeyboard} from './tea-input.js';
import {teaView,mountTeaSurface,paintTeaView} from './tea-view.js';
export {teaView};

const TEA_SHORTCUTS='ArrowLeft ArrowRight Space E Enter Escape';
const TEA_READOUTS=['tea-work-instructions','tea-work-status','tea-cup-readout'];
function markTeaSurface(root,tea,inputMode,holding){
 setAttribute(root,'data-phase',tea.phase);setAttribute(root,'data-mode',tea.mode);
 setAttribute(root,'data-input',inputMode);setAttribute(root,'data-ready',String(tea.ready));
 root.classList.toggle('tea-holding',holding);
 // A tea she wished for is on its way to her: no choice is offered at the table (app-view.js carries it).
 setAttribute(root,'data-going',String(teaGoing(tea)));
}
// Input still advances every frame. Rebuild number formatting and visible
// text only when something a player can read has actually changed.
export const teaViewKey=(s,tea,inputMode,feedback)=>JSON.stringify([s.settings.locale,tea.phase,
 tea.pressed,tea.mode,inputMode,
 tea.aimedCup,tea.ready,tea.cups.map(c=>[c.id,percent(c.fill),percent(c.target),c.ready,c.overfilled]),
 tea.result,tea.best,s.activities.mastery.tea,s.restoration,feedback]);
const teaAnnouncementKey=(s,tea,inputMode,feedback)=>JSON.stringify([s.settings.locale,tea.phase,inputMode,
 tea.aimedCup,tea.ready,tea.cups.map(c=>[Math.floor(c.fill*10),c.ready,c.overfilled]),feedback]);

// The pour by hand: the spout goes over the cup and the tea runs until the finger lifts. A tap is one splash of
// SPLASH_SECONDS. Nothing stops at the line for the player, and nothing is served for them; the simulation judges.
// `delay` keeps a grabbed pot still for a moment, so a player who drags it spills nothing.
// Near the line the hand slows, as a person's does: about a second to stop, not half of one (2026-12-24).
export const SPLASH_SECONDS=.45,HOLD_TILT=.61,STEADY_TILT=.36,STEADY_FROM=.2;
const holdTilt=cup=>cup.fill>cup.target-STEADY_FROM?STEADY_TILT:HOLD_TILT;
export function createHoldPour(active,dispatch){
 let pouring=null;
 const lift=()=>{pouring=null;dispatch('tea-release')};
 return {get cup(){return pouring?.id??null},
  start(id,delay=0){const cup=active()?.cups.find(c=>c.id===id);if(!cup)return false;
   pouring={id,age:-delay,held:true};return true},
  release(){if(!pouring)return;pouring.held=false;if(pouring.age<0)pouring.age=0;
   if(pouring.age>=SPLASH_SECONDS)lift()},
  stop(){pouring=null},
  // True when it moved or lifted the pot this frame.
  tick(dt){if(!pouring)return false;const tea=active(),cup=tea?.cups.find(c=>c.id===pouring.id);
   if(!cup||tea.phase!=='pour'){pouring=null;if(tea)dispatch('tea-release');return true}
   pouring.age+=Number.isFinite(dt)?dt:0;if(pouring.age<0)return false;
   if(!pouring.held&&pouring.age>=SPLASH_SECONDS){lift();return true}
   dispatch('tea-control',{aim:cup.x/TEA_TABLE.aimSpan,tilt:holdTilt(cup),pressed:true});return true}};
}
export function createTeaUI(host,canvas,getState,dispatch,{pick,aimAt}){
 const {root,parts}=mountTeaSurface(host);
 const gesture=createTeaGesture(),keyboard=createTeaKeyboard();
 let session=null,previousPhase=null,inputMode='pointer',feedback=null,feedbackAge=0,announcementAge=Infinity,
   announcementSignature='',viewSignature='',cachedView=null,lost=false,disposed=false;
 const original=captureCanvas(canvas);
 const t=key=>translate(getState().settings.locale,key),active=()=>teaStatus(getState());
 const blocked=()=>lost||surfaceBlocked(host,getState());
 const stop=e=>{e.preventDefault();e.stopImmediatePropagation()},releaseCapture=id=>releasePointer(canvas,id);
 function invoke(action,value){const result=dispatch(action,value);
 if(result?.ok===false&&result.reason)respond(result.reason);return result}
 const holdPour=createHoldPour(active,dispatch);
 function cancel(){holdPour.stop();
  const id=gesture.pointerId,hadKeys=keyboard.active,tea=active();
  gesture.cancel();keyboard.cancel();root.classList.remove('tea-holding');releaseCapture(id);
  if(id!==null||hadKeys||tea?.pressed||tea?.tilt)dispatch('tea-release');
  if(blocked())root.hidden=true;
 }
 function respond(reason){feedback=reason;feedbackAge=0;announcementAge=Infinity;update(0)}
 function clearFeedback(){feedback=null;feedbackAge=0}
 function restoreCanvas(){original.restore(t('canvasLabel'))}
 function update(dt=0){
  if(disposed)return;
  let tea=active();const hasTea=Boolean(tea);
  if(host.dataset.teaActive!==String(hasTea))host.dataset.teaActive=String(hasTea);
  if(!hasTea){if(session){cancel();session=null;previousPhase=null;restoreCanvas();clearFeedback();
  parts.announcement.textContent=''}root.hidden=true;return}
  const nextSession=getState().activities.active,newSession=session!==nextSession;
  if(newSession){cancel();session=nextSession;previousPhase=null;clearFeedback();announcementSignature='';
  viewSignature='';announcementAge=Infinity}
  const unavailable=blocked();root.hidden=unavailable;
  if(unavailable){cancel();return}
  if(newSession)canvas.focus({preventScroll:true});
  if(previousPhase!==tea.phase){cancel();previousPhase=tea.phase}
  if(keyboard.active&&gesture.pointerId===null&&tea.phase==='pour'&&
    dt>0){invoke('tea-control',keyboard.controls(dt,tea.aim));tea=active()}
  if(!tea)return;
  if(holdPour.tick(dt)){tea=active();if(!tea)return}
  const seconds=Number.isFinite(dt)?Math.max(0,Math.min(dt,.25)):0;feedbackAge+=seconds;announcementAge+=seconds;
  if(feedbackAge>4)clearFeedback();
  const s=getState();
  markTeaSurface(root,tea,inputMode,gesture.target==='pot'&&tea.phase==='pour');
  claimCanvas(canvas,{label:t('teaCanvasLabel'),shortcuts:TEA_SHORTCUTS,
   describedBy:[original.description,...TEA_READOUTS]});
  const nextView=teaViewKey(s,tea,inputMode,feedback);
  if(nextView!==viewSignature){cachedView=teaView(s,tea,{inputMode,reason:feedback});viewSignature=nextView;
   paintTeaView(parts,cachedView,t)}
  const view=cachedView,signature=teaAnnouncementKey(s,tea,inputMode,feedback);
  if(signature!==announcementSignature&&announcementAge>=1.25){
   setText(parts.announcement,(newSession?view.instructions+' ':'')+view.status+(tea.ready?' '+view.instructions:''));
   announcementSignature=signature;announcementAge=0;
  }
 }
 const unbindInput=bindTeaInput({root,active,blocked,stop,releaseCapture,invoke,cancel,
   respond,clearFeedback,update,gesture,keyboard,canvas,dispatch,holdPour,
   pick,aimAt,setInputMode:mode=>{inputMode=mode},setLost:()=>{lost=true},parts});
 update(0);
 return {update,cancel,respond,dispose(){if(disposed)return;cancel();disposed=true;unbindInput();
 host.dataset.teaActive='false';restoreCanvas();root.remove()}};
}
