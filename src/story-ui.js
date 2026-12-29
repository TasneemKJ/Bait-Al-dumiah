import {STORY_ITEMS,INTERACTIVE_PROPS,STORY_QUESTIONS} from './content.js';
import {storyStatus,tuneInBloom,clothAtHand,storyPointing,storyPicks,storySigns,helpShows,opening,placeFirst,
  workedAt,nextSign,physicalActivity} from './simulation.js';
import {objectInfo,sceneObjectAction} from './object-ui.js';
import {translate,number} from './i18n.js';
import {icon} from './icons.js';
import {createCarryGesture} from './carry-gesture.js';

// A sign just looked at asks the next question on its own paper, after a moment to look (blind play, 2026-12-28: four
// of five stood at the thread board with the clue found, and only the house, behind the close look, had moved on).
export const signAsks=(s,key)=>{const id=String(key??'').slice(5);
 return !storyPointing(s)&&storySigns(s).includes(id)&&Boolean(s.story.seen?.includes(id))};
export function storyObjective(s,t,focusedRoom=null){
 const status=storyStatus(s);if(status.finished)return null;
 const prop=INTERACTIVE_PROPS.find(p=>p.id===status.next.object);
 const id=`story-${status.chapter.id}-${status.step}`;
 // A question stays a question: help comes when asked, one turn at a time (story-<chapter>-<step>-help-<n>).
 if(STORY_QUESTIONS[status.chapter.id]&&!(storyPointing(s)&&s.story.help===0)){const n=s.story.help??0;
  const signs=storySigns(s),seen=signs.filter(k=>s.story.seen?.includes(k)),
   told=n&&(storyPointing(s)||!seen.includes(signs[n-1]));
  const place=!n&&placeFirst(s),known=place?'go':!seen.length?'ask':'seen-'+(seen.length===signs.length?'both':seen[0]);
  // The folded tag follows the question: «which thread?» stood there long after the colour was known.
  const tag=`${id}-short-${known}`,own=t(tag),work=workedAt(s),next=!n&&!place&&nextSign(s);
  // Both signs known: the paper goes to where they are used, and beside it the hint is back.
  const ready=!n&&work?.ready&&focusedRoom!==objectInfo(s,work.key).room;
  return {goes:Boolean(place||ready&&own!==tag),copy:t(told?`${id}-help-${n}`:`${id}-${known}`),
   folded:own===tag?t(`${id}-short`):own,
   label:t(helpLabel(s)),
   ico:status.chapter.icon,action:storyPointing(s)?'story-hint':'story-help',value:prop.room,arrived:false,
   ...(next&&{label:t('to-'+next),action:'select-object',value:'prop:'+next}),
   ...((opening(s)||place)&&{label:t(id+'-look'),action:'select-object',value:'prop:'+(place||signs[0])}),
   ...(ready&&{label:t(id+'-back'),action:'select-object',value:work.key})}}
 const arrived=focusedRoom===prop.room;
 return {copy:t(`story-${status.chapter.id}-${status.step}-clue`),label:arrived?t('storyFindObject').replace('{object}',
   t('object-'+prop.id).replace(/^The /,'the ')):t('storyFindRoom').replace('{room}',t(prop.room+'In')),
     ico:status.chapter.icon,action:'story-hint',value:prop.room,arrived};
}
export function storyMemoriesMarkup(s,t){
 const status=storyStatus(s);if(!status.completed.length)return '';
 return `<section class="story-memories"><h3
   class="section-heading">${t('storyMemories')}</h3>${status.completed.map(id=>`<article><span
   aria-hidden="true">✦</span><div><h4>${t('story-'+id+'-title')}</h4><p
     >${t('story-'+id+'-memory')}</p></div></article>`).join('')}</section>`;
}

// Which side of the screen an off-screen target lies on (null when it is on screen or unknown), so the held
// item's chip can point at it. The larger overshoot wins.
export function targetDirection(point,width,height,pad=12){
 if(!point||![point.x,point.y,width,height].every(Number.isFinite))return null;
 const over={left:pad-point.x,right:point.x-(width-pad),up:pad-point.y,down:point.y-(height-pad)};
 const side=Object.keys(over).reduce((a,b)=>over[b]>over[a]?b:a);
 return over[side]>0?side:null;
}

// A held item and a small scene ribbon. Neither pauses nor obscures the room.
// Physical input uses the same simulation command as keyboard activation.
// The papers keep one place at the bottom: the camera leans in and leaves it free (lean-camera.js). Messages stand on
// the highest paper, never over it (the same fault in six of six plays, 2026-12-22).
export function liftMessages(host){
 const tops=[...host.querySelectorAll('.object-ribbon,.held-item,.scene-response,.placement')]
   .filter(n=>n.getClientRects().length)
  .map(n=>n.getBoundingClientRect().top),floor=host.getBoundingClientRect().bottom;
 const lift=tops.length?Math.round(floor-Math.min(...tops)+10)+'px':'';
 if(host.style.getPropertyValue('--paper-lift')===lift)return;
 if(lift)host.style.setProperty('--paper-lift',lift);else host.style.removeProperty('--paper-lift');
 host.dataset.papers=String(Boolean(lift));
}

const helpLabel=s=>storyPointing(s)||helpShows(s)?'storyGoThere':s.story.help?'storyMoreHelp':'storyHelp';
// Where a riddle is worked, the signs already seen can be looked at again without leaving to search for them. A tune
// already touched keeps the way to its next sign here, and a question whose signs are all known has its hint.
// What is in view beside the cylinder needs no way back to it: the string's flowers and, once found, the cloth.
const inView=(s,id)=>id==='flower-string'&&tuneInBloom(s)||id==='flower-cloth'&&clothAtHand(s);
function againMarkup(s,key,t){
 const work=workedAt(s),here=work?.key===key,seen=here?work.seen.filter(id=>!inView(s,id)):[];
 const next=here&&nextSign(s)&&sceneObjectAction(s,key)?.action!=='select-object'?nextSign(s):null;
 const asks=!work&&!nextSign(s)&&signAsks(s,key);if(!seen.length&&!next&&!asks)return '';
 return `<div class="sign-again">${seen.length?`<small>${t('storyLookAgain')}</small>`:''}${seen.map(id=>
  `<button type="button" data-scene-action="again" data-again="prop:${id}">${t('again-'+id)}</button>`).join('')}${
  next?`<button type="button" data-scene-action="again" data-again="prop:${next}">${t('to-'+next)}</button>`:''}${
  asks?`<button type="button" data-scene-action="help">${t(helpLabel(s))}</button>`:''}</div>`;
}
// The held item token, the selection paper and the scene response.
// What the player holds names where it goes (blind runs 2026-12-08: "Drag to an object" sent the thread to the kettle).
export function storyMarkup(s,{t:raw,held,object,action,feedback}){
 const quiet=Boolean(held)&&!storyPointing(s);
 const next=held?storyStatus(s).next?.object:null,place=next?raw('object-'+next):'';
 const t=k=>raw(k).replace('{place}',place);
 const label=action?t(action.label).replace('{item}',t('held-'+action.item)):'';
 if(quiet&&['storyDropMiss','storyHeldNotHere'].includes(feedback?.message))
  feedback={...feedback,message:'storyNotHere'};
 const prompt=object&&storyPicks(s)?.key==='prop:'+object.id;
 const hint=t(quiet?'storyTryIt':'storyDragHint'),short=quiet?'':`<em>${t('storyDragShort')}</em>`;
 // The tune has one paper: a second one naming the same thing lifted it over the last bead (2026-12-28).
 const tune=Boolean(prompt&&storyPicks(s).play),blooms=tune&&tuneInBloom(s);
 const picking=blooms?clothAtHand(s)?'pattern':'blooms':object?.id;
 // Where the answer is given, the question stands until its signs are known.
 const leads=prompt&&action?.action==='select-object',asks=object?.sign&&signAsks(s,'prop:'+object.id);
 const response=feedback?`<p class="scene-response ${feedback.complete?
   'chapter-finished':''}" role="status">${feedback.complete?
   icon('check'):''}<span>${t(feedback.message)}</span>${feedback.reward?
     `<small>+${number(s.settings.locale,feedback.reward)} ${icon('button')}</small>`:''}</p>`:'';
 return `${held&&!tune?
   `<button type="button" class="held-item" data-scene-action="held" data-held-item="${held.id}"
   aria-label="${t('held-'+held.id)}. ${hint}" title="${hint}"><span
   class="held-art">${icon(held.icon)}</span><span><small>${t('storyInHand')}</small><strong
     >${t('held-'+held.id)}</strong>${short}</span></button>`:''}
  ${object?`<div class="object-ribbon${tune?' tune-paper':''}${
    action?.action!=='select-object'?'':nextSign(s)?' leads-on':' leads-back'}" aria-label="${
    t('selectedObject')}"><span class="ribbon-emblem"
    aria-hidden="true">${icon(object.icon)}</span><div
      class="ribbon-copy"><small>${t(object.room+'Short')}</small><h2>${
         t(tune?'object-tune':object.title)}</h2><p
    ${feedback?'class="ribbon-feedback" role="status"':asks?'class="sign-asks" role="status"':''}>${feedback?
      t(feedback.message):prompt&&!leads?t('storyPick-'+picking):asks||leads?storyObjective(s,raw).copy:object.sign?'':
      t(object.story)}</p></div>${action?`<button type="button" class="scene-primary"
      data-scene-action="activate" ${action.disabled?'disabled':''}>${icon(action.icon??
    'spark')}<span>${label}</span></button>`:''}${object.prop?'':`<button type="button"
      class="icon-button scene-inspect" data-scene-action="inspect"
    aria-label="${t('storyInspect')}">${icon('plus')}</button>`}<button type="button" class="icon-button"
      data-scene-action="close" aria-label="${t('close')}">${icon('close')}</button>${object.prop?
    againMarkup(s,'prop:'+object.id,t):''}</div>`:''}
  ${object?'':response}`;
}

// Drag-and-drop of the carried story item: one deliberate pointer lifts it, a ghost follows the finger,
// and the release point is handed to the game to resolve against the house.
function createCarryDrag(root,ghost,dispatch){
 const gesture=createCarryGesture();
 let pointer=null,token=null,skipClick=false;
 function cancel(){
  gesture.cancel();ghost.hidden=true;root.classList.remove('carrying');
  const held=token,id=pointer;pointer=null;token=null;
  if(held&&id!==null){try{held.releasePointerCapture(id)}catch{}}
  if(id!==null)dispatch('carry-end');
 }
 root.addEventListener('pointerdown',e=>{
  const item=e.target.closest('.held-item');if(!item||root.hidden||!gesture.down(e))return;
  pointer=e.pointerId;token=item;item.setPointerCapture(e.pointerId);skipClick=false;dispatch('carry-start');
  ghost.innerHTML=item.querySelector('.held-art').innerHTML;e.stopPropagation();
 });
 root.addEventListener('pointermove',e=>{
  if(!gesture.move(e))return;ghost.hidden=false;root.classList.add('carrying');
  ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';e.preventDefault();
 });
 root.addEventListener('pointerup',e=>{
  if(e.pointerId!==pointer)return;
  const point=gesture.up(e);skipClick=Boolean(point);cancel();
  if(point){e.preventDefault();dispatch('drop-story-item',point)}
 });
 root.addEventListener('pointercancel',cancel);
 root.addEventListener('lostpointercapture',e=>{if(e.pointerId===pointer)cancel()});
 return {cancel,get active(){return pointer!==null},
  // A drop ends with a click on the token; that click is the drag, not a request for a hint.
  consumeClick(){const skip=skipClick;skipClick=false;return skip}};
}

// Points the held item's chip toward its target when the target is off screen (data-target-dir, drawn by css).
function syncTargetDir(root,host,st,project,pointing=true){
 const pt=st.held&&st.next&&pointing?project('prop:'+st.next.object):null,
   dir=targetDirection(pt,host.clientWidth,host.clientHeight)||'';
 if((root.dataset.targetDir||'')===dir)return;
 if(dir)root.dataset.targetDir=dir;else delete root.dataset.targetDir;
}

// Touched again, the sign asks at once.
function askAgain(root){const line=root.querySelector('.sign-asks');if(!line)return;
 line.classList.remove('asked');void line.offsetWidth;line.classList.add('asked')}
export function createStoryUI(host,getState,dispatch,project=()=>null){
 const root=document.createElement('section');root.className='story-playfield';
 const ghost=document.createElement('div');ghost.className='carry-ghost';
 ghost.hidden=true;ghost.setAttribute('aria-hidden','true');
 const drag=createCarryDrag(root,ghost,dispatch),cancelDrag=drag.cancel;
 let selected=null,signature='',feedback=null,previousFocus=null;const t=key=>translate(getState().settings.locale,key);
 const current=()=>objectInfo(getState(),selected);
 function placeRibbon(){
  if(drag.active)return; // Never move paper or a drop target mid-gesture.
  liftMessages(host);
  syncTargetDir(root,host,storyStatus(getState()),project,storyPointing(getState()));
 }
 function update(){
  if(!root.isConnected)host.append(root);if(!ghost.isConnected)host.append(ghost);
  const s=getState(),status=storyStatus(s),
    hidden=Boolean(host.querySelector('dialog[open],.error-screen'))||s.paused||
    Boolean(physicalActivity(s))||host.querySelector('.placement')?.hidden===false;
  root.hidden=hidden;if(hidden)cancelDrag();
  if(selected&&!current())selected=null;host.dataset.objectSelected=selected??'';
  const action=sceneObjectAction(s,selected),object=current(),held=STORY_ITEMS.find(i=>i.id===status.held);
  const next=JSON.stringify([s.settings.locale,selected,status.index,status.step,held?.id,
    action?.action,action?.disabled,signAsks(s,selected),s.story.help,s.story.seen,
    object?.active,object?.rotation,object?.tendedDay,feedback]);
  if(signature===next){placeRibbon();return}
  // A state change cannot leave a stale item image being dragged after use/reset.
  if(drag.active)cancelDrag();
  const focused=root.contains(document.activeElement)?document.activeElement.dataset.sceneAction:null;
  signature=next;
  root.innerHTML=storyMarkup(s,{t,held,object,action,feedback});
  placeRibbon();
  if(focused)root.querySelector(`[data-scene-action="${focused}"]`)?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
  const button=e.target.closest('[data-scene-action]');if(!button||button.disabled)return;e.stopPropagation();
  if(button.dataset.again)dispatch('select-object',button.dataset.again);
  if(button.dataset.sceneAction==='held'){if(!drag.consumeClick())dispatch('story-hint');return}
  if(button.dataset.sceneAction==='activate')dispatch('activate-object',selected);
  if(button.dataset.sceneAction==='inspect')dispatch('inspect-object',selected);
  if(button.dataset.sceneAction==='close')dispatch('deselect-object');
  if(button.dataset.sceneAction==='help')dispatch('story-help');
 });
 update();
 return {
  get selected(){return selected},
  select(key){if(!objectInfo(getState(),key))return false;
  if(key!==selected)previousFocus=document.activeElement;selected=key;feedback=null;update();
  if(previousFocus?.matches('[data-object]'))root.querySelector('[data-scene-action="activate"]')?.focus({
    preventScroll:true});return true},
  clear(restoreFocus=false){cancelDrag();selected=null;feedback=null;update();
  if(restoreFocus){const origin=previousFocus?.matches('[data-object]')?
    host.querySelector('[data-object-toggle]'):previousFocus;
  if(origin?.isConnected&&origin.getClientRects().length)origin.focus({preventScroll:true});
  else document.querySelector('#world')?.focus({preventScroll:true})}},
  respond(message,complete=false,reward=0){feedback=message?{message,complete,reward}:null;update()},
  get feedback(){return feedback},
  get asking(){return signAsks(getState(),selected)},ask(){askAgain(root)},
  update,cancelDrag,layout:placeRibbon,
  dispose(){cancelDrag();root.remove();ghost.remove()},
 };
}
