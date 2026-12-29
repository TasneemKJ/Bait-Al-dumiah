// Two more new players played the repaired game (studio/play/evidence/2026-12-29-full-play/redo.md). What each test holds
// was met by one or both of them; R1 to R10 are the rows there.
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as sim from '../src/simulation.js';import {createState} from '../src/sim-state.js';
import {DOLLS,MUSIC_BOXES,MUSIC_MIDNIGHT,INTERACTIVE_PROPS} from '../src/content.js';import {translate} from '../src/i18n.js';
import {nextStep} from '../src/objective-ui.js';import {houseCommands} from '../src/cmd-house.js';
import {mischiefLines} from '../src/mischief-ui.js';import {lampStays} from '../src/hud-sync.js';
import {teaGoing} from '../src/tea-to-her.js';import {musicTouch} from '../src/render/world-pointers.js';

const done=s=>{s.story.chapter=3;s.story.lastActionAt=-1e3;s.cares=5;s.hints.calm=s.hints.evening=true;return s};
const night=day=>{const s=done(createState());Object.assign(s,{day,clock:120,dayTime:60,elapsed:1000*day});s.events=[];return s};
const run=(s,seconds)=>{const seen=[];for(let i=0;i<seconds*2;i++){sim.step(s,.5);seen.push(...s.events.splice(0))}return seen};
const card=(s,l='ar')=>nextStep(s,k=>translate(l,k),String,'');

test('R1: one task a night: every third night is the music boxes, with the whole time to midnight; the others hide a thing',()=>{
 for(let day=1;day<=12;day++){const s=night(day),seen=run(s,20),boxes=seen.some(e=>e.type==='musicbox-dusk');
  assert.equal(boxes,day%3===0,'boxes on night '+day);assert.equal(Boolean(s.mischief.item),day%3!==0,'a thing on night '+day);
  if(boxes)assert.ok(MUSIC_MIDNIGHT-120>=40)}
 const hurried=night(3);hurried.dayTime=0;run(hurried,10);assert.equal(sim.windingOpen(hurried),true,'a hurried evening is no empty night');
 const s=night(3);s.clock=100;s.dayTime=100;assert.equal(sim.forecast(s),null,'the canary does not wait for a visitor who takes nothing');
});
test('R2: on that night the card says the task, step by step, and leads to the key',()=>{
 for(const l of ['ar','en']){const s=night(3);run(s,2);const t=k=>translate(l,k);
  assert.equal(card(s,l).copy,t('musicCardKey'));assert.deepEqual([card(s,l).action,card(s,l).value],['focus-room','parlor']);
  sim.moveKey(s,'kitchen');assert.equal(card(s,l).copy,t('musicCardWind'));assert.equal(card(s,l).value,'kitchen');
  sim.turnKey(s,'lina',2);assert.equal(card(s,l).copy,t('musicCardNext'));assert.notEqual(card(s,l).value,'kitchen');
  for(const b of MUSIC_BOXES){sim.moveKey(s,b.room);sim.turnKey(s,b.doll,2)}
  assert.ok(!['musicCardKey','musicCardWind','musicCardNext'].map(t).includes(card(s,l).copy),'three wound: nothing more to do')}
});
const house=(s,world={})=>{const said=[],app={state:s,world,host:{dataset:{}},ui:{t:k=>translate('ar',k)},audio:{effect(){}},save(){},
  say:m=>said.push(m),answer:m=>said.push(m)};return {app,said}};
test('R3: the key says it is in the hand; a box after midnight says why it no longer turns',()=>{
 const s=night(3);run(s,2);const {app,said}=house(s,{holdKey(){},rattleBox:()=>true});
 houseCommands['hold-key'](app);assert.deepEqual(said.splice(0),[translate('ar','musicKeyHeld')]);
 houseCommands['hold-key'](app);assert.deepEqual(said.splice(0),[],'put back: nothing to say');
 run(s,60);houseCommands['turn-key'](app,{doll:'noor',turns:.25});assert.deepEqual(said,[translate('ar','musicTooLate')]);
});
test('R4: while the boxes run down the key takes the finger before the cabinet under it; a searched room has no box in the way',()=>{
 const box={userData:{musicBox:'noor'}},key={userData:{musicKey:true}},all=[box,key];
 assert.deepEqual(musicTouch(all,{whole:false,open:false,seeking:true}),[],'the paw print beside the box is what is meant');
 assert.deepEqual(musicTouch(all,{whole:false,open:false,seeking:false}),all);assert.deepEqual(musicTouch(all,{whole:true,open:false}),[]);
 assert.deepEqual(musicTouch(all,{whole:true,open:true}),all);
 assert.match(readFileSync(new URL('../src/render/music-boxes.js',import.meta.url),'utf8'),/k\.hit\.userData\.inner=m\.open/);
});
test('R5: a loss is said at once, names the thing, and says tomorrow for tomorrow',()=>{
 const t=k=>translate('ar',k),stirred=mischiefLines({type:'mischief-lost',item:'ribbon',doll:'noor',why:'stirred'},t);
 assert.match(stirred[0],/شريط نور/);assert.doesNotMatch(stirred.join(),/[{}]/);assert.match(stirred[1],/غداً/);
 assert.match(mischiefLines({type:'mischief-lost',item:'ribbon',doll:'noor',why:'dawn'},t)[1],/اليوم/);
 for(const d of DOLLS)assert.notEqual(translate('en','mischief-quiet-next-'+d.id),'mischief-quiet-next-'+d.id);
 assert.match(readFileSync(new URL('../src/mischief-ui.js',import.meta.url),'utf8'),/now:e\.why==='stirred'/);
});
test('R6: the search names the room of the slate, then the room of the footprints',()=>{
 for(const l of ['ar','en'])for(const [day,item] of [[2,'ribbon'],[4,'strainer'],[5,'spool']]){const s=night(day);
  Object.assign(s.mischief,{item,spot:'oven',nights:day,takenDay:day,takenAt:s.elapsed});
  const {copy,value}=card(s,l);assert.ok(copy.includes(translate(l,value)),copy);assert.doesNotMatch(copy,/[{}]/)}
});
test('R7: the knock of a night never points into a room',()=>{
 assert.match(translate('ar','nightHint-1'),/الباب/);assert.match(translate('en','nightHint-1'),/door/);
 assert.doesNotMatch(translate('ar','nightHint-1'),/الأرض/);assert.doesNotMatch(translate('en','nightHint-1'),/low/);
});
test('R8: at night, and once the three stories are over, the lantern stays on the house',()=>{
 const s=done(createState());s.clock=40;s.wishes=[];assert.equal(lampStays(s),true);
 s.story.chapter=1;assert.equal(lampStays(s),false,'the quiet house of the first stories');
 s.clock=130;s.lastSecretDay=0;assert.equal(lampStays(s),true);
 assert.match(readFileSync(new URL('../src/quiet.css',import.meta.url),'utf8'),/data-lantern=true/);
});
test('R9: the guest’s cup leaves the table by itself, as a wished-for tea does',()=>{
 assert.equal(teaGoing({phase:'served',mode:'guest',result:{}}),true);assert.equal(teaGoing({phase:'served',result:{wish:'lina'}}),true);
 assert.equal(teaGoing({phase:'served',mode:'ritual',result:{}}),false);assert.equal(teaGoing({phase:'pour',mode:'guest'}),false);
 for(const l of ['ar','en'])assert.doesNotMatch(translate(l,'teaGuestServedShort'),/انقر|[Tt]ouch/);
});
test('R10: the stitched cloth is wide enough for a finger and answers before the sofa; counts never break or mix digits',()=>{
 const cloth=INTERACTIVE_PROPS.find(p=>p.id==='flower-cloth'),portrait=INTERACTIVE_PROPS.find(p=>p.id==='family-portrait');
 assert.ok(cloth.inner&&cloth.size[0]>=.8&&cloth.size[1]>=.95);
 assert.ok(cloth.position[0]-cloth.size[0]/2>=portrait.position[0]+portrait.size[0]/2,'clear of the portrait');
 const src=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
 assert.doesNotMatch(src('activities-ui.js'),/\/3</);
 assert.match(src('app-feedback.js'),/n\(event\.wishes\)\}\\u00a0\/\\u00a0/);
});
