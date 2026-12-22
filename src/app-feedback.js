// Saving, the notice queue and the fatal error screen.
import {DOLLS} from './content.js';

export function installFeedback(app){
 const {session,audio,host}=app;
 function updateSaveStatus(){if(!app.ui)return;const note=host.querySelector('.saved-note span');
  app.ui.setSaveWarning?.(app.saveWarning?app.ui.t('savingFailed'):null);
  if(note)note.textContent=app.ui.t(app.saveWarning?'savingFailed':'saved')}
 function save(current=app.state){if(!session.entered)return false;
  const saved=session.save(current);
  app.saveWarning=!saved;updateSaveStatus();return saved;
 }
 function saveSettings(){const saved=session.savePreferences(app.state.settings);
 if(session.entered)save();else if(!saved)app.homeUI?.notify(app.ui.t('savingFailed'))}
 function notify(result,success){if(!result.ok){say(app.ui.t(result.reason));
 return false}if(success)say(app.ui.t(success));save();app.ui.tick();return true}
 // Notices queue so a reward, a level-up and a milestone never overwrite one another.
 app.notices=[];app.noticeAt=0;
 // News (a milestone, a new key) waits while the player looks close: two blind readers found it in the way.
 const news=new Set();
 app.dueNotice=()=>app.storyUI?.selected||app.ui?.placement?
  app.notices.findIndex(m=>!news.has(m)):app.notices.length?0:-1;
 app.tellNews=message=>{news.add(message);say(message)};
 function say(message){if(app.notices.length<8)app.notices.push(message);
 if(app.notices.length===1&&performance.now()>=app.noticeAt)showNotice(performance.now())}
 function showNotice(now){const i=app.dueNotice();if(i<0||app.physicalActivity())return;
  const [message]=app.notices.splice(i,1);news.delete(message);app.ui.toast(message);app.noticeAt=now+2400}
 function announce(event){
  const t=app.ui.t,n=app.ui.n,say=app.tellNews;
  if(event.type==='milestone')say(`${t('milestoneReached')} ${t('ms-'+event.id+'Title')} `+
   `· +${n(event.reward)} ${t('buttons')}`);
  if(event.type==='bond'){
    say(`${t('bondUp')} ${t(event.id)} · ${t('bond'+event.level)} · +${n(event.reward)} ${t('buttons')}`);
    audio.effect('secret')}
  if(event.type==='full-house')say(`${t('fullHouse')} +${n(event.reward)} ${t('buttons')} `+
   `· ${t('streakLabel')}: ${n(event.streak)}`);
  if(event.type==='dawn'){say(event.fresh?`${t('dawnRecap')} ${n(event.wishes)} / ${n(DOLLS.length)}`:t('dawnTooSoon'));
   app.canaryMorning?.()}
  if(event.type==='sewn')say(t('sewnHint'));
  if(event.type==='first-night')say(t('firstNightHint'));
  if(event.type==='calm')say(t('calmDayOne'));
  if(event.type==='rain')say(t('arcRain'));
  if(event.type.startsWith('mischief-'))app.mischief?.event(event);
  if(event.type==='anniversary'){say(t('arcAnniversary'));audio.effect('secret')}
  if(event.type==='musicbox-dusk')say(t(event.first?'musicDuskFirst':'musicDusk'));
  if(event.type==='musicbox-midnight'){for(const id of event.stilled)say(t('musicStopped-'+id));
   if(!event.stilled.length&&event.danced.length)say(t('musicAllDance'));
   if(event.danced.length)audio.effect('musicbox')}
 }
 function showError(kind){app.fatal=true;app.syncPause();save();app.homeUI?.hide();
 document.querySelector('#loading')?.remove();if(app.ui?.panel)app.ui.close();
 const error=document.createElement('section');error.className='error-screen';error.setAttribute('role','alert');
 const h=document.createElement('h2'),p=document.createElement('p'),b=document.createElement('button');
 h.textContent=app.ui.t(kind==='context'?'contextTitle':'webglTitle');
 p.textContent=app.ui.t(kind==='context'?'contextHelp':'webglHelp');
 b.textContent=app.ui.t('reload');b.addEventListener('click',()=>location.reload());
 error.append(h,p,b);document.querySelector('#app').append(error)}
 Object.assign(app,{save,saveSettings,updateSaveStatus,notify,say,showNotice,announce,showError});
}
