// Stories two and three are worked out too, each in its own way (2026-12-22). The cylinder carried back and forth was
// the first moment two of three blind players wanted to stop; now the right tune goes home by itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {CUP_MARKS,CUP_OWNERS,DOORSTEP_MARKS,FLOWER_STEM,GUEST_CUP,INTERACTIVE_PROPS,STORY_QUESTIONS,TUNE,TUNE_ORDER,BENT_PINS}
 from '../src/content.js';
import {strings,translate} from '../src/i18n.js';
import {storyObjective} from '../src/story-ui.js';
import {sceneObjectAction} from '../src/object-ui.js';
import {accessEntries} from '../src/house-access.js';
import {PICK_SPOTS} from '../src/render/sign-props.js';
import {installFeedback} from '../src/app-feedback.js';
import {openNear} from '../src/render/lean-camera.js';
import {playTheTune,storyAction} from './tea-test-helpers.mjs';

const at=(chapter,step)=>{const s=sim.createState();s.cares=1;s.story.chapter=chapter;s.story.step=step;return s};
const SEW='prop:sewing-machine',TEA='prop:tea-set';

test('neither sign gives the tune alone',()=>{
 assert.deepEqual(TUNE,TUNE_ORDER.map(f=>FLOWER_STEM[f]));assert.notDeepEqual(TUNE,BENT_PINS);
 // The cloth without the order: many tunes fit. The order without the cloth: it names no stem.
 const orders=new Set();const go=(left,done)=>{if(!left.length)orders.add(done.map(f=>FLOWER_STEM[f]).join(''));
  left.forEach((f,i)=>go(left.filter((_,j)=>j!==i),[...done,f]))};go(TUNE_ORDER,[]);
 assert.ok(orders.size>=12,`${orders.size} tunes fit the cloth alone`);
 assert.equal(new Set(TUNE_ORDER).size,4);assert.ok(new Set(Object.values(FLOWER_STEM)).size===3);
 for(const l of ['en','ar'])assert.doesNotMatch(strings[l]['object-flower-stringStory'],/left|right|middle|يسرى|يمنى|وسطى/);
});
test('a wrong tune says only that it is wrong, and nothing is lost',()=>{
 const s=at(1,2),before=[...s.story.pins],r=sim.interactStory(s,SEW,'play');
 assert.equal(r.stay,true);assert.deepEqual(r.tune,before);assert.equal(sim.storyStatus(s).step,2);
 for(const l of ['en','ar'])assert.doesNotMatch(strings[l][r.message],/\d|pin|note|دبّوس|نغمة/i);
 assert.equal(sim.interactStory(s,SEW,'pin-9').reason,'invalid');
 sim.interactStory(s,SEW,'pin-0');assert.deepEqual(sim.restore(JSON.stringify(s)).story.pins,s.story.pins,'a set pin is kept');
 assert.equal(playTheTune(s).held,'repaired-cylinder');
 assert.equal(sim.interactStory(s,'prop:music-cabinet').chapterComplete,true);
});
test('a broken save of the pins loads as the bent cylinder',()=>{
 for(const pins of [null,[],[0,1,2],[0,1,2,3],['0',1,1,1],'1012']){const v=JSON.parse(JSON.stringify(at(1,2)));v.story.pins=pins;
  assert.deepEqual(sim.restore(JSON.stringify(v)).story.pins,BENT_PINS)}
});
test('the guest\'s cup is found by leaving out, and by neither sign alone',()=>{
 const owned=new Set(Object.values(CUP_OWNERS));
 assert.equal(CUP_MARKS.filter(c=>!owned.has(c)).length,2,'the portrait leaves two cups');
 assert.equal(DOORSTEP_MARKS.length,2,'the doorstep shows two');
 assert.deepEqual(CUP_MARKS.filter(c=>!owned.has(c)&&DOORSTEP_MARKS.includes(c)),[GUEST_CUP]);
 const s=at(2,2);assert.equal(sim.interactStory(s,TEA,'star').stay,true);assert.equal(sim.storyStatus(s).held,'jasmine-sprig');
 assert.equal(s.activities.active,null);assert.equal(sim.interactStory(s,TEA,'moon').startedActivity,'tea');
});
test('no card, label or button gives an answer before help is asked, and the last help gives it plainly',()=>{
 const ANSWER={'1-0':{en:/sofa|cushion/i,ar:/أريكة|وسائد/},'1-2':{en:/right|left/i,ar:/يمين|يسار/},'2-2':{en:/cup is the moon/i,ar:/فنجان الضيف هو الهلال/}};
 for(const [k,words] of Object.entries(ANSWER))for(const l of ['en','ar']){
  const [c,st]=k.split('-').map(Number),s=at(c,st);s.settings.locale=l;const t=x=>translate(l,x),turns=Object.values(STORY_QUESTIONS)[c][st];
  for(let i=0;i<9;i++){const o=storyObjective(s,t);for(const v of [o.copy,o.label,o.folded])assert.ok(!v.startsWith('story'),v);
   if(sim.storyPointing(s)){assert.match(o.copy,words[l]);break}
   assert.doesNotMatch(o.copy+o.label+o.folded,words[l]);const r=sim.askStoryHelp(s);if(r.show)sim.lookAtSign(s,r.show)}
  assert.ok(sim.storyPointing(s),'help reaches the answer');assert.ok(turns>=1);
 }
});
test('every open place offers the same picks to the eye, the hand and the ear',()=>{
 for(const [c,st] of [[0,0],[1,0],[1,2],[2,2]]){const s=at(c,st),open=sim.storyPicks(s);
  assert.deepEqual(Object.keys(PICK_SPOTS[open.key]).sort(),[...open.picks].sort());
  assert.deepEqual(accessEntries(s,open.key).filter(e=>e.pick.at).map(e=>e.pick.pick).sort(),[...open.picks].sort());
  if(open.play)s.story.pins=[1,1,1,2]; // untouched, its button names the way to the flowers (2026-12-29)
  assert.equal(sceneObjectAction(s,open.key)?.value?.pick,open.play?'play':undefined);
  for(const l of ['en','ar']){assert.ok(strings[l]['storyPick-'+open.key.slice(5)]);for(const p of open.picks)assert.ok(strings[l]['pick-'+p])}}
});
test('hands at random need far more touches than a reader of the signs',()=>{
 let seed=11;const r=n=>Math.floor(((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32)*n);
 const reader=(()=>{const s=at(1,2);let n=2;TUNE.forEach((x,i)=>{while(s.story.pins[i]!==x){sim.interactStory(s,SEW,'pin-'+i);n++}});return n+1})();
 const runs=[];for(let k=0;k<200;k++){const s=at(1,2);let n=0;while(sim.storyStatus(s).step===2&&n<5000){n++;
  sim.interactStory(s,SEW,['pin-0','pin-1','pin-2','pin-3','play'][r(5)])}runs.push(n)}
 runs.sort((a,b)=>a-b);assert.ok(runs[100]>=reader*8,`random ${runs[100]}, reader ${reader}`);
});
test('the front of the house opens only for a thing on the back wall, and closes again',()=>{
 assert.equal(openNear(.1,[0,0,20],[0,0,-1],null),.1);
 const near=openNear(.1,[0,0,20],[0,0,-1],[0,0,-1.42],[1,1,.12]);
 assert.ok(near>20-1.64&&near<20+1.42,'past the front drape (z 1.64), before the thing');
});
test('every sign has a picture to look at, words in both languages, and no button but the way to the next sign',()=>{
 for(const p of INTERACTIVE_PROPS.filter(p=>p.sign)){const s=at(1,2),own=sim.storySigns(s).includes(p.id);
  assert.equal(sceneObjectAction(s,'prop:'+p.id)?.action,own?'select-object':undefined);
  for(const l of ['en','ar'])for(const k of ['object-'+p.id,...p.slate?['slate-blank','slate-high','slate-middle','slate-low']:
   [`object-${p.id}Story`]])assert.ok(strings[l][k],k)}
});
test('a save from before the questions, at any step of any story, finishes the house',()=>{
 const STEPS=[['mint-tin','sewing-machine','moon-bed'],['parlor-sofa','music-cabinet','sewing-machine','music-cabinet'],
  ['wash-basin','jasmine-window','tea-set','doorstep']];
 for(let c=0;c<3;c++)for(let st=0;st<STEPS[c].length;st++){const v=JSON.parse(JSON.stringify(at(c,st)));
  for(const k of ['pins','pick','help'])delete v.story[k];const s=sim.restore(JSON.stringify(v));
  assert.equal(sim.storyStatus(s).step,st);assert.equal(s.story.chapter,c);
  for(let i=c;i<3;i++)for(let j=i===c?st:0;j<STEPS[i].length;j++)
   assert.equal(storyAction(s,STEPS[i][j]).ok,true,`from ${c}/${st}: ${STEPS[i][j]}`);
  assert.equal(sim.storyStatus(s).finished,true,`${c}/${st}`)}
});
test('news waits while a sign is being read; an answer to the player does not',()=>{
 const shown=[],app={state:sim.createState(),session:{},host:{},ui:{toast:m=>shown.push(m)},physicalActivity:()=>false,
  storyUI:{selected:'prop:flower-string'}};
 installFeedback(app);app.tellNews('news');app.say('answer');app.showNotice(1e12);app.showNotice(1e12+9999);
 assert.deepEqual(shown,['answer']);app.storyUI.selected=null;app.showNotice(1e12+99999);assert.deepEqual(shown,['answer','news']);
});
