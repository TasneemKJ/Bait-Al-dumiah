// Keeps the DOM shell, the physical ritual surfaces and the pause state in step with the game state.
import * as sim from './simulation.js';
import {ACTIVITY_ROOM} from './content.js';
import {createTeaToHer} from './tea-to-her.js';
import {createSeamDone} from './seam-done.js';

export function installView(app){
 const {session,audio,canvas,host}=app;
 const physicalActivity=()=>sim.physicalActivity(app.state),toHer=createTeaToHer(app),
   seamDone=createSeamDone(app);
 app.seeHer=toHer.see;
 function cancelWorkInput(){app.teaUI?.cancel();app.stitchUI?.cancel();app.chimeUI?.cancel()}
 // Inactive adapters restore their canvas attributes before the active owner
 // updates them. A rapid tea/sewing transition must keep the correct shortcuts.
 function updateWorkUI(dt=0){
  const active=physicalActivity(),adapters={tea:app.teaUI,stitch:app.stitchUI,lullaby:app.chimeUI};
  for(const [id,adapter] of Object.entries(adapters))if(id!==active)adapter?.update(0);
  if(active)adapters[active]?.update(dt);
  toHer.tick(active,dt);seamDone.tick(active,dt);
  const chime=sim.chimeStatus(app.state);
  if(chime?.tone&&chime.tone!==app.lastChimeTone)audio.chime(chime.sounding);
  app.lastChimeTone=chime?.tone??null;
  const tea=sim.teaStatus(app.state),ready=tea?.phase==='pour'?tea.cups.filter(c=>c.ready&&!c.overfilled).length:0;
  if(ready>(app.lastTeaReady??0))audio.effect?.('porcelain');
  app.lastTeaReady=ready;
 }
 // Reattach scene controls synchronously; a slow graphics frame must not hide the UI.
 function refreshUI(){app.ui.refresh();app.updateSaveStatus?.();app.roomViews.update();
 app.objectControls?.update();app.access?.update();app.storyUI?.update();updateWorkUI();app.homeUI?.refresh();
 if(!session.entered)app.world?.setHomeStage?.({rtl:app.state.settings.locale==='ar'})}
 function syncPause(){app.state.paused=!session.entered||app.manualPause||
   Boolean(app.panelOpen&&app.panelOpen!=='activities')||
   document.hidden||app.fatal||Boolean(app.filmActive);
   if(app.state.paused)cancelWorkInput();audio.setPaused(app.state.paused)}
 function enterWork(id){
  if(!sim.PHYSICAL_ACTIVITIES.includes(id))return;
  if(id==='lullaby')audio.stopVoices();
  if(app.ui.panel)app.ui.close();app.ui.collapseTools();app.storyUI?.clear();
  app.objectControls?.collapse();app.world?.clearObjectSelection();
  host.dataset.focusRoom=ACTIVITY_ROOM[id];host.dataset.focusDoll='';
  app.world?.setTeaActive(id==='tea'&&(app.state.activities.active?.cups?.length<3?'near':true));
  app.world?.setStitchActive(id==='stitch'&&(app.state.activities.active?.mode??true));
  app.world?.setChimeActive(id==='lullaby');app.world?.setEnabled(!app.state.paused);
  updateWorkUI();app.roomViews.update();app.objectControls?.update();canvas.focus({preventScroll:true});app.save();
 }
 // Leaves the active ritual; a surface that names its ritual only leaves its own.
 function leaveWork(only=null){
  const id=physicalActivity();if(!id||(only&&only!==id))return;
  // The table has just said it, beside the mended bear.
  const seam=sim.stitchStatus(app.state),told=seam?.mode==='mend'&&seam.phase==='finished';
  cancelWorkInput();const {storyResult}=sim.endActivity(app.state);app.world?.setTeaActive(false);
  app.world?.setStitchActive(false);app.world?.setChimeActive(false);
  app.world?.setEnabled(!app.panelOpen&&!app.manualPause&&!app.fatal);updateWorkUI();
  host.dataset.focusRoom=ACTIVITY_ROOM[id];host.dataset.focusDoll='';app.storyUI?.clear();
  if(storyResult&&!told)app.storyUI?.respond(storyResult.message);
  app.roomViews.update();app.objectControls?.update();app.ui.tick();canvas.focus({preventScroll:true});app.save();
 }
 Object.assign(app,{physicalActivity,cancelWorkInput,updateWorkUI,refreshUI,syncPause,enterWork,leaveWork});
}
