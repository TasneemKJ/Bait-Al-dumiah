// Beginner 5 (studio/play/2026-12-29-08-23.md) reads Arabic and began the bear's seam at its right end, twice, along
// the line. Both were refused: the needle waited at the left end. A seam nobody has begun starts where the finger does.
import test from 'node:test';import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';import {STITCH_PATTERNS} from '../src/content.js';
import {createStitch,stitchActive,stitchStatus,strokeStitch,hoopStitch} from '../src/sim-stitch.js';
const seam=STITCH_PATTERNS.find(p=>p.id==='bear-seam').sections,last=seam.at(-1);
function sewing(){const s=sim.createState();s.activities.active=createStitch(s,'mend');return s}
const from=(a,b)=>({dx:b[0]-a[0],dy:b[1]-a[1]});
const settle=s=>{for(let k=0;k<80;k++)sim.step(s,.05)};

test('a first drag from the far end, along the line, sews from that end',()=>{
 const s=sewing(),r=strokeStitch(s,from(last.at(-1),last.at(-2)));
 assert.equal(r.stitched,true);
 const st=stitchStatus(s);assert.ok(st.distance>0||st.section>0);
 assert.deepEqual(st.acceptedTrail[0],last.at(-1),'the red thread begins under the finger');
});
test('one long drag over the whole line from the far end sews too',()=>{
 const s=sewing();assert.equal(strokeStitch(s,from(last.at(-1),seam[0][0])).stitched,true);
});
test('the near end works as before',()=>{
 const s=sewing();assert.equal(strokeStitch(s,from(seam[0][0],seam[0][1])).stitched,true);
 assert.deepEqual(stitchStatus(s).acceptedTrail[0],seam[0][0]);
});
test('a seam already begun keeps its direction, and a drag across it is still no stitch',()=>{
 const s=sewing();strokeStitch(s,from(seam[0][0],seam[0][1]));
 const kept=structuredClone(stitchStatus(s).acceptedTrail);settle(s);
 assert.equal(strokeStitch(s,from(last.at(-1),last.at(-2))).stitched,undefined);
 assert.deepEqual(stitchStatus(s).acceptedTrail,kept);
 const t=sewing();assert.equal(strokeStitch(t,{dx:.2,dy:.45}).stitched,undefined);
 assert.deepEqual(stitchStatus(t).sections,seam,'a refused drag turns nothing round');
});
test('a seam begun from the far end can be finished, and is kept when one leaves and when the game is closed',()=>{
 const s=sewing();strokeStitch(s,from(last.at(-1),last.at(-2)));settle(s);
 const before=stitchStatus(s);hoopStitch(s);s.activities.active=null;
 const back=sim.restore(JSON.stringify(s)).state??sim.restore(JSON.stringify(s));
 back.activities.active=createStitch(back,'mend');
 assert.deepEqual(stitchStatus(back).acceptedTrail,before.acceptedTrail);
 for(let k=0;k<12&&stitchActive(back).section<seam.length;k++){
  const st=stitchStatus(back),n=st.front,g=st.nextGuidePoint;
  strokeStitch(back,{dx:g.x-n.x,dy:g.y-n.y});settle(back);
 }
 assert.equal(stitchStatus(back).ready,true);
});
