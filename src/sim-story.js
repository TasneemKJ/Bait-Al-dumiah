// The hidden-house story: objects, carried items, chapters and replayable keepsakes.
import {storyStatus,storySigns,advanceStory} from './sim-core.js';
import {createTea} from './sim-tea.js';
import {createStitch} from './sim-stitch.js';
import {fail} from './sim-util.js';
import {INTERACTIVE_PROPS,STORY_THREADS,CUP_MARKS,GUEST_CUP,TUNE} from './content.js';
// Four pins, each on one of three stems. A touch moves one; playing says only whether it is the tune.
function setTune(s,status,pick){
 if(pick===undefined)return fail('storyPins');
 const pin=/^pin-([0-3])$/.exec(pick)?.[1];
 if(pin!==undefined){s.story.pins[pin]=(s.story.pins[pin]+1)%3;return {ok:true,stay:true,note:s.story.pins[pin]}}
 if(pick!=='play')return fail('invalid');
 const tune=[...s.story.pins];
 if(tune.some((p,i)=>p!==TUNE[i]))return {ok:true,stay:true,tune,
  message:'story-lost-song-wrong'+(storySigns(s).every(k=>s.story.seen?.includes(k))?'':'-look')};
 return {...advanceStory(s,status),tune};
}
// pick: the spool taken from the tin. A wrong one is refused only beside the bear, at the machine, and goes back.
export function interactStory(s,key,pick){
 if(s.paused)return fail('pausedActivity');
 if(typeof key!=='string'||!INTERACTIVE_PROPS.some(p=>'prop:'+p.id===key))return fail('invalid');
 if(s.activities.active)return fail('activityBusy');
 const status=storyStatus(s);if(status.finished)return fail('storyFinished');
 // The first thing many hands try: the thread straight onto the bear. A true answer, and no place named.
 if(key==='prop:noor-bear'&&status.held?.endsWith('-thread'))return fail('storyNeedsSewing');
 if(key!=='prop:'+status.next.object)return fail('storyNotHere');
 if(status.chapter.id==='mended-friend'&&status.step===0){
  if(pick===undefined)return fail('storyChoose');if(!STORY_THREADS.includes(pick))return fail('invalid');
  const taken=advanceStory(s,status);s.story.pick=pick;
  return {...taken,held:storyStatus(s).held,message:`story-mended-friend-took-${pick}`}}
 if(status.chapter.id==='mended-friend'&&status.step===1&&status.held!=='red-thread'){
  Object.assign(s.story,{step:0,pick:null,help:0,seen:[],lastAction:key,lastActionAt:s.elapsed});
  return {ok:true,wrongThread:true,chapterComplete:false,reward:0,message:'story-mended-friend-wrong',
   effect:'sewing-machine',held:null}}
 if(status.chapter.id==='mended-friend'&&status.step===1){s.activities.active=createStitch(s,'mend');
 return {ok:true,startedActivity:'stitch',mode:'mend',held:status.held}}
 if(status.chapter.id==='lost-song'&&status.step===2)return setTune(s,status,pick);
 if(status.chapter.id==='guest-tea'&&status.step===2){
 if(pick===undefined)return fail('storyChooseCup');if(!CUP_MARKS.includes(pick))return fail('invalid');
 if(pick!==GUEST_CUP)return {ok:true,stay:true,message:'story-guest-tea-wrong'};
 s.activities.active=createTea(s,'guest');
 return {ok:true,startedActivity:'tea',mode:'guest',held:status.held}}
 return advanceStory(s,status);
}
// Earned tableaux remain toys; replay records a visual cue, never progression.
export function playStoryKeepsake(s,key){
 if(s.paused)return fail('pausedActivity');
 const chapters={'prop:moon-bed':'mended-friend','prop:music-cabinet':'lost-song','prop:doorstep':'guest-tea'};
 if(typeof key!=='string'||!Object.hasOwn(chapters,key))return fail('invalid');
 if(!storyStatus(s).completed.includes(chapters[key]))return fail('storyNotReady');
 s.story.lastAction=key;s.story.lastActionAt=s.elapsed;
 const effect=key.slice(5);return {ok:true,effect,message:'story-replay-'+effect};
}
