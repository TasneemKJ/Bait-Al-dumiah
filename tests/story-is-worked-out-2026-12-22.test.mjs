// Three blind players and three buyers (2026-12-22): «I never once had to think». Each errand gave its answer away: the
// clue, the card's button, the held chip and its arrow, a ring, a glint, and a first touch only the right object took.
// Now a chapter that asks a question answers it only when help is asked for. Challenge was 2, 2 and 3.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {strings,translate} from '../src/i18n.js';
import {INTERACTIVE_PROPS,STORY_ITEMS,MISCHIEF_ITEMS} from '../src/content.js';
import {storyMarkup,storyObjective} from '../src/story-ui.js';
import {sceneObjectAction} from '../src/object-ui.js';
import {dropTargetsFor} from '../src/render/drop-target-cue.js';
import {nextStep} from '../src/objective-ui.js';
import {storyAction} from './tea-test-helpers.mjs';

const PROPS=INTERACTIVE_PROPS.map(p=>p.id),THREADS=['red','blue','ochre'];
const at=(step,locale='ar')=>{const s=sim.createState();s.settings.locale=locale;s.cares=1;
 if(step>0)sim.interactStory(s,'prop:mint-tin','red');if(step>1)storyAction(s,'sewing-machine');return s};
// What each step must not say before help is asked: its object, and its room's name.
const GIVEAWAY={en:[/\btin\b|kitchen/i,/machine|Sami|sewing room/i,/moon.?bed|pillow/i],
 ar:[/علبة|النعنع|مطبخ/,/ماكينة|سامي|التطريز/,/سرير|الوسادة|غرفة القمر/]};

for(const locale of ['en','ar'])for(const step of [0,1,2])
test(`${locale}, step ${step}: nothing on the screen names the answer until help is asked for`,()=>{
 const s=at(step,locale),t=k=>translate(locale,k),st=sim.storyStatus(s),o=storyObjective(s,t);
 assert.equal(st.step,step);
 const held=STORY_ITEMS.find(i=>i.id===st.held);
 const chip=storyMarkup(s,{t,held,object:null,action:null,feedback:null});
 const miss=['storyDropMiss','storyHeldNotHere'].map(message=>storyMarkup(s,{t,held,object:null,action:null,feedback:{message}}));
 for(const [where,text] of [['clue',o.copy],['button',o.label],['chip',chip],['drop miss',miss[0]],['wrong object',miss[1]]])
  assert.doesNotMatch(text,GIVEAWAY[locale][step],`${where}: ${text}`);
 assert.equal(sim.storyPointing(s),false);
 assert.ok(dropTargetsFor(st,PROPS.map(p=>'prop:'+p),sim.storyPointing(s)).every(x=>!x.accepts),'no ring on the answer');
 if(held){const signs=INTERACTIVE_PROPS.filter(p=>p.sign&&p.id!=='noor-bear').map(p=>p.id);
  assert.ok(signs.every(p=>sceneObjectAction(s,'prop:'+p)===null),'a sign is only looked at');
  const labels=new Set(PROPS.filter(p=>!signs.includes(p)&&!(p==='noor-bear'&&step===2)).map(p=>sceneObjectAction(s,'prop:'+p)?.label));
  assert.deepEqual([...labels],['storyUseHeld'],'the held thing may be tried anywhere, and no object says it is the one')}
});

test('help comes in turns, the answer last, and then the old guides return',()=>{
 for(const locale of ['en','ar']){
  const s=at(0,locale),t=k=>translate(locale,k),said=[storyObjective(s,t).copy];
  // Since 2026-12-24 a second press shows the sign it speaks of, and the answer waits until both were seen.
  for(let i=0;i<9&&!sim.storyPointing(s);i++){const r=sim.askStoryHelp(s);assert.equal(r.ok,true);
   if(r.show)sim.lookAtSign(s,r.show);const copy=storyObjective(s,t).copy;if(!said.includes(copy))said.push(copy)}
  assert.ok(said.length>=4);
  for(const line of said.slice(0,-1))assert.doesNotMatch(line,GIVEAWAY[locale][0]);
  assert.match(said.at(-1),GIVEAWAY[locale][0]);assert.equal(sim.storyPointing(s),true);
  sim.interactStory(s,'prop:mint-tin','red');assert.equal(sim.storyPointing(s),false,'the next step is quiet again');
 }
});

test('the tin asks which thread; a wrong one is refused only at the machine, and goes back',()=>{
 const s=at(0);assert.equal(sim.interactStory(s,'prop:mint-tin').reason,'storyChoose');
 assert.equal(sim.interactStory(s,'prop:mint-tin','green').reason,'invalid');
 assert.equal(sim.interactStory(s,'prop:mint-tin','blue').ok,true);assert.equal(sim.storyStatus(s).held,'blue-thread');
 const r=sim.interactStory(s,'prop:sewing-machine');
 assert.equal(r.wrongThread,true);assert.equal(r.startedActivity,undefined);
 assert.equal(sim.storyStatus(s).held,null);assert.equal(sim.storyStatus(s).step,0);
 for(const l of ['en','ar'])assert.ok(strings[l][r.message]);
 assert.equal(sim.interactStory(s,'prop:mint-tin','red').ok,true);
 assert.equal(sim.interactStory(s,'prop:sewing-machine').startedActivity,'stitch');
});

// Touches until the thread is on the machine. A reader looks at the bear, the board, the tin, takes red, goes to Sami.
function touches(policy){const s=at(0);let n=0;
 while(n<500){n++;const {prop,pick}=policy(s);
  if(sim.interactStory(s,'prop:'+prop,pick).startedActivity)return n}return n}
const dice=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
test('touching at random costs at least four times what reading the signs costs',()=>{
 const reader=['noor-bear','thread-board','mint-tin','sewing-machine'];let i=0;
 const read=touches(()=>({prop:reader[i++],pick:'red'}));assert.equal(read,4);
 const runs=[];for(let k=1;k<=400;k++){const r=dice(k*7919);
  runs.push(touches(()=>({prop:PROPS[Math.floor(r()*PROPS.length)],pick:THREADS[Math.floor(r()*3)]})))}
 runs.sort((a,b)=>a-b);assert.ok(runs[200]>=read*4,`random hands need ${runs[200]} touches, a reader ${read}`);
});

test('a save from before this chapter asked anything loads and can be finished',()=>{
 for(const step of [0,1,2]){
  const old=JSON.parse(JSON.stringify(sim.createState()));old.story={chapter:0,step,lastAction:null,lastActionAt:-10};
  const s=sim.restore(JSON.stringify(old));assert.equal(sim.storyStatus(s).step,step);
  if(step===1)assert.equal(sim.storyStatus(s).held,'red-thread','a thread already in hand is the red one');
  if(step<1)sim.interactStory(s,'prop:mint-tin','red');if(step<2)storyAction(s,'sewing-machine');
  assert.equal(sim.interactStory(s,'prop:moon-bed').chapterComplete,true);
 }
 const s=at(0);sim.interactStory(s,'prop:mint-tin','ochre');sim.askStoryHelp(s);
 const back=sim.restore(JSON.stringify(s));assert.deepEqual(back.story,s.story);
});

test('at night, with a thing missing, the card is about that thing',()=>{
 for(const locale of ['en','ar'])for(const item of MISCHIEF_ITEMS.map(i=>i.id)){
  const s=at(0,locale),t=k=>translate(locale,k);s.clock=140;s.dayTime=140;s.elapsed=140;
  Object.assign(s.mischief,{item,spot:'kettle',nights:1,takenDay:s.day,takenAt:130,lastDay:s.day});
  assert.ok(sim.isNight(s)&&sim.missing(s));
  const step=nextStep(s,t,String,null);
  assert.ok(step.copy.includes(t('mischief-missing-'+item)),step.copy);
  assert.notEqual(step.action,'story-hint');
 }
});
