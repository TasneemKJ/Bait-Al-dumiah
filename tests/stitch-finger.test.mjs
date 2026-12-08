import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
// 2026-12-08: two blind runs at a finger's pace stalled at about half a seam: the thread went slack whenever the
// needle strayed ~9 px from the line on a phone (corridor .11), while a fingertip covers ~40 px. A hand that wobbles
// 0.13 cloth units (about 11 px) either side of each segment must still sew; a big miss (0.3) must still go slack.
const active=s=>s.activities.active;
function trace(wobble){
 const s=sim.createState();sim.beginActivity(s,'stitch');const sec=sim.stitchStatus(s).sections[0];
 for(let i=1;i<sec.length;i++){
  const [ax,ay]=sec[i-1],[bx,by]=sec[i],len=Math.hypot(bx-ax,by-ay),nx=-(by-ay)/len,ny=(bx-ax)/len;
  for(const f of [.25,.5,.75,1]){const side=(Math.round(f*4)%2?1:-1)*wobble;
   const x=ax+(bx-ax)*f+nx*side*(f<1?1:0),y=ay+(by-ay)*f+ny*side*(f<1?1:0);
   assert.equal(sim.controlStitch(s,{x,y,pressed:true}).ok,true);
   for(let k=0;k<40&&Math.hypot(active(s).needle.x-x,active(s).needle.y-y)>1e-6;k++)sim.step(s,.05);}
 }
 return active(s);
}
test('a finger-sized wobble along the seam keeps sewing',()=>{
 const a=trace(.13);assert.equal(a.loose,false,'thread went slack on an 11 px wobble');assert.ok(a.section>=1||a.distance>0);
});
test('a real miss still slackens the thread',()=>{assert.equal(trace(.3).loose,true)});
