import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as sim from '../src/simulation.js';
// Four blind runs (2026-12-06 x2, 2026-12-08 x2) tapped the kettle that the opening line names ("Lina put the kettle
// on") and got only an unseen dust puff. An empty kettle now opens the tea; a kettle that hides the borrowed thing
// is still searched.
test('an empty kettle opens the tea set',()=>{
 const s=sim.createState();assert.deepEqual(sim.nookTouch(s,'kettle'),{object:'prop:tea-set'});
});
test('the kettle hiding the borrowed thing is searched, and other nooks still search',()=>{
 const s=sim.createState();s.mischief.item='teaspoon';s.mischief.spot='kettle';
 assert.deepEqual(sim.nookTouch(s,'kettle'),{search:'kettle'});
 assert.deepEqual(sim.nookTouch(sim.createState(),'jars'),{search:'jars'});
});
test('a scene touch on a nook goes through nookTouch',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/sim\.nookTouch\(app\.state,data\.nook\)/);
 assert.doesNotMatch(main,/dispatch\(focused===data\.room\?'search'/);
});
