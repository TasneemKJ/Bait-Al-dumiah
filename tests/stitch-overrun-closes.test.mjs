// 2026-12-09, blind run 2026-12-08-22-38 replayed in a browser: the finger passed beside the bear seam's middle bead,
// inside the thread's corridor (.16) but outside the end's pull disk (.10). The front stopped a hair short of the end,
// the part showed "100%" and never counted, and every later move ran on past the end. Overrunning the end inside the
// corridor now pulls the needle onto the bead.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {STITCH_CORRIDOR,STITCH_VERTEX_RADIUS} from '../src/stitch-path.js';

const drag=(s,from,to,steps=30)=>{for(let i=1;i<=steps;i++){sim.controlStitch(s,{x:from[0]+(to[0]-from[0])*i/steps,
 y:from[1]+(to[1]-from[1])*i/steps,pressed:true});sim.step(s,.03)}};
function sewToLastEdge(){
 const s=sim.createState();sim.beginActivity(s,'stitch');const sec=sim.stitchStatus(s).sections[0];
 for(let k=0;k<4000;k++){const p=sim.stitchStatus(s).nextGuidePoint;
  if(Math.hypot(p.x-sec.at(-1)[0],p.y-sec.at(-1)[1])<1e-9)break;
  sim.controlStitch(s,{x:p.x,y:p.y,pressed:true});sim.step(s,.05)}
 return {s,a:sec.at(-2),b:sec.at(-1)};
}
test('running past the end beside the bead, inside the corridor, completes the part',()=>{
 const {s,a,b}=sewToLastEdge(),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
 const side=(STITCH_VERTEX_RADIUS+STITCH_CORRIDOR)/2;
 const at=f=>[a[0]+dx*f+nx*side,a[1]+dy*f+ny*side];
 drag(s,[sim.stitchStatus(s).needle.x,sim.stitchStatus(s).needle.y],at(.5));drag(s,at(.5),at(1.25));
 for(let i=0;i<30;i++)sim.step(s,.05);
 const st=sim.stitchStatus(s);
 assert.equal(st.loose,false,'the path stayed inside the corridor');
 assert.equal(st.section,1,'the part sat at 100% without counting');
});
test('running past the end outside the corridor still goes slack',()=>{
 const {s,a,b}=sewToLastEdge(),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,side=STITCH_CORRIDOR*1.4;
 const n=sim.stitchStatus(s).needle;drag(s,[n.x,n.y],[a[0]+dx*1.25+nx*side,a[1]+dy*1.25+ny*side]);
 assert.equal(sim.stitchStatus(s).section,0);
});
test('a spool tap after the overrun close never takes the finished part back',()=>{
 const {s,a,b}=sewToLastEdge(),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,side=.13;
 const at=f=>[a[0]+dx*f+nx*side,a[1]+dy*f+ny*side],n=sim.stitchStatus(s).needle;
 drag(s,[n.x,n.y],at(.5));drag(s,at(.5),at(1.25));for(let i=0;i<30;i++)sim.step(s,.05);sim.releaseStitch(s);
 sim.unpickStitch(s);sim.unpickStitch(s);assert.equal(sim.stitchStatus(s).section,1,'part 1 stays sewn');
});
