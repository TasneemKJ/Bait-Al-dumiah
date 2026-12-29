import './loading-gate.js';
import {loadingStep} from './loading-step.js';
import {createFilmUI} from './film-ui.js';
import {createHomeSession} from './home-session.js';
import {createSharpness} from './sharpness.js';
import {createHomeUI} from './home-ui.js';
import {createStoryUI} from './story-ui.js';
import {sceneObjectAction} from './object-ui.js';
import {createPlayfieldLayout} from './playfield-layout.js';
import {createTeaUI} from './tea-ui.js';
import {createStitchUI} from './stitch-ui.js';
import {createChimeUI} from './chime-ui.js';
import {createWorld} from './render/world.js';
import {createUI} from './ui.js';
import {createResidentLabel} from './resident-label.js';
import {createKeyRing} from './key-ring.js';
import {appStore} from './app-store.js';
import {createPorterBell} from './porter-bell.js';
import {createHouseAccess} from './house-access.js';
import {createIntroUI} from './intro-ui.js';
import {createIntroSound} from './intro-sound.js';
import {DollhouseAudio} from './audio.js';
import {installFeedback} from './app-feedback.js';
import {installView} from './app-view.js';
import {installCommands} from './app-commands.js';
import {installLoop} from './app-loop.js';
import {installDebug} from './debug-seam.js';
import {installIdleLife} from './idle-life.js';
import {inNativeApp} from './native-app.js';
import {installStore} from './cmd-store.js';
import {installTouchFeedback} from './app-touch.js';
import {useAppWording} from './locale-data.js';
import {installMischief,printsAnswer} from './mischief-ui.js';
import {startFailed,started} from './start-trouble.js';
import * as sim from './simulation.js';

// In the iPhone app, lines about a browser read as the app (src/locale-data.js `<key>App`).
useAppWording(inNativeApp());

let storage,tries;try{storage=localStorage;tries=sessionStorage}catch{}
const session=createHomeSession({storage,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,
  deviceLocale:navigator.languages?.[0]??navigator.language});
// The one shared context: services and DOM roots are fixed, the rest is filled in as the pieces are built.
const app={
  session,audio:new DollhouseAudio(),canvas:document.querySelector('#world'),host:document.querySelector('#ui'),
  state:session.state,world:null,ui:null,homeUI:null,objectControls:null,storyUI:null,
    teaUI:null,stitchUI:null,chimeUI:null,
  roomViews:null,residentLabel:null,playfieldLayout:null,intro:null,
  manualPause:false,panelOpen:false,fatal:false,saveWarning:false,carrying:false,lastChimeTone:null,
};

// The keyboard and VoiceOver list (src/house-access.js): the same as a touch, except that a story object chosen
// from the list also turns the camera to its room (a touch already sees it).
function accessPick(data){
  if(!data||!app.session.entered)return;
  if(data.panel){app.ui.open(data.panel);return}
  if(data.object&&!(data.object==='prop:tea-set'&&app.state.cares===0)){
   app.dispatch(app.storyUI?.selected===data.object?'activate-object':'select-object',data.object);return}
  pickFromScene(data);
}

// A touch on the 3D scene: pick an object, a resident, the ghost or a placement slot.
function pickFromScene(data){
  if(!app.session.entered)return;
  if(data&&(data.wind||data.keyTo||data.dollTo||data.musicKey||data.musicBox||data.roomTap||data.roomTouch||
    data.nook||data.object||data.pick||data.doll||data.thing||data.ghost||data.slot||data.doorTap||data.lampTap)){
    app.audio?.wake?.();
    if(storage?.getItem?.('bait-al-dumiah.v1.haptics')!=='off')try{globalThis.navigator?.vibrate?.(8)}catch{}
  }
  if(data.doorTap){app.audio?.effect?.('door-locked');app.answer(app.ui.t('doorTapNote'));return}
  const {storyUI,ui,dispatch}=app,focused=app.host.dataset.focusRoom;
  if(data.lampTap)return dispatch('light');
  // Close to a sign, a touch on it or beside it brings its question; the doll of the room is out of sight.
  if(storyUI?.asking&&(data.roomTouch||data.object===storyUI.selected))return storyUI.ask();
  // A room touched on the whole house opens; a hiding place searches only once its room is the subject.
  // The music box key: carried by a drag (keyTo) or by a touch on it and then on a box or a room; wound by a
  // circle round its box (wind) or a touch on the box (a quarter turn).
  if(data.wind)return dispatch('turn-key',data.wind);
  if(data.keyTo)return dispatch('move-key',data.keyTo);
  // A doll carried to another room stays there; on the rain night they all keep together in the liwan.
  if(data.dollTo){const {id,room}=data.dollTo;
   if(!sim.gatherRoom(app.state)&&sim.dollRoom(app.state,id)!==room)dispatch('move',data.dollTo);return}
  if(data.musicKey)return dispatch('hold-key');
  if(data.musicBox)return app.keyHeld?dispatch('move-key',data.room):
   dispatch('turn-key',{doll:data.musicBox,turns:.25});
  if(app.keyHeld&&(data.roomTap||data.roomTouch))dispatch('move-key',data.roomTap||data.roomTouch);
  if(data.roomTap){dispatch('focus-room',data.roomTap);if(ui.placement)ui.aimRoom(data.roomTap);return}
  // A bare wall or floor: the first night's prints, else the doll of the room waves, else its window stirs.
  if(data.roomTouch&&printsAnswer(app.state,data.roomTouch))return dispatch('follow-prints');
  if(data.roomTouch){const d=app.state.dolls.find(x=>x.room===data.roomTouch);
   if(d)dispatch('greet-doll',d.id);else app.world?.stirCurtain?.(app.state.elapsed);return}
  if(data.thing)return dispatch('touch-thing',data.thing);
  if(data.nook&&focused!==data.room)return dispatch('focus-room',data.room);
  const nook=data.nook&&sim.nookTouch(app.state,data.nook);
  if(nook?.search)return dispatch('search',nook.search);
  if(nook?.thing)return dispatch('touch-thing',nook.thing);
  if(nook?.object)data={...data,object:nook.object};
  const spot=data.object&&sim.spotForObject(data.object);
  if(spot&&focused===spot.room&&sim.missing(app.state)?.spot===spot.id)return dispatch('search',spot.id);
  // A new household's first tea needs no second touch: the tea set opens its ritual at once.
  const firstTea=data.object==='prop:tea-set'&&app.state.cares===0&&!sim.wishGranted(app.state,'lina');
  // The object the story waits for acts on the first touch too (blind runs 2026-12-08: the tin's «tap again»
  // stalled three players); anything else still selects first. tests/quest-object-one-tap.test.mjs
  // Looking in, the thing itself is touched: a spool, a key, a pin, a cup.
  if(data.pick)return dispatch('story-interact',{key:data.at,pick:data.pick});
  // A thing in the hand is given by a tap, as it is by a drag.
  const story=sim.storyStatus(app.state);
  // Only where it goes: any other thing is looked at, with «use it here» on its paper (2026-12-24: the thing a hint had
  // just named answered «not its place» to a player who wanted to look).
  if(story.held&&data.object==='prop:'+story.next?.object&&sim.storyPicks(app.state)?.key!==data.object&&
    sceneObjectAction(app.state,data.object)?.action==='story-interact')return dispatch('give-held',{key:data.object});
  // A chapter that asks a question gives nothing away: no object is quicker than the others.
  const
    questNext=sim.storyPointing(app.state)&&data.object!==sim.storyPicks(app.state)?.key&&
   !story.held&&data.object==='prop:'+story.next?.object;
  if(data.object)dispatch(firstTea||questNext||storyUI?.selected===data.object?'activate-object':'select-object',
   data.object,'scene');
  if(data.doll)dispatch('touch-doll',data.doll);
  if(data.ghost)dispatch('discover');
  if(data.slot&&ui.placement)dispatch(ui.moveId!==null?'relocate-object':'place',
    {id:ui.moveId,item:ui.placement,...data.slot});
}

function buildViews(){
  const {session,canvas,host,dispatch}=app,getState=()=>app.state;
  app.ui=createUI(host,getState,dispatch,{speed:()=>({...app.speed?.read(),
   sharp:canvas.width/(canvas.clientWidth*(window.devicePixelRatio||1)||1)})});
  app.homeUI=createHomeUI(document.querySelector('#home'),getState,dispatch,
    {canContinue:session.canContinue,loadStatus:session.loadStatus,canRate:appStore.inApp});
  app.syncPause();
  app.residentLabel=createResidentLabel(host);
  // The key ring by the door and the porter's bell replace the bottom bar (DESIGN.md #67).
  app.roomViews=createKeyRing(host,getState,{t:key=>app.ui.t(key),say:text=>app.tellNews?.(text),
   store:()=>appStore.inApp});
  app.access=createHouseAccess(host,getState,{t:key=>app.ui.t(key),onPick:accessPick});
  app.bell=createPorterBell(host,getState,{t:key=>app.ui.t(key),sound:()=>app.audio.effect('mobile'),
    onTap:call=>dispatch('answer-bell',call)});
  try{
    app.world=createWorld(canvas,{onPick:pickFromScene,onError:app.showError,
     onDrawing(){loadingStep(3)},
     onReady(){started(tries);app.homeUI.ready();document.querySelector('#loading')?.remove()},
     quality:getState().settings.quality,sharpness:createSharpness(storage)});
    loadingStep(2);app.world.setEnabled(false);app.world.setHomeStage?.({rtl:getState().settings.locale==='ar'});
  }catch(error){console.error('Dollhouse renderer could not start:',error);app.fatal=true;
   startFailed(error,{tries,store:storage,reload:()=>location.reload(),show:why=>app.showError('webgl',why)})}
  const world=()=>app.world;
  const sound=createIntroSound(app.audio);
  app.intro=createIntroUI(document.querySelector('#app'),{getState,onStart:()=>sound.start(),
    frame:(seconds,still)=>{const shot=world()?.introFrame(seconds,still)??null;if(shot)sound.advance(seconds);
      return shot},orbit:amount=>world()?.orbit(amount),
    onFinish:result=>{sound.finish(result);dispatch('intro-done',result)}});
  app.storyUI=createStoryUI(host,getState,dispatch,key=>world()?.objectPositions().find(point=>point.key===key));
  app.teaUI=createTeaUI(host,canvas,getState,dispatch,{pick:(x,y)=>world()?.teaAt(x,y),
    aimAt:(x,y)=>world()?.teaAimAt(x,y)});
  app.stitchUI=createStitchUI(host,canvas,getState,dispatch,{pick:(x,
    y)=>world()?.stitchAt(x,y),pointAt:(x,y)=>world()?.stitchPointAt(x,y)});
  app.chimeUI=createChimeUI(host,canvas,getState,dispatch,{pick:(x,y)=>world()?.chimeAt(x,
    y),pullSpan:()=>world()?.chimePullSpan()??0});
  app.playfieldLayout=createPlayfieldLayout(host,(value,viewport)=>{
    if(session.entered){world()?.setPresentation(value,viewport);app.storyUI?.layout()}
  },()=>{
    if(world()?.syncViewport()&&session.entered)app.storyUI?.cancelDrag();
    if(session.entered)app.storyUI?.layout();
  });
}

installFeedback(app);installView(app);installCommands(app);
buildViews();
app.film=createFilmUI(document.querySelector('#app'),{getState:()=>app.state,
 onState:active=>{app.filmActive=active;app.cancelWorkInput();app.syncPause();
  app.world?.setEnabled(!active&&!app.state.paused);},
 onClose:()=>{app.ui.open('settings');
  app.host.querySelector('[data-action="watch-film"]')?.focus({preventScroll:true});},
});
installMischief(app);
installLoop(app);installDebug(app);installStore(app);installTouchFeedback(app);installIdleLife(app);
// The iPhone app flushes the save before it copies it (TasKit flushSaveScript); save() writes nothing before Play.
window.__baitAlDumiahSave=()=>app.save();
