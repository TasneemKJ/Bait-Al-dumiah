import test from 'node:test';import assert from 'node:assert/strict';
import {INTERACTIVE_PROPS,MISCHIEF_SPOTS} from '../src/content.js';
import * as sim from '../src/simulation.js';
// The family portrait hung exactly over its own hiding place: each touch opened the picture's paper, so whatever the
// visitor hid behind it could not be found (one night in twelve; found while the rough night riddle was built).
const same=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<.05);
test('a thing of the story that covers a hiding place is that hiding place',()=>{
 const over=MISCHIEF_SPOTS.flatMap(p=>INTERACTIVE_PROPS.filter(o=>p.at&&o.room===p.room&&same(o.position,p.at))
  .map(o=>[o.id,p.id]));
 assert.ok(over.some(([o])=>o==='family-portrait'),'the portrait still hangs there');
 for(const [object,spot] of over)assert.equal(sim.spotForObject('prop:'+object)?.id,spot,object);
});
test('the portrait is a hiding place only while it is asked for: other things are not',()=>{
 assert.equal(sim.spotForObject('prop:moon-bed').id,'quilt');assert.equal(sim.spotForObject('prop:flower-cloth'),null);
 assert.equal(sim.spotForObject(undefined),null);
});
