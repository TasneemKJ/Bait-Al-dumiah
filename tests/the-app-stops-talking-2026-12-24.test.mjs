// Three blind players (2026-12-24): the first story was talked over by the app: «بلغتَ محطّة: أول لطف · +٥ زرّ», «بلغتَ خبرة المطبخ ·
// التجديد القادم يكلّف ٤٥ زرّ», «مفتاح جديد في الحلقة», and «يد مستعجلة» for a first cup of tea. The house speaks; sums are counted in
// silence by the counter, and nothing about milestones, keys or prices is said before the first story is over.
import test from 'node:test';import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';import {installFeedback} from '../src/app-feedback.js';
import {houseCommands} from '../src/cmd-house.js';import {teaView} from '../src/tea-view.js';
import {createKeyRing} from '../src/key-ring.js';
import {strings,translate,number,buttonsWord} from '../src/i18n.js';import {DOLLS} from '../src/content.js';
const LANGS=['en','ar'],sum=/[+＋]\s*[\d٠-٩]/;
function desk(lang,index){
 const state=sim.createState();state.settings.locale=lang;state.story.chapter=index;const said=[];
 const app={state,session:{entered:true,save:()=>true},host:{querySelector:()=>null},audio:{effect(){}},
  ui:{t:k=>translate(lang,k),n:v=>number(lang,v),close(){},tick(){},refresh(){}}};
 installFeedback(app);app.tellNews=m=>said.push(m);app.say=m=>said.push(m);return {app,state,said};
}
const NEWS=[{type:'milestone',id:'first-care',reward:5},{type:'bond',id:'lina',level:1,reward:6},
 {type:'full-house',reward:8,streak:1},{type:'sewn'}];
for(const l of LANGS)test(`${l}: nothing of the app is said before the first story is over; after it, no sum is spoken`,()=>{
 const first=desk(l,0);for(const e of NEWS)first.app.announce(e);assert.deepEqual(first.said,[]);
 const later=desk(l,1);for(const e of NEWS)later.app.announce(e);assert.ok(later.said.length>=3);
 for(const line of later.said)assert.doesNotMatch(line,sum,line);
});
for(const l of LANGS)test(`${l}: a wish granted is answered by its words alone; the counter shows the gain`,()=>{
 for(const d of DOLLS){const {app,state,said}=desk(l,0),before=state.buttons,action=sim.wishFor(state,d.id);
  if(d.id==='lina')continue;app.world=null;houseCommands.care(app,{id:d.id,action});
  assert.ok(state.buttons>before);assert.equal(said.length,1);assert.doesNotMatch(said[0],sum)}
});
for(const l of LANGS)test(`${l}: a first cloth and a first tea are not marked, and nothing is priced there`,()=>{
 const s=sim.createState();s.settings.locale=l;sim.beginActivity(s,'tea');
 const tea={...sim.teaStatus(s),phase:'served',result:{score:20,reward:6,bonus:1},best:0},v=teaView(s,tea);
 for(const line of [v.progress,v.status,v.detail])assert.doesNotMatch(line,/[\d٠-٩]/,line);
 assert.ok(!v.progress.includes(translate(l,'hand-0')),'no mark for a hurried hand');
});
test('no key is announced before the first story is over',()=>{
 const s=sim.createState(),said=[];const doc={createElement:()=>({dataset:{},style:{}}),addEventListener(){}};
 const host={ownerDocument:doc,append(){},querySelector:()=>null};
 const ring=createKeyRing(host,()=>s,{t:k=>k,say:m=>said.push(m)});s.achieved.push('first-care');ring.update();
 assert.deepEqual(said,[]);s.story.chapter=1;s.day=2;ring.update();assert.ok(said.length>0);
});
test('a count of buttons takes its right form in Arabic',()=>{
 for(const [n,w] of [[1,'زرّ'],[3,'أزرار'],[10,'أزرار'],[11,'زرّاً'],[45,'زرّاً'],[99,'زرّاً'],[100,'زرّ'],[103,'أزرار'],[111,'زرّاً']])
  assert.equal(buttonsWord('ar',n),w,String(n));
 assert.equal(buttonsWord('en',1),'button');assert.equal(buttonsWord('en',45),'buttons');
});
test('no line prices or counts with a frozen word',()=>{
 for(const [k,v] of Object.entries(strings.ar))assert.doesNotMatch(v,/\}\s*زرّ(?!اً)/,k);
});
test('the help button says that it is help',()=>{
 assert.notEqual(strings.ar.storyHelp,'ساعدني');assert.notEqual(strings.en.storyHelp,'Help me');
});
for(const l of LANGS)test(`${l}: the second hint for the tune shows where to compare, and leaves the comparing to the player`,()=>{
 const h=n=>strings[l][`story-lost-song-2-help-${n}`],answer={en:/\b(left|right|middle)\b/i,ar:/يمين|يسار|وسط/}[l];
 for(const n of [1,2])assert.doesNotMatch(h(n),answer);
 assert.match(h(2),{en:/stem/i,ar:/ساق|سيقان/}[l]);
});
test('help shows the sign that was not looked at; the answer waits until every sign was seen',()=>{
 for(const [chapter,step,signs] of [[0,0,['noor-bear','thread-board']],[1,2,['flower-string','flower-cloth']],
   [2,2,['doorstep','family-portrait']]])for(const start of [[],[signs[0]],[signs[1]]]){
  const s=sim.createState();s.story.chapter=chapter;s.story.step=step;for(const k of start)sim.lookAtSign(s,'prop:'+k);
  for(let i=0;i<9&&!sim.storyPointing(s);i++){const r=sim.askStoryHelp(s);assert.ok(r.ok);
   if(r.show)assert.ok(sim.lookAtSign(s,r.show),'it shows a thing not seen yet')}
  assert.ok(sim.storyPointing(s));assert.deepEqual([...s.story.seen].sort(),[...signs].sort(),'both were shown first');
 }
});
