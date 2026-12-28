// The house for keyboard and VoiceOver (round 5): the canvas cannot be read, so every room, doll and thing the
// house can act on is also a button in a visually hidden list, in the page's tab order. Activating one does what
// a touch on it does (main.js accessPick). It shows only while it holds keyboard focus, so a touch player sees
// nothing new; VoiceOver reads it in either language.
import {INTERACTIVE_PROPS,ROOMS,MUSIC_BOXES} from './content.js';
import {missing,musicStatus,slateMark,storyStatus,storyPicks,tuneInBloom} from './simulation.js';

// A story sign is read as it looks (the stitches left in the bear, the leaf on the board), and an open
// place offers what lies in it, so the stories can be worked out by ear (2026-12-22).
function propEntries(s,r,selected){
 const st=storyStatus(s),first=st.index===0,picks=storyPicks(s),out=[];
 for(const p of INTERACTIVE_PROPS.filter(x=>x.room===r.id)){
  if(p.id==='noor-bear'&&first&&st.step===2)continue;
  const e={room:r.id,label:'object-'+p.id,pick:{object:'prop:'+p.id,room:r.id}};
  if(p.sign)e.seen=`object-${p.id}${p.mends&&!first?'MendedStory':'Story'}`;
  if(p.slate)e.seen='slate-'+(slateMark(s,r.id)??'blank');
  if(p.id==='doorstep'&&st.index===2)e.seen='object-doorstepMarksStory';out.push(e);
  if(picks?.key!==e.pick.object||selected!==picks.key)continue;
  const bloom=tuneInBloom(s);
  picks.picks.forEach((id,i)=>out.push({room:r.id,label:'pick-'+(bloom?id.replace('pin','bloom'):id),
   pick:{pick:id,at:picks.key,room:r.id},
   ...(picks.play?{seen:'pick-stem-'+s.story.pins[i]}:{})}));
 }
 return out;
}
export function accessEntries(s,selected=null){
 const out=[],music=musicStatus(s),trail=missing(s)?.room;
 for(const r of ROOMS){
  out.push({room:r.id,label:null,pick:{roomTap:r.id}});
  for(const d of s.dolls.filter(x=>x.room===r.id))out.push({room:r.id,label:d.id,pick:{doll:d.id}});
  if(trail===r.id)out.push({room:r.id,label:'trail-here',pick:{roomTap:r.id}});
  out.push(...propEntries(s,r,selected));
  for(const d of s.decor.filter(x=>x.room===r.id))
   out.push({room:r.id,label:d.item,pick:{object:'decor:'+d.id,room:r.id},n:d.id});
  if(music?.open)for(const b of MUSIC_BOXES.filter(x=>x.room===r.id))
   out.push({room:r.id,label:'musicBox-'+b.doll,pick:{musicBox:b.doll,room:r.id}});
  if(music?.open&&music.key===r.id)out.push({room:r.id,label:'musicKeyName',pick:{musicKey:true}});
 }
 // The album's second page, the rituals sheet (records and restorations), on demand.
 out.push({room:null,label:'ritualsPage',pick:{panel:'activities'}});
 return out;
}
// "The tea kitchen · The shared tea set"; a room alone is its own name. Two keepsakes of a kind are numbered.
export function accessName(e,t){if(!e.room)return t(e.label);
 return e.label?`${t(e.room)} · ${t(e.label)}${e.n?' '+e.n:''}${e.seen?'. '+t(e.seen):''}`:t(e.room)}
export function accessMarkup(entries,t){
 return `<nav class="house-access" aria-label="${t('houseAccess')}">`+entries.map((e,i)=>`<button type="button"`+
  ` data-access="${i}">${accessName(e,t)}</button>`).join('')+'</nav>';
}
export function createHouseAccess(host,getState,{t,onPick}){
 const holder=host.ownerDocument.createElement('div');let entries=[],signature='';
 holder.addEventListener('click',e=>{const b=e.target.closest?.('[data-access]');
  if(b)onPick(entries[Number(b.dataset.access)]?.pick)});
 function update(){
  if(!holder.isConnected)host.append(holder);const s=getState();entries=accessEntries(s,host.dataset.objectSelected);
  holder.hidden=Boolean(host.querySelector('dialog[open],.error-screen'))||s.paused||Boolean(s.activities.active);
  const next=JSON.stringify([s.settings.locale,entries]);if(next===signature)return;
  const focused=holder.contains(host.ownerDocument.activeElement)?host.ownerDocument.activeElement.dataset.access:null;
  signature=next;holder.innerHTML=accessMarkup(entries,t);
  if(focused!==null)holder.querySelector(`[data-access="${focused}"]`)?.focus();
 }
 update();return {update,dispose(){holder.remove()}};
}
