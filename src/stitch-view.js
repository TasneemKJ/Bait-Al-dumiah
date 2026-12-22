import {restorationReady,stitchSectionProgress} from './simulation.js';
import {stitchCoordinate as coordinate,handWord} from './readouts.js';
import {translate,number} from './i18n.js';
import {icon} from './icons.js';
import {setText,setAttribute} from './dom-sync.js';

const fill=(text,values)=>text.replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');
export const point=value=>Number.isFinite(value?.x)&&Number.isFinite(value?.y);

// This describes accepted work and actual needle/guide positions. The only
// changing announcements are section, repair and finish transitions.
export function stitchView(state,stitch,{inputMode='pointer',reason=null}={}){
 if(!stitch)return null;
 const locale=state.settings.locale,t=key=>translate(locale,key),n=value=>number(locale,value);
 const keyboard=inputMode==='keyboard',finished=stitch.phase==='finished',mend=stitch.mode==='mend';
 const total=stitch.sections.length,covered=stitch.completedSections>=total;
 const {section,percent}=stitchSectionProgress(stitch);
 const prefix=finished?(mend?'stitchMendFinished':'stitchFinished'):covered?
   'stitchReady':stitch.loose?'stitchRepair':'stitchPointer';
 const instructions=t(keyboard?(prefix==='stitchPointer'?
   'stitchKeyboardInstructions':prefix+'Keyboard'):prefix+'Instructions');
 const shortInstructions=keyboard&&prefix==='stitchPointer'?
   t('stitchKeyboardShort'):keyboard?instructions:t(prefix+'Short');
 let progress=fill(t('stitchProgress'),{done:n(stitch.completedSections),total:n(total)});
 let status=covered?t('stitchReadyStatus'):stitch.loose?t('stitchLoose'):fill(t('stitchSectionProgress'),
   {section:n(section),percent:n(percent)}),detail='';
 const position=(key,value)=>fill(t(key),{x:n(coordinate(value.x)),y:n(coordinate(value.y))});
 let readout=position('stitchNeedlePosition',stitch.needle);
 if(stitch.nextGuidePoint)readout+=' '+position('stitchGuidePosition',stitch.nextGuidePoint);
 readout+=' '+t('stitchAxisInstructions');
 if(finished){
  if(mend){progress='';status=t('story-mended-friend-1-done')}
  else{
   progress=fill(t('stitchScore'),{score:handWord(t,stitch.result?.score??0)});
   if(stitch.best>(stitch.result?.score??0))progress+=' · '+fill(t('stitchBest'),{score:handWord(t,stitch.best)});
   status=stitch.result?.practice?t('practiceLabel'):t('activityReward')+' +'+n((stitch.result?.reward??
     0)+(stitch.result?.bonus??0))+' '+t('buttons');
   const next=restorationReady(state,'studio');
   detail=next.complete?t('stitchHomeRestored'):fill(t(next.ready?
     'stitchRestoreReady':'stitchRestoreGoal'),{earned:n(state.activities.mastery.stitch),
       needed:n(next.required),cost:n(next.cost)});
  }
 }
 if(reason)status=t(reason);
 return {title:t(mend?'stitchMendTitle':'activity-stitch'),instructions,shortInstructions,
   progress,status,detail,readout};
}

// Builds the stitch work surface beside #ui and returns it with the elements the surface updates.
export function mountStitchSurface(host){
 const root=document.createElement('section');root.className='stitch-playfield';root.hidden=true;
 root.setAttribute('aria-labelledby','stitch-work-title');
 root.innerHTML=
  '<header class="stitch-heading"><h2 id="stitch-work-title"></h2><p class="stitch-progress"></p></header>'+
  '<div class="stitch-work-strip" role="region"><div class="stitch-work-copy"><p id="stitch-work-instructions">'+
    '<span class="stitch-cue-full"></span><span class="stitch-cue-short" aria-hidden="true"></span></p>'+
    '<p id="stitch-work-status"></p><p class="stitch-work-detail"></p></div><button type="button" class="stitch-exit"'+
    ' data-stitch-action="exit">'+icon('arrow')+'<span></span></button></div>'+
  '<p id="stitch-needle-readout" class="sr-only"></p>'+
  '<p id="stitch-work-announcement" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></p>';
 // House controls rebuild for sound, pause and locale. Keep the work surface
 // beside #ui so those refreshes cannot detach its controls or pointer capture.
 const mount=host.parentElement??host;mount.append(root);
 const parts={title:root.querySelector('#stitch-work-title'),progress:root.querySelector('.stitch-progress'),
   full:root.querySelector('.stitch-cue-full'),
     short:root.querySelector('.stitch-cue-short'),status:root.querySelector('#stitch-work-status'),
   detail:root.querySelector('.stitch-work-detail'),strip:root.querySelector('.stitch-work-strip'),
   exit:root.querySelector('[data-stitch-action="exit"]'),
     readout:root.querySelector('#stitch-needle-readout'),announcement:root.querySelector('#stitch-work-announcement')};
 return {root,parts};
}

// Writes the computed view into the work strip.
export function paintStitchView(parts,view,t){
  setText(parts.title,view.title);setText(parts.progress,view.progress);parts.progress.hidden=!view.progress;
  setText(parts.full,view.instructions);setText(parts.short,view.shortInstructions);setText(parts.status,view.status);
  setText(parts.detail,view.detail);parts.detail.hidden=!view.detail;
  setAttribute(parts.strip,'aria-label',t('stitchWorkRegion'));
  setText(parts.exit.querySelector('span'),t('stitchWorkExit'));
  setAttribute(parts.readout,'aria-label',t('stitchNeedleReadout'));setText(parts.readout,view.readout);
}
