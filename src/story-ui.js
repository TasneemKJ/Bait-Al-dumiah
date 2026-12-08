import {STORY_ITEMS,INTERACTIVE_PROPS} from './content.js';
import {storyStatus,physicalActivity} from './simulation.js';
import {objectInfo,sceneObjectAction} from './object-ui.js';
import {translate,number} from './i18n.js';
import {icon} from './icons.js';
import {createCarryGesture} from './carry-gesture.js';

export function storyObjective(s,t,focusedRoom=null){
 const status=storyStatus(s);if(status.finished)return null;
 const prop=INTERACTIVE_PROPS.find(p=>p.id===status.next.object);
 const arrived=focusedRoom===prop.room;
 return {copy:t(`story-${status.chapter.id}-${status.step}-clue`),label:arrived?t('storyFindObject').replace('{object}',
   t('object-'+prop.id)):t('storyFindRoom').replace('{room}',t(prop.room+'In')),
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

// Pick the edge with the greater clear distance from the actual selected
// screen point. This changes paper placement, never input or the camera.
export function ribbonEdge(y,top,bottom,height){
 if(![y,top,bottom,height].every(Number.isFinite))return 'bottom';
 const topClear=Math.max(top-y,y-top-height),bottomClear=Math.max(bottom-height-y,y-bottom);
 return topClear>bottomClear?'top':'bottom';
}

// Measured paper placement policy, separate from camera/input state.
export function ribbonPlacement({width,height,y,rect,upper=[],bottom,safeTop=0}){
 const portrait=width<=680&&height>width,landscape=height<=560&&width>height;
 if(!portrait&&!landscape)return {edge:'bottom',top:12};
 let top=Math.max(12,Number.isFinite(safeTop)?safeTop:0);
 for(const region of upper){
  if(![region.left,region.right,region.bottom].every(Number.isFinite))continue;
  if(region.right>rect.left&&region.left<rect.right)top=Math.max(top,region.bottom+12);
 }
 return {edge:ribbonEdge(y,top,bottom,rect.height),top};
}

// A held item and a small scene ribbon. Neither pauses nor obscures the room.
// Physical input uses the same simulation command as keyboard activation.
// Places the selection paper above or below the touched object, clear of the other HUD cards.
function layoutRibbon(root,host,pointOf){
 const ribbon=root.querySelector('.object-ribbon');
 if(!ribbon)return;
 const bounds=host.getBoundingClientRect(),portrait=bounds.width<=680&&bounds.height>bounds.width,
   landscape=bounds.height<=560&&bounds.width>bounds.height;
 if(!portrait&&!landscape){if(root.dataset.ribbonEdge!=='bottom')root.dataset.ribbonEdge='bottom';return}
 const point=pointOf(),paper=ribbon.getBoundingClientRect();
 const roomEdge=host.querySelector('.room-views')?.getBoundingClientRect();
 const upper=[...host.querySelectorAll('.brand,.house-status,.time-tools,.objective,.visitor-hint')].flatMap(node=>{
  if(!node.getClientRects().length)return [];const style=getComputedStyle(node);
  if(style.visibility==='hidden'||style.display==='none')return [];
  const r=node.getBoundingClientRect();
  return [{left:r.left-bounds.left,right:r.right-bounds.left,bottom:r.bottom-bounds.top}];
 });
 // Portrait paper clears navigation and the held token. Short landscape
 // keeps its authored 75px lower edge; side controls do not fill the center.
 const bottom=landscape?bounds.height-75:(roomEdge?.top??
   bounds.bottom-112)-bounds.top-14-(root.querySelector('.held-item')?64:0);
 const safeTop=parseFloat(getComputedStyle(host).getPropertyValue('--ribbon-safe-top'))||0;
 const {edge,top}=ribbonPlacement({width:bounds.width,height:bounds.height,y:point?.y,
  rect:{left:paper.left-bounds.left,right:paper.right-bounds.left,height:paper.height},upper,bottom,safeTop});
 if(root.style.getPropertyValue('--ribbon-top')!==top+'px')root.style.setProperty('--ribbon-top',top+'px');
 if(root.dataset.ribbonEdge!==edge)root.dataset.ribbonEdge=edge;
}

// The held item token, the selection paper and the scene response.
// What the player holds names where it goes (blind runs 2026-12-08: "Drag to an object" sent the thread to the kettle).
export function storyMarkup(s,{t:raw,held,object,action,feedback}){
 const next=held?storyStatus(s).next?.object:null,place=next?raw('object-'+next):'';
 const t=k=>raw(k).replace('{place}',place);
 const label=action?t(action.label).replace('{item}',t('held-'+action.item)):'';
 const response=feedback?`<p class="scene-response ${feedback.complete?
   'chapter-finished':''}" role="status">${feedback.complete?
   icon('check'):''}<span>${t(feedback.message)}</span>${feedback.reward?
     `<small>+${number(s.settings.locale,feedback.reward)} ${icon('button')}</small>`:''}</p>`:'';
 return `${held?
   `<button type="button" class="held-item" data-scene-action="held" data-held-item="${held.id}"
   aria-label="${t('held-'+held.id)}. ${t('storyDragHint')}" title="${t('storyDragHint')}"><span
   class="held-art">${icon(held.icon)}</span><span><small>${t('storyInHand')}</small><strong
     >${t('held-'+held.id)}</strong><em>${t('storyDragShort')}</em></span></button>`:''}
  ${object?`<div class="object-ribbon" aria-label="${t('selectedObject')}"><span class="ribbon-emblem"
    aria-hidden="true">${icon(object.icon)}</span><div
      class="ribbon-copy"><small>${t(object.room+'Short')}</small><h2>${t(object.title)}</h2><p
    ${feedback?'class="ribbon-feedback" role="status"':''}>${feedback?
      t(feedback.message):t('storyTouchAgain').replace('{action}',
    label)}</p></div><button type="button" class="scene-primary"
      data-scene-action="activate" ${action?.disabled?'disabled':''}>${icon(action?.icon??
    'spark')}<span>${label}</span></button><button type="button"
      class="icon-button scene-inspect" data-scene-action="inspect"
    aria-label="${t('storyInspect')}">${icon('plus')}</button><button type="button" class="icon-button"
      data-scene-action="close" aria-label="${t('close')}">${icon('close')}</button></div>`:''}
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
function syncTargetDir(root,host,st,project){
 const pt=st.held&&st.next?project('prop:'+st.next.object):null,
   dir=targetDirection(pt,host.clientWidth,host.clientHeight)||'';
 if((root.dataset.targetDir||'')===dir)return;
 if(dir)root.dataset.targetDir=dir;else delete root.dataset.targetDir;
}

export function createStoryUI(host,getState,dispatch,project=()=>null){
 const root=document.createElement('section');root.className='story-playfield';
 const ghost=document.createElement('div');ghost.className='carry-ghost';
 ghost.hidden=true;ghost.setAttribute('aria-hidden','true');
 const drag=createCarryDrag(root,ghost,dispatch),cancelDrag=drag.cancel;
 let selected=null,signature='',feedback=null,previousFocus=null;
 const t=key=>translate(getState().settings.locale,key);
 const current=()=>objectInfo(getState(),selected);
 function placeRibbon(){
  if(drag.active)return; // Never move paper or a drop target mid-gesture.
  layoutRibbon(root,host,()=>project(selected));
  syncTargetDir(root,host,storyStatus(getState()),project);
 }
 function update(){
  if(!root.isConnected)host.append(root);if(!ghost.isConnected)host.append(ghost);
  const s=getState(),status=storyStatus(s),
    hidden=Boolean(host.querySelector('dialog[open],.error-screen'))||s.paused||
    Boolean(physicalActivity(s))||host.querySelector('.placement')?.hidden===false;
  root.hidden=hidden;if(hidden)cancelDrag();
  if(selected&&!current())selected=null;
  host.dataset.objectSelected=selected??'';
  const action=sceneObjectAction(s,selected),object=current(),held=STORY_ITEMS.find(i=>i.id===status.held);
  const next=JSON.stringify([s.settings.locale,selected,status.index,status.step,held?.id,
    action?.disabled,object?.active,object?.rotation,object?.tendedDay,feedback]);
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
  const button=e.target.closest('[data-scene-action]');if(!button||button.disabled)return;
  e.stopPropagation();
  if(button.dataset.sceneAction==='held'){if(!drag.consumeClick())dispatch('story-hint');return}
  if(button.dataset.sceneAction==='activate')dispatch('activate-object',selected);
  if(button.dataset.sceneAction==='inspect')dispatch('inspect-object',selected);
  if(button.dataset.sceneAction==='close')dispatch('deselect-object');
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
  respond(message,complete=false,reward=0){feedback={message,complete,reward};update()},
  get feedback(){return feedback},
  update,cancelDrag,layout:placeRibbon,
  dispose(){cancelDrag();root.remove();ghost.remove()},
 };
}
