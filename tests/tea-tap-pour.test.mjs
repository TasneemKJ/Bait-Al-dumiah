import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTeaGesture} from '../src/tea-input.js';
import {createHoldPour,SPLASH_SECONDS} from '../src/tea-ui.js';
import * as sim from '../src/simulation.js';

// Round 2, change 2 (2026-12-22): 5 of 6 players and buyers met a tea that one tap finished by itself, while the store
// page sells a pour by hand. Press and hold a cup: the pot pours until the finger lifts. A tap is one small splash, so
// a new player who only taps (first 30 s, owner 2026-11-14) still pours, and nothing is ever filled for the player.
const pointer=(x,y)=>({pointerId:1,clientX:x,clientY:y,button:0,isPrimary:true});
const tea=()=>{const s=sim.createState();assert.equal(sim.beginActivity(s,'tea').ok,true);return s};
const act=s=>(action,value)=>action==='tea-control'?sim.controlTea(s,value):action==='tea-release'?sim.releaseTea(s):null;
const rig=s=>createHoldPour(()=>sim.teaStatus(s),act(s));
const frames=(s,pour,n)=>{for(let i=0;i<n;i++){sim.step(s,1/60);pour.tick(1/60)}};
const cup=(s,i)=>sim.teaStatus(s).cups[i];

test('a touch that never leaves the pot is a tap; a drag is still the held pour',()=>{
 const g=createTeaGesture(),pouring={phase:'pour',aim:.2,cups:[]};
 g.down(pointer(100,100),'pot',pouring,.2);assert.equal(g.moved,false);
 assert.deepEqual(g.up(pointer(103,104),'pot'),{type:'pour-tap'});
 g.down(pointer(100,100),'pot',pouring,.2);g.move(pointer(100,150),.2);assert.equal(g.moved,true);
 assert.deepEqual(g.up(pointer(100,150),'pot'),{type:'release'});
});
test('a tap is one small splash into one cup: no cup is ready and nothing is served',()=>{
 const s=tea(),pour=rig(s);pour.start(0);pour.release();frames(s,pour,240);
 const c=cup(s,0);assert.ok(c.fill>.08&&c.fill<.2,`splash ${c.fill}`);assert.equal(c.ready,false);
 assert.equal(cup(s,1).fill,0);assert.equal(sim.teaStatus(s).phase,'pour');assert.equal(sim.teaStatus(s).pressed,false);
});
test('holding pours until the finger lifts; held past the line it overfills, and never serves by itself',()=>{
 const s=tea(),pour=rig(s);pour.start(0);frames(s,pour,60);const half=cup(s,0).fill;assert.ok(half>.2&&half<.4);
 pour.release();frames(s,pour,60);assert.ok(cup(s,0).fill-half<.02,'it stops with the finger');
 pour.start(0);frames(s,pour,240);assert.equal(cup(s,0).overfilled,true);assert.equal(sim.teaStatus(s).phase,'pour');
});
test('the line can be hit by a person: a quarter of a second either side of it is still a good cup',()=>{
 for(const late of [-13,0,13]){const s=tea(),pour=rig(s),flow=()=>cup(s,0);pour.start(0);let n=0;
  while(flow().fill<flow().target&&n++<600)frames(s,pour,1);
  const t=tea(),p=rig(t);p.start(0);frames(t,p,n+late);p.release();frames(t,p,30);
  assert.equal(cup(t,0).ready,true,`${late} frames`);assert.ok(n>90&&n<220,`${(n/60).toFixed(1)} s a cup`)}
});
test('taps alone can finish every cup, at every line the game asks for',()=>{
 for(let day=1;day<8;day++){const s=sim.createState();s.day=day;sim.beginActivity(s,'tea');const pour=rig(s);
  for(const i of [0,1]){let n=0;while(!cup(s,i).ready&&n++<12){pour.start(i);pour.release();frames(s,pour,60)}
   assert.equal(cup(s,i).ready,true,`day ${day} cup ${i}`)}
  assert.equal(sim.serveTea(s).ok,true)}
});
test('a grab of the pot waits a moment before pouring, so a drag spills nothing',()=>{
 const s=tea(),pour=rig(s);pour.start(0,.18);frames(s,pour,6);assert.equal(cup(s,0).fill,0);pour.stop();
 frames(s,pour,60);assert.equal(cup(s,0).fill,0);pour.start(0,.18);pour.release();frames(s,pour,60);
 assert.ok(cup(s,0).fill>.08,'a quick tap on the pot still splashes');
});
test('a hold ends with the ritual and never pours on',()=>{
 const s=tea(),pour=rig(s);pour.start(0);sim.endActivity(s);pour.tick(1/60);assert.equal(pour.cup,null);
 assert.ok(SPLASH_SECONDS<.7);
});
test('the words teach the hold, in both languages',async()=>{
 const {strings}=await import('../src/i18n.js');
 for(const k of ['teaPointerInstructions','teaPointerShort']){assert.match(strings.en[k],/hold/i);assert.match(strings.ar[k],/مطوّلاً|اضغط/)}
 assert.doesNotMatch(readFileSync(new URL('../src/tea-ui.js',import.meta.url),'utf8'),/createTapPour/);
});

test('while a finger pours, no number or counter is written on the screen; the keyboard keeps its readout',async()=>{
 const {teaView}=await import('../src/tea-view.js'),s=tea();
 const touch=teaView(s,sim.teaStatus(s)),keys=teaView(s,sim.teaStatus(s),{inputMode:'keyboard'});
 assert.equal(touch.shownStatus,'');assert.equal(touch.shownProgress,'');assert.match(touch.cups.join(' '),/[%٪]/);
 assert.ok(keys.shownStatus&&keys.shownProgress);assert.ok(teaView(s,sim.teaStatus(s),{reason:'teaSpilled'}).shownStatus);
});
test('a touch that misses the cups pours the cup under the finger, never the one the spout last left',()=>{
 const src=readFileSync(new URL('../src/tea-input-bindings.js',import.meta.url),'utf8');
 assert.match(src,/missed\?nearestFinger\(tea,projected\):nearestOpen\(tea\)/);
});
