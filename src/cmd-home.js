// Commands: Home screen and entering play, sound and settings.
import * as sim from './simulation.js';
import {setHaptics} from './app-info.js';
import {appStore} from './app-store.js';
import {DOLLS,TEA_TABLE} from './content.js';
import {returnGreeting,waveSchedule,waveRoom} from './return-greeting.js';

// Leaving Home: show the play shell, start sound and greet a returning player.
function showPlayShell(app){
 app.homeUI.hide();document.querySelector('#app').dataset.screen='play';app.host.hidden=false;app.host.inert=false;
 app.canvas.inert=false;app.canvas.removeAttribute('aria-hidden');app.canvas.setAttribute('tabindex','0');
 app.syncPause();app.world.setHomeStage?.(null);app.world.syncViewport();app.world.setEnabled(!app.state.paused);
 app.refreshUI();app.playfieldLayout.measure();
}
// The player's own calendar day, for the first week's arc (src/sim-arc.js).
export function localDate(d=new Date()){
 return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function greetReturningPlayer(app){
 const arc=sim.arcGreeting(app.state),greeting=returnGreeting(app.state);if(!arc&&!greeting)return;
 app.say(arc?app.ui.t(arc):app.ui.t(greeting.key).replace('{count}',app.ui.n(greeting.count)));
 if(!app.state.settings.reducedMotion)app.world?.welcomeBack(waveSchedule(DOLLS.length,app.state.elapsed));
 welcomeGlance(app);
}
// The intro owns the camera and the screen: the HUD is inert and direct camera input is off until it ends.
// A renderer that cannot play it ends the intro at once, through the same 'intro-done' landing.
function startIntro(app){
 if(!app.world||app.fatal||!app.intro||app.intro.active)return false;
 app.host.inert=true;app.world.setEnabled(false);return app.intro.start();
}
// Play begins inside the intro's last motion: the camera is already gliding into the kitchen on the play spring,
// so asking for the kitchen keeps that glide. A skip starts the glide from the live pose and velocity; a grab
// leaves the camera in the player's hands where they caught it.
// The first view of a new household (no care given yet) centres the tea set: Lina's wish is the first thing the
// house asks for, and the bell's first call is the kitchen too. Any later room focus frames rooms as usual.
function openingRoom(app){app.dispatch('focus-room','kitchen');
 if(app.state.cares===0)app.world?.frameSubject?.([TEA_TABLE.x,.85])}
function finishIntro(app,{skipped=false,grab=false,seconds=0,still=false}={}){
 app.host.inert=false;app.world?.setEnabled(!app.panelOpen&&!app.manualPause&&!app.carrying&&!app.fatal);
 if(grab){app.host.dataset.focusRoom='';app.host.dataset.focusDoll='';app.roomViews?.update()}
 else{if(skipped)app.world?.introSkip(seconds,still);openingRoom(app)}
 app.last=performance.now();if(!grab)app.canvas.focus({preventScroll:true});
 app.deliverFifthRoom?.();
}
function enterPlay(app){
 if(app.fatal||!app.world)return;
 if(!app.session.enter()){if(!app.session.entered&&
   app.session.entryIssue)app.homeUI.requireReload(app.session.entryIssue==='changed'?
     'homeEntryChanged':'homeEntryUnreadable');return}
 showPlayShell(app);
 app.last=performance.now();app.lastSave=app.last;app.canvas.focus({preventScroll:true});
 // First launch only: claiming the intro is saved with the entry write below, so a reload never replays it.
 if(!(sim.claimIntro(app.state)&&startIntro(app))&&!app.session.canContinue)openingRoom(app);
 sim.markVisit(app.state,localDate());let entrySaved=false;
 if(!app.state.settings.muted&&!app.audio.enabled)void app.audio.enable().then(ok=>{if(!ok)app.ui.toast((entrySaved?
   '':app.ui.t('savingFailed')+' ')+app.ui.t('audioUnavailable'));app.audio.setPaused(app.state.paused)});
 entrySaved=app.save();
 if(entrySaved){if(app.session.recovered)app.say(app.ui.t('saveRecovered'));else greetReturningPlayer(app);
  if(!app.intro?.active)app.deliverFifthRoom?.()}
}
function welcomeGlance(app){
 if(app.state.settings.reducedMotion)return;const room=waveRoom(app.state);if(!room)return;
 const listeners=new AbortController();let glanceTimer,returnTimer;
 const cancel=()=>{clearTimeout(glanceTimer);clearTimeout(returnTimer);listeners.abort()};
 for(const target of [app.canvas,app.host])for(const type of ['pointerdown','keydown','wheel','click'])
  target.addEventListener(type,cancel,{capture:true,signal:listeners.signal});
 // Both delayed boundaries recheck that the house is still visible, idle and the same run.
 const state=app.state,allowed=()=>!document.hidden&&!app.ui.panel&&!app.state.paused&&!app.fatal&&
  !app.physicalActivity?.()&&!app.state.settings.reducedMotion&&app.state===state;
 glanceTimer=setTimeout(()=>{
  if(!allowed()){cancel();return}
  app.dispatch('focus-room',room);
  returnTimer=setTimeout(()=>{if(allowed()&&app.host.dataset.focusRoom===room)app.dispatch('camera');cancel()},2600);
 },700);
}
export const homeCommands={
'home-play':app=>enterPlay(app),
'watch-film':app=>{if(app.intro?.active||app.physicalActivity())return;
 app.ui.close();app.storyUI?.clear();app.world?.clearObjectSelection();void app.film?.open();},
'intro-done':(app,value)=>finishIntro(app,value),
// Settings: Watch intro. Rituals keep their scene; anything held or being placed is put down first.
'watch-intro':app=>{if(app.intro?.active||app.physicalActivity())return;app.ui.close();
  if(app.ui.placement){app.ui.clearPlacement();app.world?.setPlacement(null)}
  app.storyUI?.clear();app.world?.clearObjectSelection();
  // This tap is the gesture that may unlock sound, so the score can play when sound is on.
  if(!app.state.settings.muted&&!app.audio.enabled)void app.audio.enable();startIntro(app);return;},
'home-reload':(app,value,origin)=>{if(!app.session.entered&&app.session.entryIssue)location.reload();return;},
'home-language':(app,value,origin)=>{if(!app.session.entered&&['en',
  'ar'].includes(value)){app.state.settings.locale=value;app.refreshUI();app.saveSettings()}return;},
'home-rate':()=>{appStore.rate();return;},
'home-sound':async (app,value,origin)=>{if(!app.session.entered)await app.dispatch('sound');return;},
'sound':async (app,value,origin)=>{
   let unavailable=false;if(app.state.settings.muted){if(await app.audio.enable()){app.state.settings.muted=false;
   app.audio.setPaused(app.state.paused)}else unavailable=true}else{
     app.state.settings.muted=true;app.audio.mute()}app.refreshUI();app.saveSettings();
   if(unavailable){if(app.session.entered)app.ui.toast(app.ui.t('audioUnavailable'));
   else app.homeUI?.notify(app.ui.t('audioUnavailable'))}return;
  },
'setting':(app,value,origin)=>{
   if(value.key==='haptics'){setHaptics(Boolean(value.value));return}
   if(value.key==='locale'&&['en','ar'].includes(value.value))app.state.settings.locale=value.value;
   if(value.key==='quality'&&['auto','low','high'].includes(value.value)){
    app.state.settings.quality=value.value;app.speed?.clear()}
   if(value.key==='motion')app.state.settings.reducedMotion=Boolean(value.value);
   if(value.key==='largeText')app.state.settings.largeText=Boolean(value.value);
   app.refreshUI();app.saveSettings();return;
  },
};
