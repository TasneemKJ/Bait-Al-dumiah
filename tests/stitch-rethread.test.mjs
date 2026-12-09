import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
// 2026-12-08, two blind runs: one slip off the seam went slack, and the spool tap that rethreads it sent the needle
// (the critic's first drag sent the needle to about (0, .59)) back to the section's start with the progress at 0. A slack thread now rethreads at the last good stitch.
const active=s=>s.activities.active;
const go=(s,x,y)=>{sim.controlStitch(s,{x,y,pressed:true});for(let k=0;k<80&&Math.hypot(active(s).needle.x-x,active(s).needle.y-y)>1e-6;k++)sim.step(s,.05)};
test('a slack thread is rethreaded at the last good stitch, keeping the progress',()=>{
 const s=sim.createState();sim.beginActivity(s,'stitch');
 go(s,-.45,-.2);const kept=active(s).distance;assert.ok(kept>.2,`sewed ${kept}`);
 go(s,0,.59);assert.equal(active(s).loose,true);// 2026-12-09: the lift rethreads by itself (the spool step was hidden from three blind critics).
 assert.equal(sim.releaseStitch(s).rethreaded,true);
 const a=active(s);assert.equal(a.loose,false);assert.ok(Math.abs(a.distance-kept)<1e-9,`progress ${a.distance} kept ${kept}`);
 assert.ok(Math.hypot(a.needle.x+.45,a.needle.y+.2)<.02,'needle back at the front of the seam');
 go(s,-.3,-.4);go(s,0,-.6);assert.equal(a.section,1,'the seam goes on from there');
});
test('a spool tap on a taut seam keeps the section (2026-12-09: it used to unpick it silently)',()=>{
 const s=sim.createState();sim.beginActivity(s,'stitch');go(s,-.45,-.2);sim.releaseStitch(s);const kept=active(s).distance;
 assert.equal(sim.unpickStitch(s).ok,false);assert.equal(active(s).distance,kept);
});
