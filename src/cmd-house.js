// Commands: Residents, rewards, the door, placement and the day/night light.
import * as sim from './simulation.js';
import {appStore} from './app-store.js';
import {fifthRoomOpen,fifthRoomLocked} from './access.js';
import {wishKey} from './panels-ui.js';
import {firstTea} from './first-touch.js';
import {printsAnswer} from './mischief-ui.js';
import {ACTIVITIES,HOUSE_THINGS} from './content.js';

const TEA_FOR=ACTIVITIES.find(a=>a.id==='tea').resident;

// The door and its gifts need The Fifth Room in the app (asked now, never saved); the card says what it opens.
function doorClosedHere(app){
 if(fifthRoomOpen(app.state,appStore.access()))return false;
 app.say(app.ui.t('doorLocked'));app.ui.open('store');return true;
}

// After the sixth whisper, in the app, the closed door is offered once (never again; closing returns home).
function offerFifthRoom(app){
 const s=app.state;if(!appStore.inApp||s.hints.fifthOffer||!fifthRoomLocked(s,appStore.access())||
  s.journal.length<sim.SECRET_COUNT)return false;
 s.hints.fifthOffer=true;app.save();if(app.openStore)app.openStore();else app.ui.open('store');
 return true;
}
// A small thing hides «near water» as well as anywhere: while the key is lost, the fountain says it is not there.
function touchWater(app){
 app.world?.stirWater?.(app.state.elapsed);app.audio.effect('mint-tin');
 if(sim.seekingKey(app.state))app.answer(app.ui.t('seek-fountain'));
}
const THREAD_PLACES=['yarn-basket','thread-jars'];
export const houseCommands={
'select':(app,value,origin)=>{return;},
'care':(app,value,origin)=>{
   // Her tea is poured at the table, by hand; there is no quicker way round it.
   if(value.action==='tea'&&value.id===TEA_FOR&&!sim.wishGranted(app.state,value.id)&&
     sim.wishFor(app.state,value.id)==='tea')return app.dispatch('begin-activity','tea');
   const result=sim.care(app.state,value.id,value.action);
   if(result.ok){app.ui.close();
   for(const mate of result.company??[])app.world?.greet?.(mate);
   // What she gained is the counter's to show (2026-12-24); the words are about her. The tea's line is
   // the table's.
   if(value.action!=='tea')app.answer(app.ui.t(value.action+'Success'));app.audio.effect('care:'+value.action);
   app.save();app.ui.tick();if(result.reward)app.seeHer?.(value.id)}else app.say(app.ui.t(result.reason));return;
  },
'objective':(app,value,origin)=>{
   const next=app.ui.objective();
   // Land on the section the suggestion is about, not the top of a long sheet.
   if(next.action==='panel'){app.ui.open(next.value);
   if(next.focus)app.host.querySelector('#sheet '+next.focus)?.scrollIntoView({
     block:'start'})}else app.dispatch(next.action,next.value);return;
  },
'claim':(app,value,origin)=>{
   const result=sim.claim(app.state,value);
   if(result.ok){app.say(app.ui.t('milestoneCollected'));
   app.audio.effect('place');app.save();app.ui.tick()}else app.say(app.ui.t(result.reason));return;
  },
'mend-door':(app,value,origin)=>{
   if(doorClosedHere(app))return;
   const result=sim.mendDoor(app.state,{free:appStore.access().bought===true});
   if(result.ok){app.say(app.ui.t(result.opened?'doorOpenedNote':'doorStepDone'));app.audio.effect('secret');app.save();
   app.ui.tick()}else app.say(result.needs?app.ui.t('needs_'+result.needs):app.ui.t(result.reason));return;
  },
'gift':(app,value,origin)=>{
   if(doorClosedHere(app))return;
   const result=sim.leaveGift(app.state);
   if(result.ok){app.say(`${app.ui.t('giftReceived')} ${app.ui.t('gift-'+result.gift+'Title')}`);
   app.audio.effect('secret');
   app.save();app.ui.tick();if(!app.ui.panel)app.ui.open('journal')}else app.say(app.ui.t(result.reason));return;
  },
'collect-basket':(app,value,origin)=>{
   const result=sim.collectBasket(app.state);
   if(result.ok){app.say(app.ui.t('basketCollected')+` +${app.ui.n(result.reward)}`);
   app.audio.effect('place');app.save();app.ui.tick()}else app.say(app.ui.t(result.reason));return;
  },
'placement':(app,value,origin)=>{app.world?.setPlacement(value);return;},
'placement-preview':(app,value,origin)=>{app.world?.setPreview(value);return;},
'placement-cancel':(app,value,origin)=>{app.world?.setPlacement(null);return;},
'place':(app,value,origin)=>{
   const result=sim.place(app.state,value.item,value.room,value.slot);
   if(app.notify(result,'placed')){app.ui.clearPlacement();app.world?.setPlacement(null);app.audio.effect('place');
   app.dispatch('focus-room',value.room);
   // The new thing is shown where it stands, close.
   app.dispatch('select-object','decor:'+app.state.decor.at(-1).id,'scene');
   for(const id of result.loved)app.say(app.ui.t(id)+' · '+app.ui.t('lovedPlaced'));
   if(result.wish)app.say(app.ui.t(result.wish)+' · '+app.ui.t('keepsakeWishGranted'))}return;
  },
'remove':(app,value,origin)=>{app.notify(sim.remove(app.state,value),'packed');return;},
'move':(app,value,origin)=>{const result=sim.moveDoll(app.state,value.id,value.room);
if(app.notify(result,result.favorite?'favoriteMoved':'placed'))app.ui.close();return},
'light':(app,value,origin)=>{
   if(app.ui.panel)app.ui.close();
   // What is still missing is said before the night is let go, and the lamp is asked twice.
   const away=sim.isNight(app.state)?sim.missing(app.state):null;
   if(away&&app.lampAsk!==away.night){app.lampAsk=away.night;
    app.answer(app.ui.t('lampAsk').replace('{item}',app.ui.t('mischief-item-'+away.item)));return}
   sim.changeLight(app.state);app.save();app.refreshUI();
   const gone=app.state.mischief?.item;
   const knock=gone?app.ui.t('nightStill')+' '+app.ui.t('mischief-item-'+gone)+'.':
    app.ui.t('nightHint-'+app.state.day%4);
   if(sim.isNight(app.state))app.say(knock);return;
  },
'search':(app,value)=>{app.mischief?.search(value);return;},
// The prints are laid again, and it is said where they end: laid alone, nobody knew what to look at.
'follow-prints':app=>{app.world?.walkPrints?.();app.audio?.effect?.('search-dust');
   app.answer?.(app.ui.t('mischief-prints-end'))},
'hold-key':app=>{app.keyHeld=!app.keyHeld;app.world?.holdKey?.(app.keyHeld);app.audio.effect('care');
   if(app.keyHeld)app.answer(app.ui.t('musicKeyHeld'));return;},
'move-key':(app,room)=>{const r=sim.moveKey(app.state,room);if(!r.ok)return;
   app.keyHeld=false;app.world?.holdKey?.(false);
   if(r.from!==room)app.audio.effect('care');app.save();return;},
'turn-key':(app,value)=>{const r=sim.turnKey(app.state,value?.doll,value?.turns);
   if(!r.ok){if(r.reason==='keyElsewhere')app.answer(app.ui.t('musicKeyElsewhere'));
    // By day the box is locked: it rattles. Later in its own night it says why.
    else if(r.reason==='musicResting'&&app.world?.rattleBox?.(value?.doll)){
     app.audio.effect('door-locked');
     const late=sim.isNight(app.state)&&app.state.music.night===app.state.day;
     app.answer(app.ui.t(late?'musicTooLate':'musicBoxLocked'))}return}
   if(r.already)return;
   const now=performance.now();
   if(r.wound){app.audio.effect('musicbox');app.say(app.ui.t('musicWound-'+r.doll));app.save()}
   else if(!(now-(app.windSoundAt??-1e9)<350)){app.windSoundAt=now;app.audio.effect('mobile')}return;},
// The porter's bell: leave a finished ritual or a sheet, turn to the room that called, and its doll looks up.
'answer-bell':(app,call)=>{if(!call?.room)return;if(app.physicalActivity())app.leaveWork();
   if(app.ui.panel)app.ui.close();
   app.dispatch('focus-room',call.room);if(call.doll)app.world?.greet?.(call.doll);return;},
// A touch on a doll. From the whole house it opens her room; a thing in the hand is offered to her; the first touch
// asks what she would like, the second gives it. A doll never opens a sheet (three blind players, 2026-12-24).
'touch-doll':(app,id)=>{
   const {focusRoom,focusDoll}=app.host.dataset,near=Boolean(focusRoom||focusDoll),room=sim.dollRoom(app.state,id);
   if(!near&&room)app.dispatch('focus-room',room);
   if(sim.storyStatus(app.state).held)return app.dispatch(near?'give-held':'greet-doll',near?{doll:id}:id);
   // Her tea, on the first day: a touch on the house goes in to her, a touch on her begins it.
   if(id==='lina'&&firstTea(app.state))
    return near?app.dispatch('care',{id,action:'tea'}):app.dispatch('greet-doll',id);
   if(near&&printsAnswer(app.state,room)){app.dispatch('greet-doll',id);return app.dispatch('follow-prints')}
   const again=app.touchedDoll===id,wish=sim.wishFor(app.state,id);app.touchedDoll=id;
   if(!again||sim.wishGranted(app.state,id))return app.dispatch('greet-doll',id,'doll');
   return app.dispatch('care',{id,action:wish});
  },
'touch-thing':(app,id)=>{if(id==='fountain')return touchWater(app);
   const x=HOUSE_THINGS.find(v=>v.id===id);if(!x)return;
   app.world?.nudgeThing?.(id);app.audio.effect(x.sound);
   // While a thread is looked for, the two places that hold thread say what is in them (blind play, 2026-12-28).
   // Sami's hoop has three stems too: told of an embroidered cloth, a player stood before it and got nothing.
   if(sim.seekingThread(app.state)&&THREAD_PLACES.includes(id)||sim.answersNow(app.state)===id)
    app.answer(app.ui.t('seek-'+id));return;},
'greet-doll':(app,value,origin)=>{
   // Asked who took the thread, Lina does not wave: she looks round at her tin, and its lid is not quite shut.
   if(origin==='doll'&&value==='lina'&&sim.askingWho(app.state)){
    app.world?.tellTin?.();app.audio.effect('mint-tin');app.ui.setSelected?.(value);return}
   app.world?.greet?.(value);app.audio.effect('mobile');
   app.ui.setSelected?.(value);
   // Touched herself, she says what she would like; when she has had it, the wave is enough.
   if(origin==='doll'&&!sim.wishGranted(app.state,value))
    app.answer(app.ui.t(wishKey(value,sim.wishFor(app.state,value))));
   return;},
'discover':(app,value,origin)=>{
   const result=sim.discover(app.state);if(result.ok){app.save();app.audio.effect('secret');
   if(!offerFifthRoom(app))app.ui.open('journal');
   const {t,n}=app.ui;app.answer(`${t('newSecret')} · ${n(app.state.journal.length)}/${n(sim.SECRET_COUNT)}`)}
   else app.answer(app.ui.t(result.reason)+(result.needed?
     ` ${app.ui.t('shyNeed')} ${app.ui.n(result.needed)}%`:''));return;
  },
};
