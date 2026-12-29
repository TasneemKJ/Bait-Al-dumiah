// Beginner 6 (studio/play/2026-12-29-08-37.md) stood in the kitchen on the first night and touched the chest, the
// basket, the sign at the top, the prints, Lina and the bell; nothing said a word, and the oven was found by chance.
import test from 'node:test';import assert from 'node:assert/strict';import * as sim from '../src/simulation.js';
import {strings} from '../src/i18n.js';import {houseCommands} from '../src/cmd-house.js';import {nextStep} from '../src/objective-ui.js';
import {installMischief} from '../src/mischief-ui.js';import {installFeedback} from '../src/app-feedback.js';
const night=(nights=0)=>{const s=sim.createState();s.cares=3;s.elapsed=1000;s.story.chapter=3;s.mischief.nights=nights;
 s.wishes=['lina'];s.clock=119;sim.changeLight(s);for(let i=0;i<100&&!s.mischief.item;i++)sim.step(s,.5);assert.ok(s.mischief.item);return s};
const t=k=>strings.en[k]??k,END='mischief-prints-end';
function app(state,room){const a={state,told:[],did:[],host:{dataset:{focusRoom:room}},ui:{t,setSelected(){}},audio:{effect(){}},
 world:{walkPrints:()=>a.did.push('walk'),greet:()=>a.did.push('greet')},answer:m=>a.told.push(m),say(){},
 dispatch:(k,...v)=>houseCommands[k]?houseCommands[k](a,...v):a.did.push(k)};return a}

test('a touch on the prints lays them again and says where they end',()=>{
 const a=app(night(),'kitchen');a.dispatch('follow-prints');
 assert.deepEqual(a.did,['walk']);assert.deepEqual(a.told,[strings.en[END]]);
});
test('it names the stove, never the kettle on it, in both languages',()=>{
 assert.match(strings.ar[END],/الفرن/);assert.match(strings.en[END],/stove/);
 assert.doesNotMatch(strings.ar[END]+strings.en[END],/إبريق|غلاية|kettle|!|—/);
});
test('in the kitchen the night\'s paper follows the prints; from elsewhere it goes to the kitchen',()=>{
 const s=night(),far=nextStep(s,t,String,'parlor'),here=nextStep(s,t,String,'kitchen');
 assert.deepEqual([far.action,far.value],['focus-room','kitchen']);
 assert.equal(here.action,'follow-prints');// The sign itself says it, for as long as the thing is gone: said in passing it was missed (beginner 7).
 assert.equal(here.label+'.',strings.en[END]);
});
test('Lina, touched beside the prints, looks up and they are laid again',()=>{
 const a=app(night(),'kitchen');a.dispatch('touch-doll','lina');
 assert.ok(a.did.includes('greet')&&a.did.includes('walk'));assert.deepEqual(a.told,[strings.en[END]]);
});
test('later nights keep their riddle: the paper only goes to the room, and a doll says nothing of prints',()=>{
 const s=night(1),m=sim.missing(s);assert.equal(m.scope,'signs');
 assert.equal(nextStep(s,t,String,m.home).action,'focus-room');
 const a=app(s,m.room),d=s.dolls.find(x=>x.room===m.room);if(d)a.dispatch('touch-doll',d.id);assert.ok(!a.did.includes('walk'));
});
// Beginner 8 (studio/play/2026-12-29-09-19.md) touched the oven, as the sign says, twice, and heard nothing: the answer
// waited behind the line about Lina, and the second time the same words were held back for twenty seconds.
test('the oven answers at once and every time, over the line about Lina too',()=>{
 const node=()=>({dataset:{},style:{},setAttribute(){},append(){},querySelector:()=>null,isConnected:true,offsetWidth:200,offsetHeight:40,textContent:'',hidden:true});
 const was=[globalThis.window,globalThis.document];globalThis.window={innerWidth:393,innerHeight:852};globalThis.document={createElement:node,querySelector:()=>null};
 try{const s=night(),said=[],a={state:s,host:node(),session:{entered:true,save:()=>true},physicalActivity:()=>null,dueNotice(){return this.notices.length?0:-1},
  audio:{effect(){}},world:{mischiefPuff(){},project:()=>null,mischiefPoint:()=>null},ui:{t,n:String,tick(){},hushPaper(){},foldPaper(){},paperSpeaking:()=>false,toast:m=>said.push(m)}};
  installFeedback(a);installMischief(a);const not=strings.en['mischief-not-oven'];assert.ok(not);
  a.mischief.event({type:'mischief-take',item:'teaspoon',doll:'lina'});a.mischief.tick(performance.now());assert.ok(a.mischief.line,'the line about Lina is up');
  a.mischief.search('oven');assert.deepEqual(said,[not]);a.mischief.search('oven');assert.deepEqual(said,[not,not]);
  assert.equal(s.mischief.item,'teaspoon');assert.equal(s.mischief.stirs,0);
 }finally{[globalThis.window,globalThis.document]=was}
});
