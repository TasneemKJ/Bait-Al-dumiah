// Saving, the notice queue and the fatal error screen.
import {DOLLS} from './content.js';
import {storyStatus} from './sim-core.js';
// A notice owns the voice while it is up, and the same line is not said twice within this many milliseconds.
export const NOTICE_MS=4600,REPEAT_MS=20000;
// The house's news stands back while a thing is carried, and this long after the story has turned: three messages came
// at once as the music cabinet opened, and the new question went unread (blind play, 2026-12-28).
export const TURN=20;
const storyTurns=s=>{const {held,index,step}=storyStatus(s);
 return Boolean(held)||index+step>0&&s.elapsed-s.story.lastActionAt<TURN};

// The line just said, one already waiting, or the one the object's paper is showing.
const repeats=(app,message,now)=>(message===app.lastSaid?.message&&now-app.lastSaid.at<REPEAT_MS)||
 app.notices.includes(message)||
 message===app.host.querySelector?.('.ribbon-feedback,.scene-response span')?.textContent;

// The game cannot draw: say so plainly, save, and offer one button.
function showError(app,kind,why=''){app.fatal=true;app.syncPause();app.save();app.homeUI?.hide();
 document.querySelector('#loading')?.remove();if(app.ui?.panel)app.ui.close();
 const error=document.createElement('section');error.className='error-screen';error.setAttribute('role','alert');
 const h=document.createElement('h2'),p=document.createElement('p'),b=document.createElement('button');
 h.textContent=app.ui.t(kind==='context'?'contextTitle':'webglTitle');
 p.textContent=app.ui.t(kind==='context'?'contextHelp':'webglHelp');
 b.textContent=app.ui.t('reload');b.addEventListener('click',()=>location.reload());
 error.append(h,p,b);
 if(why){const s=document.createElement('small');s.dir='ltr';s.textContent=why;error.append(s)}
 document.querySelector('#app').append(error)}

// While a thing is missing nothing says the house needs nobody, and the pointer to the visitor waits its turn (a
// buyer left the search for it, 2026-12-28).
function holdNight(app,pointed=false){const calm=app.ui.t('calmDayOne'),hint=app.ui.t('firstNightHint');
 app.pointerHeld||=pointed||app.notices.includes(hint);
 app.notices.splice(0,Infinity,...app.notices.filter(m=>m!==calm&&m!==hint));
 app.mischiefOver=()=>{const held=app.pointerHeld;app.pointerHeld=false;app.mischiefOver=null;
  if(held)app.tellNews(hint)}}

const APP_NEWS=new Set(['milestone','bond','full-house','sewn']);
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
 function notify(result,success){app.ui.hushPaper?.();if(!result.ok){answer(app.ui.t(result.reason));
 return false}if(success)say(app.ui.t(success));save();app.ui.tick();return true}
 // Notices queue so a reward, a level-up and a milestone never overwrite one another.
 app.notices=[];app.noticeAt=0;
 // News (a milestone, a new key) waits while the player looks close: two blind readers found it in the way.
 const news=new Set();
 app.dueNotice=()=>app.storyUI?.selected||app.ui?.placement||storyTurns(app.state)?
  app.notices.findIndex(m=>!news.has(m)):app.notices.length?0:-1;
 app.tellNews=message=>{news.add(message);say(message)};
 function say(message){if(repeats(app,message,performance.now()))return;
  if(app.notices.length<8)app.notices.push(message);
 if(app.notices.length===1&&performance.now()>=app.noticeAt)showNotice(performance.now())}
 // The answer to a touch goes before any waiting news.
 function answer(message){if(repeats(app,message,performance.now()))return;
  app.notices.unshift(message);app.noticeAt=0;app.ui.hushPaper?.();showNotice(performance.now())}
 function showNotice(now){const i=app.dueNotice();
  if(i<0||app.physicalActivity()||app.mischief?.line||app.ui.paperSpeaking?.())return;
  const [message]=app.notices.splice(i,1);news.delete(message);app.ui.hushPaper?.();app.ui.toast(message);
  app.lastSaid={message,at:now};app.noticeAt=now+NOTICE_MS}
 function announce(event){
  const t=app.ui.t,n=app.ui.n,say=app.tellNews;
  // Until the first story is over only the house speaks; the album keeps the rest. Sums are the counter's.
  if(APP_NEWS.has(event.type)&&storyStatus(app.state).index===0)return;
  if(event.type==='milestone')say(`${t('milestoneReached')} ${t('ms-'+event.id+'Title')}`);
  if(event.type==='bond'){
    say(`${t('bondUp')} ${t(event.id)} · ${t('bond'+event.level)}`);
    audio.effect('secret')}
  if(event.type==='full-house')say(event.streak>1?`${t('fullHouse')} ${t('streakLabel')}: ${n(event.streak)}`:
   t('fullHouse'));
  if(event.type==='dawn'){say(event.fresh?`${t('dawnRecap')} ${n(event.wishes)} / ${n(DOLLS.length)}`:t('dawnTooSoon'));
   app.canaryMorning?.()}
  if(event.type==='sewn')say(t('sewnHint'));
  // The game tells the theft first and the pointer after it.
  if(event.type==='first-night'){if(app.state.mischief?.item)holdNight(app,true);else say(t('firstNightHint'))}
  if(event.type==='calm')say(t('calmDayOne'));
  if(event.type==='evening-waits')say(t('eveningWaits'));
  if(event.type==='rain')say(t('arcRain'));
  if(event.type==='mischief-take')holdNight(app);
  if(event.type.startsWith('mischief-'))app.mischief?.event(event);
  if(event.type==='anniversary'){say(t('arcAnniversary'));audio.effect('secret')}
  if(event.type==='musicbox-dusk')say(t(event.first?'musicDuskFirst':'musicDusk'));
  if(event.type==='musicbox-midnight'){for(const id of event.stilled)say(t('musicStopped-'+id));
   if(!event.stilled.length&&event.danced.length)say(t('musicAllDance'));
   if(event.danced.length)audio.effect('musicbox')}
 }
 Object.assign(app,{save,saveSettings,updateSaveStatus,notify,say,answer,showNotice,announce,
  showError:(kind,why)=>showError(app,kind,why)});
}
