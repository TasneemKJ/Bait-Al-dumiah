// Shared rule helpers: earning buttons, notices, milestones, bonds and the economic close of an activity.
import {clamp} from './sim-util.js';
import {bondLevel,currentStreak,fullRooms,coziness} from './sim-queries.js';
import {DOLLS,ROOMS,SECRETS,MILESTONES,DOOR_STEPS,VISITOR_GIFTS,ACTIVITIES,ACTIVITY_THRESHOLDS,
  STORY_CHAPTERS,STORY_QUESTIONS,STORY_SIGNS,STORY_PLACE,STORY_WORKED,BENT_PINS,STORY_THREADS,
  CUP_MARKS,ACTIVITY_DAILY_CAP,ACTIVITY_COOLDOWN} from './content.js';
export const earn=(s,amount)=>{s.buttons=Math.min(9999,s.buttons+amount);
s.earnedToday=Math.min(99999,s.earnedToday+amount)};
// Events are transient notices for the presentation layer; they are never restored from a save.
export const emit=(s,event)=>{if(s.events.length<24)s.events.push(event)};
export const milestoneMet={
 'first-care':s=>s.cares>=1,
 'first-keepsake':s=>s.decor.length>=1,
 'full-house':s=>s.lastFullDay>0,
 'first-friend':s=>s.dolls.some(d=>bondLevel(d.bond)>=2),
 'every-room':s=>ROOMS.every(r=>s.decor.some(d=>d.room===r.id)),
 'room-complete':s=>fullRooms(s)>=1,
 'three-whispers':s=>s.journal.length>=3,
 'cozy-home':s=>coziness(s)>=70,
 'streak-3':s=>currentStreak(s)>=3,
 'family':s=>s.dolls.every(d=>bondLevel(d.bond)>=3),
 'all-whispers':s=>s.journal.length>=SECRETS.length,
 'door-open':s=>s.door>=DOOR_STEPS.length,
 'all-gifts':s=>s.gifts.length>=VISITOR_GIFTS.length,
};
// Reached milestones wait to be collected, so buttons only change on an explicit action.
export function checkMilestones(s){
 for(const m of MILESTONES)if(!s.achieved.includes(m.id)&&milestoneMet[m.id](s)){s.achieved.push(m.id);
 emit(s,{type:'milestone',id:m.id,reward:m.reward})}
}
export function growBond(s,d,amount){
 const before=bondLevel(d.bond);d.bond=clamp(d.bond+amount);const after=bondLevel(d.bond);
 for(let level=before+1;level<=after;level++){const reward=5*level;earn(s,reward);
 emit(s,{type:'bond',id:d.id,level,reward})}
}
export const activityDef=id=>ACTIVITIES.find(a=>a.id===id);
export const activityLevel=(s,id)=>activityDef(id)?ACTIVITY_THRESHOLDS.reduce((level,min,
  i)=>s.activities.mastery[id]>=min?i:level,0):0;
export const activityReward=(s,id)=>7+activityLevel(s,id)*2;
export function activityRewardReady(s,id){return Boolean(activityDef(id))&&
  s.activities.completed[id]<ACTIVITY_DAILY_CAP&&s.elapsed-s.activities.lastReward[id]>=ACTIVITY_COOLDOWN}
// A wish granted. When it is the household's last wish of the day, the day is complete: its streak and its
// full-house bonus, whichever act granted it. Returns that bonus (0 otherwise).
export function grantWish(s,id){
 if(s.wishes.includes(id))return 0;s.wishes.push(id);if(s.wishes.length!==DOLLS.length)return 0;
 s.streak=s.lastFullDay===s.day-1?Math.min(999,s.streak+1):1;s.lastFullDay=s.day;
 const bonus=4+2*Math.min(s.streak,5);earn(s,bonus);emit(s,{type:'full-house',streak:s.streak,reward:bonus});
 return bonus;
}
// Sequence and physical rituals share one economic boundary.
export function completeActivity(s,id){
 const a=activityDef(id),before=activityLevel(s,id),rewarded=activityRewardReady(s,id),base=activityReward(s,id);
 let reward=0,bonus=0;
 if(rewarded){
  s.activities.completed[id]++;s.activities.lastReward[id]=s.elapsed;
  s.activities.mastery[id]=Math.min(999,s.activities.mastery[id]+1);
  reward=base;bonus=activityLevel(s,id)>before?10*(before+1):0;earn(s,reward+bonus);
  const d=s.dolls.find(d=>d.id===a.resident);growBond(s,d,3);d.comfort=clamp(d.comfort+8);s.unease=clamp(s.unease-3);
 }
 checkMilestones(s);
 return {ok:true,complete:true,id,reward,bonus,level:activityLevel(s,id),practice:!rewarded};
}

// A single ordered progress record owns inventory, completed memories and rewards.
// No separate held/claimed flags can disagree after an interrupted mobile session.
export function storyStatus(s){
 const index=s.story.chapter,chapter=STORY_CHAPTERS[index]??null,step=chapter?s.story.step:0;
 const completed=STORY_CHAPTERS.slice(0,index).map(c=>c.id);
 const progress=STORY_CHAPTERS.slice(0,index).reduce((sum,c)=>sum+c.steps.length,0)+step;
 // The thread in hand is the one taken from the tin; a save from before the choice holds the red one.
 const gives=chapter&&step>0?chapter.steps[step-1].gives:null;
 const held=gives==='red-thread'&&s.story.pick?s.story.pick+'-thread':gives;
 return {chapter,index,step,next:chapter?.steps[step]??null,held,completed,finished:chapter===null,
   progress,totalSteps:STORY_CHAPTERS.reduce((sum,c)=>sum+c.steps.length,0)};
}
// A chapter that asks a question keeps quiet: nothing on the screen may point at the next object until the player has
// asked for help and got the last answer. Chapters without a question still point.
export function storyPointing(s){
 const {chapter,step}=storyStatus(s);if(!chapter)return false;
 const turns=STORY_QUESTIONS[chapter.id]?.[step];return !turns||(s.story.help??0)>=turns;
}
// Where the player looks in and touches the answer itself (a spool, a key, a pin, a cup).
export function storyPicks(s){
 const {index,step}=storyStatus(s);
 if(index===0&&step===0)return {key:'prop:mint-tin',picks:STORY_THREADS};
 if(index===1&&step===0)return {key:'prop:parlor-sofa',picks:['key']};
 if(index===1&&step===2)return {key:'prop:sewing-machine',picks:['pin-0','pin-1','pin-2','pin-3'],play:true};
 if(index===2&&step===2)return {key:'prop:tea-set',picks:CUP_MARKS};
 return null;
}
export function storySigns(s){const {chapter,step}=storyStatus(s);return STORY_SIGNS[chapter?.id]?.[step]??[]}
// A sign looked at close is kept until its question is answered.
export function lookAtSign(s,key){
 const id=String(key).slice(5),seen=s.story.seen??=[];
 if(!storySigns(s).includes(id)&&storyPlace(s)!==id||seen.includes(id))return false;seen.push(id);return true}
// The place a riddle is worked at, and the signs of it already looked at.
export function workedAt(s){
 const {chapter,step}=storyStatus(s),place=STORY_WORKED[chapter?.id]?.[step];if(!place)return null;
 const signs=storySigns(s),seen=signs.filter(k=>s.story.seen?.includes(k));
 return {key:'prop:'+place,seen,ready:seen.length===signs.length};
}
// The next place to look, named on the button of every paper of the riddle. Three of three beginners were lost where a
// question had only «a hint» beside it (2026-12-29). Putting the signs together stays the player's.
export const nextSign=s=>storyPointing(s)?null:storySigns(s).find(k=>!s.story.seen?.includes(k))??null;
export const tuneTouched=s=>s.story.pins.some((p,i)=>p!==BENT_PINS[i]);
const storyPlace=s=>{const {chapter,step}=storyStatus(s);return STORY_PLACE[chapter?.id]?.[step]};
// The place its question is worked at, until it has been looked at. A bead already moved says it was.
export function placeFirst(s){
 const place=storyPlace(s);
 return place&&!s.story.seen?.length&&!tuneTouched(s)?place:null}
// Help speaks of the next thing not looked at yet; asked again, it shows that thing. The answer comes only when every
// sign has been looked at (2026-12-24: a second hint gave a tune whose second sign the player had never seen).
export function helpShows(s){
 const {chapter,step}=storyStatus(s);if(!chapter||storyPointing(s))return null;
 const signs=storySigns(s),seen=s.story.seen??[],help=s.story.help??0,left=signs.filter(k=>!seen.includes(k));
 if(!left.length)return null;if(help&&left.includes(signs[help-1]))return signs[help-1];
 let next=help+1;while(next<=signs.length&&seen.includes(signs[next-1]))next++;
 return next>=STORY_QUESTIONS[chapter.id][step]?left[0]:null;
}
// The first question of the first story, before anything was looked at. It speaks of a girl the player has not met: the
// paper stays up, its button shows her bear and her name stands under her (blind play, 2026-12-28: «who is Noor?»).
export const opening=s=>{const {chapter,index,step}=storyStatus(s);
 return chapter&&s.cares&&index===0&&step===0&&!s.story.help&&!s.story.seen?.length?'noor':null};
export const seekingThread=s=>{const {chapter,index,step}=storyStatus(s);return Boolean(chapter)&&index===0&&step===0};
// Both signs read: the next to ask is the one whose leaf it is.
export const askingWho=s=>seekingThread(s)&&storySigns(s).every(k=>s.story.seen?.includes(k));
// What Noor's string gave is kept on the cylinder: its beads are her flowers from then on.
export const tuneInBloom=s=>seekingTune(s)&&Boolean(s.story.seen?.includes('flower-string'));
// The stitched cloth, once found, is brought to the cylinder: six beginners of six could not carry its stems in
// the head from one room to the other (owner, 2026-12-29).
export const clothAtHand=s=>seekingTune(s)&&Boolean(s.story.seen?.includes('flower-cloth'));
export const seekingTune=s=>{const {chapter,index,step}=storyStatus(s);return Boolean(chapter)&&index===1&&step===2};
// The thing that is not the one sought but looks like it, and says so.
export const answersNow=s=>seekingTune(s)?'embroidery-hoop':null;
export const seekingKey=s=>{const {chapter,index,step}=storyStatus(s);return Boolean(chapter)&&index===1&&step===0};
export function askStoryHelp(s){
 if(!storyStatus(s).chapter||storyPointing(s))return {ok:false,reason:'invalid'};
 const show=helpShows(s);if(show)return {ok:true,help:s.story.help??0,show:'prop:'+show};
 const signs=storySigns(s),seen=s.story.seen??[];
 do s.story.help=(s.story.help??0)+1;while(!storyPointing(s)&&seen.includes(signs[s.story.help-1]));
 return {ok:true,help:s.story.help};
}
export function advanceStory(s,status){
 const {chapter,step,next}=status,chapterComplete=step===chapter.steps.length-1,reward=chapterComplete?chapter.reward:0;
 s.story.lastAction='prop:'+next.object;s.story.lastActionAt=s.elapsed;
 s.story.help=0;s.story.pick=null;s.story.seen=[];
 if(chapterComplete){s.story.chapter++;s.story.step=0;earn(s,reward)}else s.story.step++;
 return {ok:true,chapterComplete,reward,chapterId:chapter.id,step,message:`story-${chapter.id}-${step}-done`,
   effect:next.object,held:storyStatus(s).held};
}
