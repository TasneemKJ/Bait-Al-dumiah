import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {createStitch} from '../src/sim-stitch.js';
// 2026-12-09 blind run (studio/play/2026-12-08-22-24): the bear's second seam stopped at 97% for five tries; the needle
// sat a few px short of the end bead and each retry moved across the seam, not into the end. Lifting the needle with
// the thread taut and the last stitch within the corner radius now closes it; a lift far from the end does not.
const A=s=>s.activities.active;
function go(s,x,y){sim.controlStitch(s,{x,y,pressed:true});for(let k=0;k<80&&Math.hypot(A(s).needle.x-x,A(s).needle.y-y)>1e-6;k++)sim.step(s,.05)}
function lift(s){sim.controlStitch(s,{x:A(s).needle.x,y:A(s).needle.y,pressed:false});sim.step(s,.05)}
function nearEnd(stop){
 const s=sim.createState();s.activities.active=createStitch(s,'mend');
 go(s,-.44,-.13);go(s,-.30,-.20);go(s,-.15,-.13);go(s,0,-.05);go(s,.15,.05);go(s,.30,.15);
 const [ax,ay]=[.30,.15],[bx,by]=[.58,-.05],f=stop;go(s,ax+(bx-ax)*f,ay+(by-ay)*f);return s;
}
// The needle trails the finger (STITCH_SPEED); a lift while the end's pull is still carrying it in used to cancel the pull.
function liftDuringPull(){
 const s=nearEnd(.6);sim.controlStitch(s,{x:.58,y:-.05,pressed:true});
 for(let k=0;k<80&&!A(s).capture&&A(s).section===1;k++)sim.step(s,.01);
 assert.ok(A(s).capture,'the end pull never started');sim.releaseStitch(s);sim.step(s,.05);return s;
}
test('a lift while the end pulls the needle in still closes the seam',()=>{
 const s=liftDuringPull();assert.equal(A(s).section,2,'stranded short of the end');
 assert.equal(sim.stitchStatus(s).ready,true);
});
test('a lift halfway along the last edge does not close it',()=>{
 const s=nearEnd(.5);sim.releaseStitch(s);sim.step(s,.05);assert.equal(A(s).section,1);
});
test('a slack thread is not closed by a lift',()=>{
 const s=nearEnd(.6);sim.controlStitch(s,{x:.58,y:-.05,pressed:true});
 for(let k=0;k<80&&!A(s).capture;k++)sim.step(s,.01);A(s).loose=true;sim.releaseStitch(s);assert.equal(A(s).section,1);
});
