// A player who had never held a game played the house to its second morning and could not say how a day ends
// (studio/design/2026-12-29-until-a-beginner-understands.md). Each test holds one cause of what they did not understand.
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as sim from '../src/simulation.js';import {createState} from '../src/sim-state.js';
import {DOLLS} from '../src/content.js';import {translate} from '../src/i18n.js';
import {nextStep,opensFirst} from '../src/objective-ui.js';import {storyObjective,storyMarkup} from '../src/story-ui.js';
import {objectInfo,sceneObjectAction} from '../src/object-ui.js';import {paperWords,wireSheet} from '../src/hud-sync.js';
import {createQuiet} from '../src/quiet-hud.js';import {createUIEvents} from '../src/ui-events.js';
import {createTeaToHer} from '../src/tea-to-her.js';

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
  // The string's flowers are on the cylinder itself: no way back is offered to what is in view (owner, 2026-12-29).
  if(chapter===2)assert.match(show(one,place),new RegExp(`data-again="prop:${signs[0]}"`));
  assert.doesNotMatch(show(one,place),new RegExp(`data-again="prop:${signs[1]}"`),'nothing points at a sign not yet found');
  assert.equal(sceneObjectAction(one,'prop:'+signs[0]).value,'prop:'+signs[1],'one sign is not enough to go back');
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
// Since beginner 3 a riddle with a sign still to be found names its place; the hint is left for the last question.
test('beginner 2: where a question is met, there is a way on: at a sign, at the tune and at the cups',()=>{
 for(const l of LANGS){
  const show=(s,key)=>storyMarkup(s,{t:of(l),held:null,object:objectInfo(s,key),action:sceneObjectAction(s,key),feedback:null});
  const bear=riddle(0,'noor-bear'),board=riddle(0,'noor-bear','thread-board');bear.story.step=board.story.step=0;
  const hint=/data-scene-action="help"/,way=/class="scene-primary"/;
  assert.match(show(bear,'prop:noor-bear'),way);assert.match(show(riddle(1,'sewing-machine'),'prop:sewing-machine'),way);
  assert.match(show(riddle(2),'prop:tea-set'),way);assert.match(show(board,'prop:thread-board'),hint);
  assert.ok(show(board,'prop:thread-board').includes(of(l)('storyHelp')));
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

// Beginner 3: 9 of 10 and "middling". Lost at the same three riddles as the two before; the hint beside the question had
// been repaired twice, so the way itself is changed: a question names the next place to look, on its big button.
const paper=(s,key,l='ar')=>storyMarkup(s,{t:of(l),held:null,object:objectInfo(s,key),action:sceneObjectAction(s,key),feedback:null});
test('beginner 3: a riddle names the next place to look on its button, in the house and on every paper of it',()=>{
 const bear=(...seen)=>{const s=riddle(0,...seen);s.story.step=0;return s};
 for(const l of LANGS)for(const [s,at,to] of [[bear('noor-bear'),'prop:noor-bear','thread-board'],
  [riddle(1,'sewing-machine'),'prop:sewing-machine','flower-string'],[riddle(1,'flower-string'),'prop:flower-string','flower-cloth'],
  [riddle(1,'flower-string'),'prop:sewing-machine','flower-cloth'],[riddle(2),'prop:tea-set','doorstep'],
  [riddle(2,'doorstep'),'prop:doorstep','family-portrait']]){
  const o=storyObjective(s,of(l),''),a=sceneObjectAction(s,at);
  assert.deepEqual([o.action,o.value],['select-object','prop:'+to]);assert.deepEqual([a?.action,a?.value],['select-object','prop:'+to]);
  assert.equal(o.label,of(l)('to-'+to));assert.notEqual(o.label,'to-'+to);assert.ok(paper(s,at,l).includes(o.label));
  assert.ok(!paper(s,at,l).includes(of(l)('storyHelp')),'one way on, not two');assert.ok(opensFirst(o),'the question is read first')}
});
test('beginner 3: the player still puts the signs together: no button leads to the tin, and a tune once touched can be tried',()=>{
 const tin=riddle(0,'noor-bear','thread-board');tin.story.step=0;assert.equal(sceneObjectAction(tin,'prop:thread-board'),null);
 assert.equal(storyObjective(tin,of('ar'),'').action,'story-help');assert.match(paper(tin,'prop:thread-board'),/data-scene-action="help"/);
 const s=riddle(1,'sewing-machine');s.story.pins=[1,1,1,2];
 assert.equal(sceneObjectAction(s,'prop:sewing-machine').action,'story-interact');
 assert.match(paper(s,'prop:sewing-machine'),/data-again="prop:flower-string"/,'and the way to the flowers stays');
});
test('beginner 3: a wish granted is seen also when another room was in view; in her own room the view stays',()=>{
 const s=createState(),went=[],room=sim.dollRoom(s,'noor'),other=room==='parlor'?'kitchen':'parlor';
 const see=dataset=>{went.length=0;createTeaToHer({state:s,host:{dataset},world:{focusDoll:id=>went.push(id)},roomViews:{update(){}}}).see('noor');return went.length};
 assert.equal(see({focusRoom:other,focusDoll:''}),1);assert.equal(see({focusRoom:'',focusDoll:'sami'}),1);
 assert.equal(see({focusRoom:'',focusDoll:''}),1);assert.equal(see({focusRoom:room,focusDoll:''}),0);assert.equal(see({focusRoom:'',focusDoll:'noor'}),0);
});
test('beginner 3: words read for others are gone: «بكرة» was read as tomorrow, «وسِر» as a slip of the pen',()=>{
 for(const k of ['storyPick-mint-tin','storyChoose'])assert.doesNotMatch(of('ar')(k),/بكرة/);
 assert.doesNotMatch(of('ar')('stitchPointerInstructions'),/وسِر/);
});
test('beginner 3: the arrow points the reading way, and on the shortest phone a question keeps its words',()=>{
 const css=readFileSync(new URL('../src/quiet.css',import.meta.url),'utf8');
 assert.match(css,/\[dir="?rtl"?\][^{]*:is\(\.leads-on,\.leads-back\) \.scene-primary svg\{transform:scaleX\(-1\)\}/);
 assert.match(paper(riddle(1,'sewing-machine'),'prop:sewing-machine'),/object-ribbon tune-paper leads-on"/);
 assert.match(paper(riddle(1,...TUNE),'prop:flower-cloth'),/ leads-back"/);
 assert.doesNotMatch(css,/\.leads-on[^{,]*\.ribbon-copy p\{display:none\}/);
});

// Beginner 4: the buttons carried them through the riddles; the needle and the tune's own button did not.
test('beginner 4: the needle is asked for in one way, the way that works: a finger along the line to the bead',()=>{
 for(const [l,grip,bead] of [['ar',/المقبض/,/الخرزة/],['en',/\bgrip\b/i,/bead/]])for(const k of ['stitchPointerInstructions','stitchLeftLine','stitchStrokeWay','stitchMissed']){
  assert.doesNotMatch(of(l)(k),grip,k);assert.match(of(l)(k),bead,k)}
 for(const l of LANGS)assert.doesNotMatch(of(l)('stitchPointerShort'),/المقبض|\bgrip\b/i);
});
test('beginner 4: an untouched tune cannot be tried: nothing was set yet, and the button said so with «not the tune»',()=>{
 for(const l of LANGS){const s=riddle(1,...TUNE);
  assert.equal(sceneObjectAction(s,'prop:sewing-machine'),null);assert.ok(!paper(s,'prop:sewing-machine',l).includes(of(l)('storyPlayTune')));
  assert.ok(paper(s,'prop:sewing-machine',l).includes(of(l)('storyPick-pattern')),'what to touch is said');
  s.story.pins=[2,0,1,2];assert.equal(sceneObjectAction(s,'prop:sewing-machine').action,'story-interact')}
});
