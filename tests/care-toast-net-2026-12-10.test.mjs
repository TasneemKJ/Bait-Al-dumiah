// Antigravity play pass 2026-12-10 F2: Lina's tea wish said «+٨ أزرار كسبتَها» while the counter rose by 6 (the tea
// costs 2). Since 2026-12-24 the words are about her and carry no sum; the counter alone shows the gain, so the two
// cannot disagree.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {DOLLS} from '../src/content.js';
import {houseCommands} from '../src/cmd-house.js';

const digits=(t)=>t.replace(/[٠-٩]/g,(d)=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
test('a granted wish is answered in words, and only the counter carries the sum',()=>{
 // Lina's tea is poured by hand since 2026-12-24 (a-touch-is-answered); the other wishes are granted where she stands.
 for(const d of DOLLS.filter(x=>x.id!=='lina')){
  const s=sim.createState();s.buttons=50;const said=[];
  const app={state:s,say:(t)=>said.push(t),answer:(t)=>said.push(t),save(){},audio:{effect(){}},world:null,
   ui:{close(){},tick(){},t:(k)=>k,n:(v)=>String(v)},dispatch(){}};
  const before=s.buttons;houseCommands.care(app,{id:d.id,action:sim.wishFor(s,d.id)});
  assert.ok(s.wishes.includes(d.id),`${d.id}: the wish was granted`);
  assert.ok(s.buttons>before,`${d.id}: the counter gains`);
  assert.doesNotMatch(digits(said.join(' ')),/\d/,`${d.id}: ${said.join(' ')}`);
 }
});
