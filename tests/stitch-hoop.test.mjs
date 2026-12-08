import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
// 2026-12-08, three blind runs: leaving the cloth and coming back restarted the seam at 0. An unfinished seam stays on
// the hoop: the next visit resumes the same section and distance.
const go=(s,x,y)=>{sim.controlStitch(s,{x,y,pressed:true});for(let k=0;k<80;k++)sim.step(s,.05);sim.releaseStitch(s)};
test('leaving an unfinished seam and coming back resumes it',()=>{
 const s=sim.createState();sim.beginActivity(s,'stitch');go(s,-.3,-.4);go(s,0,-.6);go(s,.3,-.3);
 const a=s.activities.active,section=a.section,distance=a.distance;assert.ok(section>=1,`section ${section}`);
 sim.endActivity(s);assert.equal(s.activities.active,null);
 assert.equal(sim.beginActivity(s,'stitch').ok,true);
 assert.equal(s.activities.active.section,section);assert.equal(s.activities.active.distance,distance);
 assert.equal(s.activities.active.pressed,false);
});
test('an untouched cloth is not kept, and a resumed seam is taken off the hoop',()=>{
 const s=sim.createState();sim.beginActivity(s,'stitch');sim.endActivity(s);assert.ok(!s.activities.hoop);
 sim.beginActivity(s,'stitch');go(s,-.45,-.2);sim.endActivity(s);sim.beginActivity(s,'stitch');assert.ok(!s.activities.hoop);
});
test('the place on the hoop survives a save and reload, and a bad one is dropped',async()=>{
 const codec=await import('../src/save-codec.js');
 const s=sim.createState();sim.beginActivity(s,'stitch');go(s,-.3,-.4);go(s,0,-.6);sim.endActivity(s);
 const back=codec.restore(JSON.stringify(s));assert.deepEqual(back.activities.hoop,s.activities.hoop);
 const bad=JSON.parse(JSON.stringify(s));bad.activities.hoop={mode:'x',patternId:'leaf',section:99,distance:1};
 assert.equal(codec.restore(JSON.stringify(bad)).activities.hoop,null);
});
