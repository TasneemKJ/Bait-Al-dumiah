// Antigravity play pass 2026-12-10 F2: Lina's tea wish said «+٨ أزرار كسبتَها» while the counter rose by 6 (the tea
// costs 2). The number a care toast shows is what the counter actually gains.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {DOLLS} from '../src/content.js';
import {houseCommands} from '../src/cmd-house.js';

const digits=(t)=>t.replace(/[٠-٩]/g,(d)=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
test('a granted wish toast shows the buttons the counter gains, cost included',()=>{
 for(const d of DOLLS){
  const s=sim.createState();s.buttons=50;const said=[];
  const app={state:s,say:(t)=>said.push(t),save(){},audio:{effect(){}},world:null,
   ui:{close(){},tick(){},t:(k)=>k,n:(v)=>String(v)}};
  const before=s.buttons;houseCommands.care(app,{id:d.id,action:sim.wishFor(s,d.id)});
  assert.ok(s.wishes.includes(d.id),`${d.id}: the wish was granted`);
  const m=digits(said.at(-1)??'').match(/\+(\d+)/);
  assert.ok(m,`${d.id}: the toast names a gain: ${said.at(-1)}`);
  assert.equal(Number(m[1]),s.buttons-before,`${d.id}: toast +${m[1]} but the counter moved ${s.buttons-before}`);
 }
});
