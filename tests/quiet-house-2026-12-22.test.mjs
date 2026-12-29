import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createQuiet,readSeconds,PAPER,COUNTERS} from '../src/quiet-hud.js';
import {keyRingMarkup,ringKeys} from '../src/key-ring.js';
import {mischiefLines} from '../src/mischief-ui.js';
import {sheetMarkup} from '../src/panels-ui.js';
import {button} from '../src/shell-markup.js';
import {createState} from '../src/simulation.js';
import {translate,number,strings} from '../src/i18n.js';

// Round 2, change 3 (2026-12-22): on a phone at rest the panels covered 20% of the screen by day and 30% at night.
// At rest the house is alone, with a folded paper, one key and the bell. Interface 4, Ease 4 before this.
const view=(text,more={})=>({text,counters:'36|1',...more});
// Since 2026-12-29 the house folds it, not the clock: it left from under the finger of two of two beginners.
test('a new line opens the paper by itself and speaks long enough to read twice; folded, the same line stays folded',()=>{
 const q=createQuiet();assert.equal(q.tick(0,view('a line')).paper,true);
 assert.equal(q.tick(readSeconds('a line')-.1,view('a line')).paper,true);
 assert.equal(q.speaking(),true);q.tick(readSeconds('a line')+.1,view('a line'));assert.equal(q.speaking(),false);q.away(12);
 assert.equal(q.tick(20,view('a line')).paper,false);assert.equal(q.tick(21,view('another')).paper,true);
 assert.ok(readSeconds('x'.repeat(400))<=PAPER.max);
});
test('the first step stays open; a paper opened by hand stays until it is folded',()=>{
 const q=createQuiet();q.tick(0,view('tea',{first:true}));assert.equal(q.tick(60,view('tea',{first:true})).paper,true);
 q.set(61,false);assert.equal(q.tick(62,view('tea')).paper,false);q.set(63,true);
 assert.equal(q.tick(200,view('tea')).paper,true);q.away(201);assert.equal(q.tick(202,view('tea')).paper,false);
});
test('a still player is shown the paper once more, once per line, never over a ritual',()=>{
 const q=createQuiet();q.tick(0,view('x'));q.away(4);q.tick(12,view('x'));
 assert.equal(q.tick(4+PAPER.idle+1,view('x',{busy:true})).paper,false);
 assert.equal(q.tick(4+PAPER.idle+2,view('x')).paper,true);q.away(50);q.tick(60,view('x'));
 assert.equal(q.tick(200,view('x')).paper,false);
});
test('buttons and the day show only for a moment after they change',()=>{
 const q=createQuiet();assert.equal(q.tick(0,view('x')).counters,false);
 assert.equal(q.tick(1,view('x',{counters:'41|1'})).counters,true);
 assert.equal(q.tick(1+COUNTERS+.1,view('x',{counters:'41|1'})).counters,false);
});
test('at rest the ring is one key that opens the others, and carries their news',()=>{
 const s=Object.assign(createState(),{day:3,journal:['jasmine']}),t=k=>translate('ar',k);
 const html=keyRingMarkup(ringKeys(s,{store:true}),t);
 assert.match(html,/data-key="ring"[^>]*aria-expanded="false"/);
 const css=readFileSync(new URL('../src/quiet.css',import.meta.url),'utf8');
 assert.match(css,/\.key-ring-holder:not\(\[data-open=true\]\) \.ring-key:not\(\[data-key=ring\]\)/);
 assert.match(css,/\[data-counters=false\][^{]*\.house-status/);
});
test('the night says a thing once: the paper names the loss and the signs, the slip only what is at stake',()=>{
 const lines=mischiefLines({type:'mischief-take',item:'teaspoon',doll:'lina',scope:'signs'},k=>k);
 assert.deepEqual(lines,['mischief-stake-lina']);
});
test('care and skill are said in words: no bar, percent or score out of a hundred',()=>{
 for(const lang of ['en','ar']){const t=k=>translate(lang,k),n=v=>number(lang,v);
  const html=sheetMarkup('household',createState(),{t,n,button,avatar:()=>'',selected:'lina'});
  assert.doesNotMatch(html,/<meter|data-need-text|\/ ?(100|١٠٠)/);
  for(const k of ['teaScore','teaBest','stitchScore','stitchBest','teaEffect','playEffect','restEffect','sootheEffect'])
   assert.doesNotMatch(strings[lang][k],/100|١٠٠|\+|%|٪/,k)}
});
test('a doll before the thing looked at steps out of the picture, inside her room; others keep their place',async()=>{
 const {stepAside,STEP_CLEAR,ROOM_REACH}=await import('../src/render/dolls.js');
 assert.equal(stepAside(.8,null),.8);assert.equal(stepAside(-1.2,{x:.8,half:.3}),-1.2);
 for(const x of [-1.6,-.5,.22,1.1,1.6])for(const half of [.1,.3,.6]){const at={x,half},to=stepAside(x+.05,at);
  assert.ok(Math.abs(to)<=ROOM_REACH);assert.ok(Math.abs(to-x)>=half+STEP_CLEAR-1e-9,`${x} ${half} ${to}`)}
});
test('the paper of a thing says its few words and offers its action once',async()=>{
 const {storyMarkup}=await import('../src/story-ui.js'),{objectInfo,sceneObjectAction}=await import('../src/object-ui.js');
 const s=createState();s.story.chapter=3;const t=k=>translate('en',k);
 for(const id of ['tea-set','wash-basin','parlor-sofa']){const key='prop:'+id,object=objectInfo(s,key);
  const html=storyMarkup(s,{t,object,action:sceneObjectAction(s,key)});
  assert.ok(html.includes(t(object.story)),id);assert.doesNotMatch(html,/again|data-scene-action="inspect"/)}
});
test('the family portrait is of the dolls themselves: their own skin, and Sami in his overalls',async()=>{
 const {PORTRAIT_SKIN,buildPortrait}=await import('../src/render/sign-props.js'),{DOLL_SKIN}=await import('../src/render/doll-measures.js');
 assert.equal(PORTRAIT_SKIN,DOLL_SKIN);assert.equal(typeof buildPortrait,'function');
 assert.match(readFileSync(new URL('../src/render/sign-props.js',import.meta.url),'utf8'),/if\(id==='sami'\)overalls\(/);
});
