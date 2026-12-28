// Commands: Hidden-house story objects, carried items and keepsakes.
import * as sim from './simulation.js';
import {objectInfo,sceneObjectAction} from './object-ui.js';
import {appStore,askForReview,quietFor} from './app-store.js';

// What a story mended is shown close, not only told (three of three players, 2026-12-22: results never seen).
// When the bear's bed is left, the thing the next story speaks of is looked at: a locked cabinet was announced that
// nobody had been shown (blind play, 2026-12-28).
const LEADS={'mended-friend':'prop:music-cabinet'};
const SHOWS={'mended-friend':'prop:noor-bear','lost-song':'prop:music-cabinet','guest-tea':'prop:doorstep'};
// The three stems sound low, middle and high; a tune is its four notes, one after another.
const STEM_NOTE=[0,1,3],NOTE_GAP=420;
function playTune(app,tune){tune.forEach((p,i)=>setTimeout(()=>app.audio?.chime?.(STEM_NOTE[p]),i*NOTE_GAP))}
// A touch that stays where the player is looking: a pin moved, a tune tried, a cup put back.
function stayThere(app,result){
 const run=app.tuneRun=(app.tuneRun??0)+1;
 if(result.tune){playTune(app,result.tune);app.world?.strumPins?.();app.storyUI?.respond(null);
  // The tune is heard to its end, and only then judged (blind play, 2026-12-28: «listening felt like being wrong»).
  setTimeout(()=>{if(app.tuneRun===run&&app.storyUI?.selected==='prop:sewing-machine')
   app.storyUI.respond(result.message)},NOTE_GAP*result.tune.length);
 }else{if(Number.isInteger(result.note))app.audio?.chime?.(STEM_NOTE[result.note]);
  app.storyUI?.respond(result.message??null)}
 app.save();app.ui.tick();app.access?.update?.();
}
// The view goes to a room only when it is not there already, and it glides: a cut is never made for the player.
function showRoom(app,room){
 if(!room||app.host.dataset.focusRoom===room)return;
 app.world?.focusRoom(room);app.host.dataset.focusRoom=room;app.host.dataset.focusDoll='';
}
// A thing offered to a doll: the one whose work it is takes it to her place, the others answer.
const WORKPLACE={'sewing-machine':'sami','moon-bed':'noor','tea-set':'lina','wash-basin':'lina'};
function offer(app,doll){
 const {next,held}=sim.storyStatus(app.state),key='prop:'+next.object;
 if(WORKPLACE[next.object]===doll)
  return app.dispatch(key===sim.storyPicks(app.state)?.key?'select-object':'story-interact',key);
 app.storyUI?.respond(doll==='noor'&&held?.endsWith('-thread')?'storyNeedsSewing':'notHers-'+doll);
}
// One way to give, whether the thing was dragged there or the place was tapped.
function give(app,{key,doll}){
 if(doll&&key!=='prop:'+sim.storyStatus(app.state).next.object)return offer(app,doll);
 if(key==='prop:thread-board'){app.storyUI?.respond('boardHeld');return}
 if(key&&key===sim.storyPicks(app.state)?.key)app.dispatch('select-object',key);
 else if(key)app.dispatch('story-interact',key);else app.storyUI?.respond('storyDropMiss');
}
const storySound=r=>['mint-tin','moon-bed'].includes(r.effect)?r.effect:r.chapterComplete?
  'secret':r.effect==='music-cabinet'?'musicbox':'care';
function interactStory(app,value){
 const {key,pick}=typeof value==='string'?{key:value}:value??{};
 if(app.fatal||app.manualPause)return;
 // Optional detail sheets are paused; close first so the same command boundary applies.
 if(app.ui.panel)app.ui.close();
 const result=sim.interactStory(app.state,key,pick);
 // Holding a story item, a wrong object names where the item goes (story-ui fills {place}).
 const heldMiss=result.reason==='storyNotHere'&&sim.storyStatus(app.state).held;
 if(!result.ok){app.storyUI?.respond(heldMiss?'storyHeldNotHere':result.reason);return}
 if(result.stay){stayThere(app,result);return}
 // The right tune goes home by itself: nobody carries the cylinder back (first stop of two of three players).
 if(result.tune&&result.held==='repaired-cylinder'){playTune(app,result.tune);
  setTimeout(()=>interactStory(app,'prop:music-cabinet'),NOTE_GAP*5);app.save();return}
 if(result.startedActivity){app.enterWork(result.startedActivity);return}
 showRoom(app,objectInfo(app.state,key)?.room);
 // A successful handoff changes the destination. Reveal its clue instead of
 // leaving a now-invalid source action as the largest control on a phone.
 app.storyUI?.clear();app.world?.clearObjectSelection();
 app.leadTo=result.chapterComplete&&LEADS[result.chapterId]||null;
 const shown=result.chapterComplete&&SHOWS[result.chapterId];
 if(shown&&app.storyUI?.select?.(shown))app.world?.selectObject(shown,app.state);
 app.storyUI?.respond(result.message,result.chapterComplete,result.reward);app.audio.effect(storySound(result));
 app.save();app.ui.tick();app.roomViews.update();app.objectControls?.update();
 // The house's story has just ended: a won climax.
 if(result.chapterComplete&&sim.storyStatus(app.state).finished)askForReview(appStore,setTimeout,()=>quietFor(app));
}
export const storyCommands={
'select-object':(app,value,origin)=>{
   const o=objectInfo(app.state,value);if(!o||app.fatal||app.manualPause||app.panelOpen||app.ui.placement)return;
   app.leadTo=null;app.ui.collapseTools();
   // A scene touch selects where the player touched. Only discovery controls
   // request a new room view; selection must not relocate its second tap.
   if(origin!=='scene')showRoom(app,o.room);
   if(app.storyUI?.select(value)){app.world?.selectObject(value,app.state);app.roomViews.update();
   app.objectControls?.update();if(sim.lookAtSign(app.state,value)){app.save();app.ui.tick()}}return;
  },
'activate-object':(app,value,origin)=>{
   if(app.fatal||app.manualPause||app.panelOpen||app.ui.placement)return;
   const action=sceneObjectAction(app.state,value);
   if(action&&!action.disabled)app.dispatch(action.action,action.value);return;
  },
'inspect-object':(app,value,origin)=>{
   const o=objectInfo(app.state,value);if(!o||app.fatal||app.manualPause)return;
   app.ui.openObject(value);showRoom(app,o.room);app.roomViews.update();return;
  },
'deselect-object':(app,value,origin)=>{const lead=app.leadTo;app.leadTo=null;
   app.storyUI?.clear(true);app.world?.clearObjectSelection();if(lead)app.dispatch('select-object',lead);return;},
'story-help':app=>{if(app.fatal||app.manualPause)return;
   const help=sim.askStoryHelp(app.state);if(!help.ok)return;
   if(help.show){if(app.ui.panel)app.ui.close();app.dispatch('select-object',help.show)}
   app.audio?.effect?.('mobile');app.save();app.ui.tick();return;
  },
'story-hint':(app,value,origin)=>{
   const story=sim.storyStatus(app.state);if(story.finished||app.fatal||app.manualPause||app.physicalActivity()||
     !sim.storyPointing(app.state))return;
   const key='prop:'+story.next.object,o=objectInfo(app.state,key);
   if(o){if(app.ui.panel)app.ui.close();app.dispatch('select-object',key);app.audio?.effect?.('mobile')}return;
  },
'story-interact':(app,value)=>interactStory(app,value),
'carry-start':(app,value,origin)=>{app.carrying=true;app.world?.setEnabled(false);return;},
'carry-end':(app,value,origin)=>{app.carrying=false;
app.world?.setEnabled(!app.panelOpen&&!app.manualPause&&!app.fatal);return;},
'drop-story-item':(app,value,origin)=>{
   if(app.fatal||app.manualPause||app.panelOpen||!sim.storyStatus(app.state).held)return;
   give(app,{key:app.world?.objectAt(value.x,value.y),doll:app.world?.dollAt?.(value.x,value.y)});return;
  },
'give-held':(app,value,origin)=>{
   if(app.fatal||app.manualPause||app.panelOpen||!sim.storyStatus(app.state).held)return;give(app,value??{});return;
  },
'play-story-keepsake':(app,value,origin)=>{
   if(app.fatal||app.manualPause)return;if(app.ui.panel)app.ui.close();
   const result=sim.playStoryKeepsake(app.state,value);
   if(result.ok){app.storyUI?.respond(result.message);
   app.audio.effect(result.effect==='moon-bed'?'moon-bed':result.effect==='music-cabinet'?
     'musicbox':'care');app.save()}else app.storyUI?.respond(result.reason);return;
  },
'use-object':(app,value,origin)=>{
   const result=sim.useDecor(app.state,value);
   if(result.ok){if(app.ui.panel)app.ui.close();app.dispatch('focus-room',result.room);
   app.audio.effect(result.item==='musicbox'?'musicbox':result.item==='mobile'?'mobile':'care');
   app.storyUI?.respond('keepsake-'+(result.effect==='water'?'watered':result.effect==='light'?
     'lit':result.effect==='dim'?'dimmed':result.effect==='wind'?
     'wound':'rocked'));app.save();app.storyUI?.update()}else app.storyUI?.respond(result.reason);return;
  },
'rotate-object':(app,value,origin)=>{if(app.notify(sim.rotateDecor(app.state,value),
  'objectRotated'))app.ui.refresh();return;},
'move-object':(app,value,origin)=>{app.ui.beginMove(value);return;},
'pack-object':(app,value,origin)=>{if(app.notify(sim.remove(app.state,value),
  'packed')){app.ui.close();app.objectControls?.update()}return;},
'relocate-object':(app,value,origin)=>{if(app.notify(sim.moveDecor(app.state,value.id,
  value.room,value.slot),'objectMoved')){app.ui.clearPlacement();
app.world?.setPlacement(null);app.dispatch('focus-room',value.room);app.save()}return},
};
