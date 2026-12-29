import {DOLLS,ROOMS,GIFT_COST,MUSIC_BOXES} from './content.js';
import {missing,isNight,coziness,wishFor,unclaimed,secretCozyNeeded,doorOpen,nextDoorStep,
  doorReady,restorationReady,canAfford,wishGranted,hasBasket,secretsLeft,giftReady,keepsakeWish,
  storyStatus,windingOpen,visitorWaiting,SECRET_COUNT} from './simulation.js';
import {storyObjective} from './story-ui.js';
import {wishKey,actionIcon} from './panels-ui.js';
import {withLesson} from './first-touch.js';
import {whereKey} from './mischief-ui.js';
import {appStore} from './app-store.js';
import {fifthRoomOpen,doorCost} from './access.js';

export const keepsakeWishLine=(t,w)=>`${t('keepsakeWish').replace('{doll}',t(w.doll))} ${t(w.item)} · ${t(w.room)}`;
function wishStep(s,t,wish){const action=wishFor(s,wish.id);
 return {copy:t(wishKey(wish.id,action)),label:t(action),ico:actionIcon[action],
  action:'care',value:{id:wish.id,action}}}
// The boxes' night, step by step: fetch the key, wind the box it lies by, carry it on. Nothing while they rest.
function musicStep(s,t){
 if(!windingOpen(s))return null;const {key,wind}=s.music,left=MUSIC_BOXES.filter(b=>wind[b.doll]<1);
 if(!left.length)return null;const here=MUSIC_BOXES.find(b=>b.room===key),now=left.includes(here);
 const room=here?(now?here:left[0]).room:key;
 return {copy:t(!here?'musicCardKey':now?'musicCardWind':'musicCardNext'),label:t(room),ico:'music',
  action:'focus-room',value:room};
}
// One suggested next step: wishes, first keepsake, rewards to collect, then the night's whisper.
// A folded question opens on touch; its help keeps it open. Every other suggestion folds the card and goes, and so
// does a paper that names a place: «to Sami's machine» only opened itself (blind play, 2026-12-28).
export const opensFirst=({folded,goes})=>Boolean(folded)&&!goes;
export function nextStep(s,t,n,focusRoom,access=appStore.access()){
 const wish=DOLLS.find(d=>!wishGranted(s,d.id));
 // A new house starts with the wish the intro just named (Lina's tea): one tap pays, then the story leads.
 // The first two papers ask for a touch on the house, and show their button only when it is not found (2026-12-29).
 if(!s.cares&&wish?.id==='lina')return withLesson(s,t,wishStep(s,t,wish),focusRoom);
 // A thing missing at night comes first: the card once sent a player to the errand while the search ran out.
 const gone=isNight(s)&&missing(s);
 if(gone)return {copy:t('mischief-missing-'+gone.item)+' '+t(whereKey(gone)).replace('{home}',t(gone.home)),
  // On the taught night, inside the kitchen, the paper had nothing left to do (beginner 6, 2026-12-29). The sign itself
  // says where the prints end: said for five seconds only, it was missed, and not said again (beginner 7).
  ...(gone.scope==='first'&&focusRoom===gone.home?{label:t('mischief-prints-end').replace(/\.$/,''),
    ico:'ghost',action:'follow-prints'}:
   {label:t(gone.home),ico:'ghost',action:'focus-room',value:gone.home})};
 const boxes=musicStep(s,t);if(boxes)return boxes;
 const story=storyObjective(s,t,focusRoom);if(story)return withLesson(s,t,story,focusRoom);
 if(wish)return wishStep(s,t,wish);
 // Night: the visitor, then the way to morning. Rooms and rewards wait for the day (blind play, 2026-12-29).
 if(visitorWaiting(s)&&coziness(s)>=secretCozyNeeded(s))return {copy:t('objectiveVisitor'),label:t('investigate'),
   ico:'ghost',action:'discover'};
 if(isNight(s)&&s.lastSecretDay===s.day)return {copy:secretsLeft(s)?t('objectiveTales').replace('{n}',
  n(s.journal.length)).replace('{all}',n(SECRET_COUNT)):t('tomorrow'),label:t('dawn'),ico:'sun',action:'light'};
 if(!s.decor.length)return {copy:t('objectiveDecorate'),label:t('decorate'),ico:'leaf',action:'panel',value:'decorate'};
 // The first day says how a day ends; nobody had told the beginner that the lantern is touched.
 if(s.day===1&&!isNight(s))return {copy:t('objectiveLamp'),label:t('night'),ico:'moon',action:'light'};
 const readyRoom=ROOMS.find(r=>{const next=restorationReady(s,r.id);return next.ready&&canAfford(s,next.cost)});
 if(readyRoom)return {copy:t('restorationObjective'),label:t('restoreAction'),ico:'home',action:'panel',
   value:'activities',focus:'#restoration-title'};
 if(Object.values(s.activities.mastery).every(v=>v===0))return {copy:t('activityObjective'),
   label:t('activities'),ico:'play',action:'panel',value:'activities'};
 if(unclaimed(s).length)return {copy:t('objectiveMilestone'),label:t('collect'),
   ico:'book',action:'panel',value:'journal',focus:'.milestone.ready'};
 if(hasBasket(s))return {copy:t('objectiveBasket'),label:t('collect')+' +'+n(s.basket),
   ico:'button',action:'collect-basket'};
 const step=nextDoorStep(s);
 // A door this copy has not opened is never the next step: it is offered only where it stands.
 const cost=step&&doorCost(step,access);
 if(step&&fifthRoomOpen(s,access)&&doorReady(s,step)&&canAfford(s,cost))return {copy:t('objectiveDoor'),
   label:cost?t('mend')+' · '+n(cost):t('mend'),ico:'home',action:'panel',value:'journal',focus:'.door-next'};
 if(step&&fifthRoomOpen(s,access)&&!doorReady(s,step)&&canAfford(s,cost)&&step.needs==='sami-dear')
  return {copy:t('needs_sami-dear'),label:t('household'),ico:'heart',action:'panel',value:'household'};
 const keepsake=!isNight(s)&&keepsakeWish(s);
 if(keepsake&&canAfford(s,keepsake.price))return {copy:keepsakeWishLine(t,keepsake),label:t('decorate'),ico:'leaf',
   action:'panel',value:'decorate'};
 if(secretsLeft(s)){
  if(isNight(s)&&coziness(s)<secretCozyNeeded(s))return {copy:t('objectiveShy'),
    label:t('decorate'),ico:'leaf',action:'panel',value:'decorate'};
  return {copy:t('objectiveNight'),label:t('night'),ico:'moon',action:'light'};
 }
 if(doorOpen(s)&&fifthRoomOpen(s,access)&&isNight(s)&&giftReady(s))return {copy:t('objectiveGift'),
   label:t('leaveGift')+' · '+n(GIFT_COST),ico:'ghost',action:'gift'};
 // Honest ending: every whisper heard and every corner furnished is the whole of this house's story.
 const complete=!secretsLeft(s)&&!storyStatus(s).chapter&&!keepsakeWish(s)&&s.keepsakeWishDay!==s.day;
 return {copy:t(complete?'objectiveComplete':'objectiveReturn'),label:t('household'),ico:'souls',action:'panel',
   value:'household'};
}
