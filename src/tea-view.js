import {teaPercent as percent,handLine} from './readouts.js';
import {translate,number} from './i18n.js';
import {icon} from './icons.js';
import {setText,setAttribute} from './dom-sync.js';

const fill=(text,values)=>text.replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');

// A read-only description of the same visible cups. Percentages support a
// keyboard player; no answer, score or ready flag is submitted by this UI.
// How far a short cup has come, so two pours in a row are never answered alike (blind play, 2026-12-28:
// «a little short» stood over a cup nearly empty, three times).
// «Nearly there» is true to its word: one tap (.06 of a cup) makes it ready.
export const ONE_TAP=.13;
export const shortOf=c=>c.target-c.fill<=ONE_TAP?'teaNear':c.fill/c.target<.55?'teaLow':'teaMore';
export function teaView(state,tea,{inputMode='pointer',reason=null}={}){
 if(!tea)return null;
 const locale=state.settings.locale,t=key=>translate(locale,key),n=value=>number(locale,value);
 const keyboard=inputMode==='keyboard',served=tea.phase==='served',guest=tea.mode==='guest';
 const cups=tea.cups.map(c=>fill(t('teaCupState'),{cup:n(c.id+1),fill:n(percent(c.fill)),
   target:n(percent(c.target))})+(c.overfilled?' · '+t('teaCupOverfilled'):c.ready?' · '+t('teaCupReady'):''));
 const aimed=tea.cups.findIndex(c=>c.id===tea.aimedCup),overfilled=tea.cups.some(c=>c.overfilled);
 const prefix=served?(guest?'teaGuestServed':'teaServed'):tea.ready?'teaReady':overfilled?'teaEmpty':'teaPointer';
 // Between two pours the strip says how the cups stand; while the finger pours, the rule.
 const between=!keyboard&&prefix==='teaPointer'&&!tea.pressed;
 const short=tea.cups.find(c=>c.fill>0&&!c.ready),good=tea.cups.some(c=>c.ready);
 const answer=between&&(short?shortOf(short):good&&'teaNext');
 let instructions=t(keyboard?(prefix==='teaPointer'?'teaKeyboardInstructions':prefix+'Keyboard'):prefix+'Instructions');
 const shortInstructions=keyboard&&prefix==='teaPointer'?t('teaKeyboardShort'):keyboard?instructions:
  t((answer||prefix)+'Short');
 let progress=fill(t('teaProgress'),{ready:n(tea.cups.filter(c=>c.ready).length),total:n(tea.cups.length)});
 let status=aimed>=0?cups[aimed]:t('teaAimBetween'),detail='';
 if(served){
  if(guest){progress='';status=t('story-guest-tea-2-done')}
  else{
   // A good hand is named; a hurried one is not (2026-12-24: a first cup was met with a mark). Sums and what the
   // next restoration costs are in the album, on the evenings' page.
   // A tea on its way to her is gone in a second: no mark is begun that nobody can finish reading.
   progress=tea.result?.wish?'':handLine(t,'tea',tea.result?.score??0,tea.best);status='';
  }
 }
 if(reason)status=t(reason);
 // The cups themselves show the level. Numbers stay for a keyboard player and in the screen-reader text.
 const bare=!keyboard&&!served,shownStatus=bare&&!reason?'':status,shownProgress=bare?'':progress;
 return {title:t(guest?'story-guest-tea-title':'activity-tea'),instructions,
   shortInstructions,progress,status,shownStatus,shownProgress,detail,cups};
}

// Builds the tea work surface beside #ui and returns it with the elements the surface updates.
export function mountTeaSurface(host){
 const root=document.createElement('section');root.className='tea-playfield';root.hidden=true;
 root.setAttribute('aria-labelledby','tea-work-title');
 root.innerHTML=`<header class="tea-heading"><h2 id="tea-work-title"></h2><p class="tea-progress"></p></header>
  <div class="tea-work-strip" role="region"><div class="tea-work-copy"><p
    id="tea-work-instructions"><span class="tea-cue-full"></span><span
    class="tea-cue-short" aria-hidden="true"></span></p><p id="tea-work-status"></p><p
      class="tea-work-detail"></p></div><button type="button"
    class="tea-exit" data-tea-action="exit">${icon('arrow')}<span></span></button></div>
  <div id="tea-cup-readout" class="sr-only" role="group"></div><p id="tea-work-announcement"
    class="sr-only" role="status" aria-live="polite" aria-atomic="true"></p>`;
 // #ui is rebuilt for sound, pause and locale changes. Keep this input surface
 // beside it so a refresh cannot remove a captured pointer or the Exit button.
 const mount=host.parentElement??host;mount.append(root);
 const parts={title:root.querySelector('#tea-work-title'),
   progress:root.querySelector('.tea-progress'),full:root.querySelector('.tea-cue-full'),
   short:root.querySelector('.tea-cue-short'),
     status:root.querySelector('#tea-work-status'),detail:root.querySelector('.tea-work-detail'),
   strip:root.querySelector('.tea-work-strip'),exit:root.querySelector('[data-tea-action="exit"]'),
     cups:root.querySelector('#tea-cup-readout'),announcement:root.querySelector('#tea-work-announcement')};
 return {root,parts};
}

// Writes the computed view into the work strip.
export function paintTeaView(parts,view,t){
 setText(parts.title,view.title);setText(parts.progress,view.shownProgress);parts.progress.hidden=!view.shownProgress;
 setText(parts.full,view.instructions);setText(parts.short,view.shortInstructions);
 setText(parts.status,view.shownStatus);
 parts.status.hidden=!view.shownStatus;
 setText(parts.detail,view.detail);parts.detail.hidden=!view.detail;
 setAttribute(parts.strip,'aria-label',t('teaWorkRegion'));setText(parts.exit.querySelector('span'),t('teaWorkExit'));
 setAttribute(parts.cups,'aria-label',t('teaCupList'));setText(parts.cups,view.cups.join('. '));
}
