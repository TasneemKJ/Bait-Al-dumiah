// The animation frame, visibility and keyboard handling. The debug seam is src/debug-seam.js.
import * as sim from './simulation.js';
import {bindPlacementEscape} from './placement-keys.js';
import {localDate} from './cmd-home.js';
import {createLessonWave,touchLesson} from './first-touch.js';
import {visitorHush} from './render/visual-policy.js';
import {createSpeedLog} from './speed-log.js';

const HOME_FRAME_MS=1000/15;

export function installLoop(app){
 app.last=performance.now();app.lastSave=0;app.speed=createSpeedLog();
 const lesson=createLessonWave(app);
 let lastUI=0,lastHomePaint=-Infinity,stopped=false;
 function frame(now){if(stopped)return;
  if(app.filmActive){app.last=now;requestAnimationFrame(frame);return;}
  const gap=now-app.last,began=performance.now();
  const dt=Math.min(.1,Math.max(0,gap/1000));app.last=now;
  if(!document.hidden&&!app.fatal&&!app.session.entered&&
    app.homeUI?.previewVisible&&(app.world?.warming||now-lastHomePaint>=HOME_FRAME_MS)){lastHomePaint=now;
    app.world?.render(app.state,0,null)}
  // The intro holds the house still: no simulation, saves or notices until play begins where it lands.
  if(!document.hidden&&!app.fatal&&app.session.entered)app.intro?.update(now);
  if(!document.hidden&&!app.fatal&&app.session.entered&&app.intro?.active)app.world?.render(app.state,dt,null);
  else if(!document.hidden&&!app.fatal&&app.session.entered){app.updateWorkUI(dt);app.session.advance(app.state,dt);
  if(app.state.events.length)for(const event of app.state.events.splice(0))app.announce(event);
  if(app.notices.length&&now>=app.noticeAt&&!app.physicalActivity())app.showNotice(now);
  app.idle?.tick();app.world?.render(app.state,dt,app.ui.selected);
  const {focusRoom,focusDoll}=app.host.dataset,asked=!focusRoom&&!focusDoll&&
   (touchLesson(app.state)??sim.opening(app.state));
  app.residentLabel.update(app.state,asked||app.ui.selected,
    focusRoom||(sim.dollRoom(app.state,asked||focusDoll)??''),
    app.world?.project(asked||app.ui.selected,asked?1.12:.05),Boolean(app.ui.panel||app.ui.placement||
      app.state.paused||app.storyUI?.selected||app.physicalActivity()),Boolean(asked));
  app.mischief?.tick(now);
  if(app.physicalActivity()!=='lullaby')app.audio.tick(sim.isNight(app.state),
    sim.raining(app.state),app.state.clock>=96&&app.state.clock<120,visitorHush(app.state));
  if(now-lastUI>250){lesson.tick();app.ui.tick();
  app.roomViews.update();app.objectControls?.update();app.access?.update();
  const a=app.state.activities?.active;app.bell?.tick(Boolean(a&&!['served','finished'].includes(a.phase))||
   app.manualPause||Boolean(app.ui.panel||app.ui.placement||app.intro?.active));
  app.storyUI.update();lastUI=now}if(now-app.lastSave>8000){app.save();app.lastSave=now}
  if(app.world&&!app.world.warming&&!app.ui.panel&&!app.state.paused)app.speed.add(gap,performance.now()-began)}
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
 document.addEventListener('visibilitychange',()=>{app.intro?.resetClock?.();
 if(document.hidden){app.storyUI?.cancelDrag();
 app.cancelWorkInput()}else if(app.session?.entered&&sim.markVisit(app.state,localDate()))greetNewDay(app);
 app.syncPause();app.last=performance.now();if(document.hidden)app.save()});
 window.addEventListener('pagehide',()=>{app.cancelWorkInput();app.save()});
 bindPlacementEscape(window,()=>{if(!app.ui.placement)return false;app.ui.clearPlacement();
 app.world?.setPlacement(null);app.roomViews.update();return true});
 window.addEventListener('keydown',event=>{
  if(!app.session.entered||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey)return;
  if(app.physicalActivity())return;
  if(event.key==='Escape'&&!app.ui.panel&&!app.ui.placement&&(app.storyUI?.selected||
    app.carrying)){event.preventDefault();app.dispatch('deselect-object');return}
  if(event.target.closest('input,select,textarea,button,dialog'))return;
  if(event.key==='Escape'){if(app.ui.placement){app.ui.clearPlacement();
  app.world?.setPlacement(null)}else if(app.ui.panel)app.ui.close();return}
  if(app.panelOpen)return;
  if(event.code==='Space'){event.preventDefault();if(!event.repeat)app.dispatch('pause')}
  if(event.key==='h'||event.key==='H'){event.preventDefault();app.dispatch('camera')}
  if(event.key==='+'||event.key==='='){event.preventDefault();app.dispatch('zoom-in')}
  if(event.key==='-'){event.preventDefault();app.dispatch('zoom-out')}
  if(event.key==='ArrowLeft'){event.preventDefault();app.world?.orbit(-.09)}
  if(event.key==='ArrowRight'){event.preventDefault();app.world?.orbit(.09)}
 });
}
// The app was left open past midnight: a new visit day, and the arc's line if it has one.
function greetNewDay(app){const key=sim.arcGreeting(app.state);if(key)app.say(app.ui.t(key));app.save()}
