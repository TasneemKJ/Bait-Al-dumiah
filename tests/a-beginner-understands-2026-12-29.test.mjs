// A player who had never held a game played the house to its second morning and could not say how a day ends
// (studio/design/2026-12-29-until-a-beginner-understands.md). Each test holds one cause of what they did not understand.
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as sim from '../src/simulation.js';import {createState} from '../src/sim-state.js';
import {DOLLS} from '../src/content.js';import {translate} from '../src/i18n.js';
import {nextStep,opensFirst} from '../src/objective-ui.js';import {storyObjective,storyMarkup} from '../src/story-ui.js';
import {objectInfo,sceneObjectAction} from '../src/object-ui.js';import {paperWords,wireSheet} from '../src/hud-sync.js';
import {createQuiet} from '../src/quiet-hud.js';import {createUIEvents} from '../src/ui-events.js';

const LANGS=['ar','en'],of=l=>k=>translate(l,k);
const card=(s,l='ar',room='')=>nextStep(s,of(l),String,room,{fifthRoom:false,canary:false});
const evening=(extra={})=>{const s=createState();s.story.chapter=3;s.cares=5;s.wishes=DOLLS.map(d=>d.id);s.buttons=99;
 s.activities.mastery.tea=9;s.decor=[{id:1,item:'plant',room:'parlor',slot:0}];return Object.assign(s,extra)};
const riddle=(chapter,...seen)=>{const s=createState();s.cares=1;s.story.chapter=chapter;s.story.step=2;s.story.seen=[...seen];return s};
const TUNE=['flower-string','flower-cloth'],CUP=['doorstep','family-portrait'];

test('the folded paper always says what to do; it is never only a picture of a book',()=>{
 assert.equal(paperWords({label:'a',folded:'b'},false),'b');assert.equal(paperWords({label:'a'},false),'a');
 assert.equal(paperWords({label:'a',folded:'b'},true),'a');
 assert.match(readFileSync(new URL('../src/hud-sync.js',import.meta.url),'utf8'),/dataset\.question=String\(Boolean\(paperWords\(/);
});
test('on the first day, once the wishes are granted and a thing is placed, the paper says how the day ends',()=>{
 for(const l of LANGS){const s=evening();
  assert.equal(card(s,l).action,'light');assert.match(card(s,l).copy,/القنديل|lantern/);
  s.wishes=['lina'];assert.equal(card(s,l).action,'care','a wish comes before the lantern')}
 const later=evening({day:2});assert.equal(card(later).value,'activities','from the second day the rooms are renewed first');
});
test('at night the visitor comes first, then the paper says how morning comes; rewards and rooms wait',()=>{
 for(const l of LANGS){const s=evening({clock:130});assert.ok(sim.isNight(s));
  assert.equal(card(s,l).action,'discover');assert.doesNotMatch(card(s,l).copy,/عُد إليها|after dark/,'it is night already');
  s.lastSecretDay=s.day;assert.equal(card(s,l).action,'light');assert.equal(card(s,l).label,of(l)('dawn'))}
});
test('a paper that says «to Sami’s machine» goes there, also when both signs are known; beside it, it gives the hint',()=>{
 for(const l of LANGS){const s=riddle(1,...TUNE),o=storyObjective(s,of(l),'');
  assert.equal(opensFirst(o),false);assert.deepEqual([o.action,o.value],['select-object','prop:sewing-machine']);
  const there=storyObjective(s,of(l),objectInfo(s,'prop:sewing-machine').room);assert.equal(there.action,'story-help');
  const cup=storyObjective(riddle(2,...CUP),of(l),'');assert.deepEqual([cup.action,cup.value],['select-object','prop:tea-set']);
  s.story.help=1;assert.notEqual(storyObjective(s,of(l),'').action,'select-object','a hint asked for stays')}
});
test('where a riddle is worked, the signs already seen can be looked at again, and each sign leads back',()=>{
 for(const l of LANGS)for(const [chapter,place,signs] of [[1,'prop:sewing-machine',TUNE],[2,'prop:tea-set',CUP]]){
  const show=(s,key)=>storyMarkup(s,{t:of(l),held:null,object:objectInfo(s,key),action:sceneObjectAction(s,key),feedback:null});
  const one=riddle(chapter,signs[0]),both=riddle(chapter,...signs);
  assert.match(show(one,place),new RegExp(`data-again="prop:${signs[0]}"`));
  assert.doesNotMatch(show(one,place),new RegExp(`data-again="prop:${signs[1]}"`),'nothing points at a sign not yet found');
  assert.equal(sceneObjectAction(one,'prop:'+signs[0]),null,'one sign is not enough to go');
  for(const k of signs){const back=sceneObjectAction(both,'prop:'+k);
   assert.deepEqual([back.action,back.value],['select-object',place]);assert.notEqual(of(l)(back.label),back.label)}}
 const tin=riddle(0,'noor-bear','thread-board');tin.story.step=0;
 assert.equal(sceneObjectAction(tin,'prop:thread-board'),null,'the tin is the answer: nothing leads there');
});
test('a question about the house says what to do: search it',()=>{
 for(const [l,word] of [['ar',/ابحث/],['en',/Search|Find/]]){const t=of(l);
  assert.match(t('story-mended-friend-0-seen-both'),word);assert.match(t('story-mended-friend-0-short-seen-both'),word);
  assert.doesNotMatch(t('story-mended-friend-0-seen-both'),/علبة|\btin\b/,'without the answer')}
});
test('renewing a room is said in plain words, and its sheet opens at its title',()=>{
 for(const k of ['restoreIntro','restorationObjective','activityObjective','activitiesIntro'])
  assert.doesNotMatch(of('ar')(k),/طقس|خبرتك|تحيي|تحيا|الألفة/,k);
 assert.match(readFileSync(new URL('../src/cmd-house.js',import.meta.url),'utf8'),/scrollIntoView\(\{\s*block:'start'\}\)/);
});
test('the first thing placed says what the house is for: the warmer it is, the more the guest tells',()=>{
 assert.match(of('ar')('objectiveDecorate'),/دفء.*الضيف/);assert.match(of('en')('objectiveDecorate'),/warmer.*guest/);
});
test('the button of a paper that comes up under the finger keeps its dark ground',()=>{
 assert.match(readFileSync(new URL('../src/quiet.css',import.meta.url),'utf8'),/\.scene-primary:hover\{background:/);
});

// Beginner 2: 8 of 10, "middling".
test('beginner 2: the touch that opens a sheet never closes it; a press that began outside it does',()=>{
 const on={},closed=[],sheet={addEventListener:(k,f)=>on[k]=f,getBoundingClientRect:()=>({left:0,right:100,top:50,bottom:100})};
 wireSheet({querySelector:()=>sheet},()=>closed.push(1));const at={target:sheet,clientX:50,clientY:10};
 on.click(at);assert.equal(closed.length,0,'the click of the finger that touched the visitor');
 on.pointerdown(at);on.click(at);assert.equal(closed.length,1);
 on.pointerdown({...at,clientY:70});on.click(at);assert.equal(closed.length,1,'pressed inside, let go outside');
});
test('beginner 2: the paper never folds by itself under a finger; the house folds it, and news waits only until it is read',()=>{
 const q=createQuiet(),v={text:'a line',counters:'1'};q.tick(0,v);assert.equal(q.speaking(),true);
 assert.equal(q.tick(60,v).paper,true);assert.equal(q.speaking(),false);q.hush();
 assert.equal(q.tick(61,v).paper,true,'news does not fold it');q.away(62);assert.equal(q.tick(63,v).paper,false);
 q.tick(64,{...v,text:'b'});q.hush();assert.equal(q.tick(65,{...v,text:'b'}).paper,false,'an answer to a touch takes its place');
});
test('beginner 2: a step is done by a touch anywhere on its paper; a question only by its button',()=>{
 const click=asks=>{const done=[];let f;const paper={closest:q=>q==='.objective'?paper:null},action={dataset:{action:'objective'}};
  createUIEvents({addEventListener:(k,g)=>{if(k==='click')f=g},querySelector:()=>action},{dispatch:a=>done.push(a),
   unfoldQuestion:()=>false,paperActs:()=>!asks});f({target:paper});return done};
 assert.deepEqual(click(false),['objective']);assert.deepEqual(click(true),[]);
});
test('beginner 2: where a question is met, its hint is at hand: at a sign, at the tune and at the cups',()=>{
 for(const l of LANGS){
  const show=(s,key)=>storyMarkup(s,{t:of(l),held:null,object:objectInfo(s,key),action:sceneObjectAction(s,key),feedback:null});
  const bear=riddle(0,'noor-bear');bear.story.step=0;const hint=/data-scene-action="help"/;
  assert.match(show(bear,'prop:noor-bear'),hint);assert.ok(show(bear,'prop:noor-bear').includes(of(l)('storyHelp')));
  assert.match(show(riddle(1,'sewing-machine'),'prop:sewing-machine'),hint);assert.match(show(riddle(2),'prop:tea-set'),hint);
  assert.doesNotMatch(show(riddle(1,...TUNE),'prop:flower-string'),hint,'both known: the way there is enough')}
});
test('beginner 2: a wish answered is seen for long enough, and its words are what is seen',()=>{
 const s=createState();s.elapsed=50;s.dolls.forEach(d=>d.energy=20);sim.care(s,'noor','rest');
 assert.ok(s.dolls.find(d=>d.id==='noor').actionUntil-s.elapsed>=7);
 for(const k of ['rest','restSuccess']){assert.doesNotMatch(of('ar')(k),/دثِّر|نوماً/);assert.doesNotMatch(of('en')(k),/tuck|dreams/i)}
});
test('beginner 2: when the guest has told, the paper counts the tales and says what brings the next',()=>{
 for(const l of LANGS){const s=evening({clock:130});sim.discover(s);
  assert.match(card(s,l).copy,/1.*6/);assert.match(card(s,l).copy,/دفء|warmer/);assert.equal(card(s,l).action,'light')}
});
test('beginner 2: a jasmine already watered shows no dead button',()=>{
 const s=evening();s.decor[0].tendedDay=s.day;assert.equal(sceneObjectAction(s,'decor:1'),null);
 s.decor[0].tendedDay=0;assert.equal(sceneObjectAction(s,'decor:1').action,'use-object');
});
