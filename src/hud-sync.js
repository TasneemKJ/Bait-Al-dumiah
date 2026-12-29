import {nextStep} from './objective-ui.js';
import {isNight,coziness,storyStatus,visitorWaiting,physicalActivity,teaDrunkBy,
  opening} from './simulation.js';
import {houseWaits} from './sim-queries.js';
import {missing} from './sim-mischief.js';
import {createQuiet} from './quiet-hud.js';
import {updateActivityStatus} from './activities-ui.js';
import {icon} from './icons.js';
import {DOLLS} from './content.js';
import {needWord} from './readouts.js';
import {buttonsWord} from './i18n.js';

// HTML serialization expands self-closing SVG tags; compare authored content.
const authoredMarkup=new WeakMap();
function setMarkup(node,
  markup){if(authoredMarkup.get(node)!==markup){node.innerHTML=markup;authoredMarkup.set(node,markup)}}

// Language, direction, title, theme colour and accessibility classes follow the saved settings.
export function applyDocumentState(s,t){
 document.documentElement.lang=s.settings.locale;document.documentElement.dir=s.settings.locale==='ar'?'rtl':'ltr';
 document.title=t('title')+' · '+t('subtitle');
 document.querySelector('meta[name="theme-color"]').content=isNight(s)?'#302638':'#f1e7dd';
 document.body.classList.toggle('reduced-motion',s.settings.reducedMotion);
 document.body.classList.toggle('large-text',s.settings.largeText);
 document.querySelector('#world').setAttribute('aria-label',t('canvasLabel'));
}

// The lantern is the next step: the light has run out, the day's wishes are answered, or the night has no more to give.
// It left the house with the counters after five seconds, and two of two players had nothing to press (2026-12-29).
export const lampNext=s=>houseWaits(s)||(isNight(s)?!missing(s)&&!visitorWaiting(s):
 storyStatus(s).finished&&s.wishes.length>=DOLLS.length);

// The lantern itself stays at night, and by day once the stories are over: both players dug for it in the
// album, day after day (two of two, 2026-12-29). The first stories keep their quiet house.
export const lampStays=s=>lampNext(s)||isNight(s)||storyStatus(s).finished;

// Folded, the paper keeps its question or the few words of its step; open, its button is the action. Folded to a
// picture of a book, it left a beginner with nothing to do seven times (blind play, 2026-12-29).
export const paperWords=({label,folded},open)=>open?label:folded||label;

// Per-frame HUD sync: night class, clock face, counters, next clue, light and pause buttons.
export function syncHud(host,s,{t,n,panel,placement,selected}){
 document.body.classList.toggle('night',isNight(s));
 if(panel==='activities')updateActivityStatus(host,s,t,n);
 const story=storyStatus(s),values={buttons:n(s.buttons),unit:buttonsWord(s.settings.locale,s.buttons),
   cozy:n(coziness(s))+'%',wishes:story.finished?
   `${n(s.wishes.length)} / ${n(3)}`:`${n(story.index+1)} / ${n(3)}`,
     day:t('day')+' '+n(s.day),time:t(isNight(s)?'evening':houseWaits(s)?'duskLight':'morning')};
 const heading=host.querySelector('[data-story-heading]'),headingText=t(story.finished?
   'objectiveLabel':'story-'+story.chapter.id+'-title');
 if(heading&&heading.textContent!==headingText)heading.textContent=headingText;
 for(const [key,value] of Object.entries(values)){const el=host.querySelector(`[data-value="${key}"]`);
 if(el&&el.textContent!==value)el.textContent=value}
 const step=nextStep(s,t,n,host.dataset.focusRoom),{copy,ico,arrived,lesson}=step;
 const label=paperWords(step,host.querySelector('.objective').dataset.expanded!=='false');
 host.querySelector('.objective').dataset.arrived=String(Boolean(arrived));
 host.querySelector('.objective').dataset.lesson=lesson??'';
 host.querySelector('.objective').dataset.question=String(Boolean(paperWords(step,false)));
 const objective=host.querySelector('#objective-copy');if(objective.textContent!==copy)objective.textContent=copy;
 const action=host.querySelector('#objective-action');
 const content=icon(ico)+`<span>${label}</span>`+icon('arrow');setMarkup(action,content);
 const light=host.querySelector('#light-button'),
   lightHtml=icon('lantern')+`<span>${t(isNight(s)?'dawn':'night')}</span>`;setMarkup(light,lightHtml);
 const waits=String(lampNext(s));if(light.dataset&&light.dataset.waits!==waits)light.dataset.waits=waits;
 host.querySelector('.visitor-hint').hidden=!visitorWaiting(s)||Boolean(placement);
 host.querySelector('.pause-overlay').hidden=!s.paused||Boolean(panel);
 // Pause now lives in the fuse box (the settings sheet); the porter's bell replaced the badge dots.
 const pauseButton=host.querySelector('.work-dock [data-action="pause"]'),pauseLabel=t(s.paused?'resume':'pause');
 if(pauseButton&&(pauseButton.getAttribute('aria-pressed')!==String(s.paused)||pauseButton.title!==pauseLabel)){
  pauseButton.setAttribute('aria-pressed',String(s.paused));pauseButton.title=pauseLabel;
  pauseButton.innerHTML=icon(s.paused?'resume':'pause')+`<span>${pauseLabel}</span>`;
 }

 for(const el of host.querySelectorAll('[data-need]')){
  const d=s.dolls.find(v=>v.id===selected),word=d&&needWord(t,el.dataset.need,d[el.dataset.need]);
  if(word&&el.textContent!==word)el.textContent=word}
}

// Phone portrait shows the clue as a compact chip; the copy opens on demand and a dot marks an unread clue.
// Returns the clue text the player has read, or null when the clue card is not on screen.
export function syncClue(host,t,expanded,readClue){
 const aside=host.querySelector('.objective'),copy=host.querySelector('#objective-copy')?.textContent??'';
 if(!aside)return null;
 const read=expanded?copy:readClue,value=String(expanded),unread=String(copy!==read);
 if(aside.dataset.expanded!==value)aside.dataset.expanded=value;
 if(aside.dataset.unread!==unread)aside.dataset.unread=unread;
 host.querySelector('#objective-detail').hidden=!expanded;
 const toggle=aside.querySelector('.clue-toggle');
 if(toggle&&toggle.getAttribute('aria-expanded')!==value)toggle.setAttribute('aria-expanded',value);
 toggle?.setAttribute('aria-label',t(expanded?'storyFoldClue':'storyReadClue'));
 return read;
}

// Applies the quiet house's timing (src/quiet-hud.js) to the page: the paper opens and folds, the counters come and go.
export function createPaper(host,getState,{setClue,busy}){
 const quiet=createQuiet(),clock=()=>performance.now()/1000,doc=host.ownerDocument;
 const touched=e=>{if(e.target?.closest?.('.objective,dialog'))quiet.touch(clock());else quiet.away(clock())};
 doc?.addEventListener?.('pointerdown',touched,true);
 return {speaking:()=>quiet.speaking(),hush:()=>quiet.hush(),turn(open){quiet.set(clock(),open);setClue(open)},
  tell(){quiet.tell(clock());setClue(true)},
  tick(){const s=getState(),sip=Boolean(teaDrunkBy(s));
   host.dataset.sipping=String(sip);
   const view=quiet.tick(clock(),{text:host.querySelector('#objective-copy')?.textContent??'',
    first:!s.cares||Boolean(opening(s)),counters:[s.settings.locale,s.buttons,s.day].join('|'),
    busy:busy()||sip||s.paused||Boolean(physicalActivity(s)||host.dataset.objectSelected)});
   host.dataset.counters=String(view.counters||houseWaits(s)||lampNext(s));
   host.dataset.lantern=String(lampStays(s));setClue(view.paper)},
  dispose(){doc?.removeEventListener?.('pointerdown',touched,true)}};
}

// Transient notices belong to the sheet that caused them; unresolved save warnings are global.
export function createToaster(host,panelOpen=()=>false){
 let timer,transient='',warning='',transientPanel='';
 const panelKey=()=>{const panel=panelOpen();return typeof panel==='string'?panel:panel?'*':''};
 function render(){
  const message=transient||warning,el=host.querySelector('#toast');
  if(el.textContent!==message)el.textContent=message;el.classList.toggle('visible',Boolean(message));
  const panel=panelKey(),scoped=transient&&(transientPanel==='*'||transientPanel===panel);
  const panelMessage=panel?(scoped?transient:warning):'';
  if(panel&&panelMessage){
   let note=host.querySelector('.panel-notice');
   if(!note){note=document.createElement('p');note.className='panel-notice';
   note.setAttribute('role','status');host.querySelector('#sheet-content').prepend(note)}
   if(note.textContent!==panelMessage)note.textContent=panelMessage;
   note.dataset.saveWarning=String(!scoped&&Boolean(warning));
  }
 }
 return {
  show(message){
   clearTimeout(timer);transient=message;transientPanel=panelKey();render();
   timer=setTimeout(()=>{transient='';transientPanel='';render()},4500);
  },
  setWarning(message){warning=message||'';
   if(!warning){const note=host.querySelector('.panel-notice');if(note?.dataset.saveWarning==='true')note.remove()}
   render();
  },
  refresh:render,
  // A closed sheet's notice ends with it: the toast keeps its time, a reopened sheet starts clean.
  leave(){transientPanel=''},
  dispose(){clearTimeout(timer)},
 };
}

// After a ritual answer the sheet re-renders; keep focus on the control the player was using.
export function focusActivityControl(host,result,choice){
 host.querySelector(result?.complete?'.ritual-result button':choice!==undefined?
   `#sheet [data-choice="${choice}"]`:'#sheet [data-action="recall-ready"], #sheet [data-choice], '+
     '#sheet [data-action="begin-activity"]')?.focus();
}

// The sheet dialog closes on Escape and on a click on its backdrop, when the press began there too: a finger that
// touched the visitor opened its tale and, letting go, closed it 18 ms later (2026-12-29; a mouse never showed it).
export function wireSheet(host,close){
 const sheet=host.querySelector('#sheet');
 sheet.addEventListener('cancel',event=>{event.preventDefault();close()});
 let began=false;
 const outside=event=>{
  if(event.target!==sheet)return false;const r=sheet.getBoundingClientRect();
  return event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom};
 sheet.addEventListener('pointerdown',event=>{began=outside(event)});
 sheet.addEventListener('click',event=>{const ends=began&&outside(event);began=false;if(ends)close()});
 return sheet;
}

// Where focus should return after a sheet closes: the control that opened it, not a hidden dock button.
// The control that opened a sheet gets focus back when it closes (a ring key, the ribbon's inspect button); if it
// is gone or hidden, the House key on the ring, or the house itself during a ritual or without a ring.
export function focusOrigin(){return document.activeElement}
export function restoreFocus(host,origin,ritualActive){
 const fallback=(!ritualActive&&host.querySelector('.key-ring [data-key="ring"]'))||document.querySelector('#world');
 const target=origin?.isConnected&&origin.getClientRects().length?origin:fallback;
 target?.focus({preventScroll:true});
}

// Opens or folds the dock of sheet shortcuts and keeps its toggle's aria state in step.
export function setDock(host,expanded){
 const dock=host.querySelector('.dock');if(dock)dock.dataset.expanded=String(expanded);
 host.querySelector('[data-action="toggle-tools"]')?.setAttribute('aria-expanded',String(expanded));
}

// A status line at the top of a sheet, so a message stays visible behind the dialog.
export function prependNotice(root,message){
 const note=document.createElement('p');note.className='panel-notice';
 note.setAttribute('role','status');note.textContent=message;root.prepend(note);
}
