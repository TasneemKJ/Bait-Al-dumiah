import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {stitchSections} from '../src/sim-stitch.js';
import {createStitchGesture} from '../src/stitch-input.js';
import {translate} from '../src/i18n.js';
// Redesign 2026-12-09 (round table: sewing is the quit point in 3 of 3 title critics after six patches). Every critic
// dragged on the cloth along the seam; that drag only said «press the needle first». Now a drag on the cloth is a stroke:
// the stitch follows the drag's direction (not the finger's place, which hides the line), up to the next bead, and is
// graded by how straight it runs. A stroke the wrong way sews nothing and says why. The needle pass stays as it was.
const active=s=>s.activities.active;
const begin=()=>{const s=sim.createState();sim.beginActivity(s,'stitch');return s};
const edgeDir=(s)=>{const a=active(s),sec=stitchSections(a)[a.section];const [p,q]=[sec[0],sec[1]];const L=Math.hypot(q[0]-p[0],q[1]-p[1]);return {x:(q[0]-p[0])/L,y:(q[1]-p[1])/L,L}};

test('a drag along the seam sews up to the next bead, and the needle follows',()=>{
 const s=begin();const d=edgeDir(s);
 const r=sim.strokeStitch(s,{dx:d.x*2,dy:d.y*2});
 assert.equal(r.ok,true);assert.equal(r.stitched,true);
 const a=active(s);assert.ok(a.distance>=d.L-1e-6||a.section===1,'the first edge is sewn to its bead');
 for(let k=0;k<60;k++)sim.step(s,.05);
 assert.ok(Math.hypot(a.needle.x-a.target.x,a.needle.y-a.target.y)<1e-6,'the needle glides to the new front');
});
test('a one-move needle drag along the seam sews on release (the critics\' drags, round 2026-12-09 03-10)',()=>{
 const s=begin();const d=edgeDir(s),a=active(s),n={...a.needle};
 sim.controlStitch(s,{x:n.x+d.x*.8,y:n.y+d.y*.8,pressed:true});
 const r=sim.releaseStitch(s,{stroke:{dx:d.x*.8,dy:d.y*.8}});
 assert.equal(r.stroked,true);assert.ok(a.distance>=Math.min(.8,d.L)-1e-9||a.section===1);
});
test('a stroke that stops a little short of the bead lands on it',()=>{
 const s=begin();const d=edgeDir(s);sim.strokeStitch(s,{dx:d.x*(d.L-.05),dy:d.y*(d.L-.05)});
 const a=active(s);assert.ok(a.distance>=d.L-1e-9||a.section===1,'no stall just before the bead');
});
test('a stroke on a slack thread rethreads first, then sews',()=>{
 const s=begin();const d=edgeDir(s),a=active(s);a.loose=true;
 const r=sim.strokeStitch(s,{dx:d.x*.2,dy:d.y*.2});assert.equal(r.stitched,true);assert.equal(a.loose,false);
});
test('a short drag sews only its own length',()=>{
 const s=begin();const d=edgeDir(s);
 sim.strokeStitch(s,{dx:d.x*.1,dy:d.y*.1});
 assert.ok(Math.abs(active(s).distance-.1)<1e-6);
});
test('a drag the wrong way sews nothing and says why, in both languages',()=>{
 const s=begin();const d=edgeDir(s);
 const r=sim.strokeStitch(s,{dx:-d.x*.5,dy:-d.y*.5});
 assert.equal(r.ok,true);assert.equal(r.missed,'stitchStrokeWay');assert.equal(active(s).distance,0);
 for(const lang of ['en','ar'])assert.ok(translate(lang,'stitchStrokeWay')&&translate(lang,'stitchStrokeWay')!=='stitchStrokeWay');
});
test('a slanted stroke still sews but grades lower than a straight one',()=>{
 const straight=begin(),slant=begin();const d=edgeDir(straight);
 const rot=(x,y,t)=>({dx:x*Math.cos(t)-y*Math.sin(t),dy:x*Math.sin(t)+y*Math.cos(t)});
 // sew the whole pattern with strokes; the slanted hand leans 25 degrees off every edge
 for(const [s,lean] of [[straight,0],[slant,.44]]){
  for(let k=0;k<80&&active(s).section<stitchSections(active(s)).length;k++){
   const a=active(s),sec=stitchSections(a)[a.section];let off=0,e=0;
   for(;e<sec.length-1;e++){const L=Math.hypot(sec[e+1][0]-sec[e][0],sec[e+1][1]-sec[e][1]);if(a.distance<off+L-1e-9)break;off+=L}
   const p=sec[e],q=sec[e+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]);
   sim.strokeStitch(s,rot((q[0]-p[0])/L*3,(q[1]-p[1])/L*3,lean));
  }
 }
 const a=sim.finishStitch(straight),b=sim.finishStitch(slant);
 assert.equal(a.ok,true,'strokes alone finish the seam');assert.equal(b.ok,true);
 assert.ok(a.score>b.score+10,`straight ${a.score} beats slanted ${b.score}`);
});
test('the input turns a cloth drag into a stroke with its vector',()=>{
 const g=createStitchGesture(),st={phase:'sew',needle:{x:0,y:0}};
 const e=(x,y)=>({pointerId:1,clientX:x,clientY:y,isPrimary:true,button:0});
 assert.ok(g.down(e(100,100),'cloth',st,{x:.1,y:.1}));g.move(e(160,100),{x:.4,y:.1});
 const r=g.up(e(160,100),'cloth',{x:.4,y:.1});
 assert.equal(r.type,'stroke');assert.ok(Math.abs(r.dx-.3)<1e-9&&Math.abs(r.dy)<1e-9);
});
test('a pass that sews a sliver and lifts still sews as far as its drag ran (the look, 2026-12-09: 9%)',()=>{
 const s=begin();const d=edgeDir(s),a=active(s),n={...a.needle};
 sim.controlStitch(s,{x:n.x+d.x*.6,y:n.y+d.y*.6,pressed:true});sim.step(s,.05);
 const sliver=a.distance;assert.ok(sliver>0&&sliver<.1,'the needle sewed only a sliver');
 const r=sim.releaseStitch(s,{stroke:{dx:d.x*.6,dy:d.y*.6}});
 assert.equal(r.stroked,true);assert.ok(a.distance>=Math.min(.6,d.L)-1e-9||a.section===1);
});
test('the critic\'s drag on the mend seam (48 degrees down, 76 off the first edge) sews along the seam ahead',()=>{
 // The look, 2026-12-09: on the bear seam the first edge rises to a corner, the line the player sees runs down to
 // the right, and the critic's grip drag (140,368 to 255,432 on a 393x852 phone) is about 48 degrees down on the hoop.
 const s=begin();const a=active(s);a.patternId='bear-seam';a.needle={x:-.58,y:-.05};a.target={...a.needle};
 const t=48*Math.PI/180,r=sim.strokeStitch(s,{dx:Math.cos(t),dy:Math.sin(t)});
 assert.equal(r.stitched,true,'the drag follows the seam ahead, not only the first edge');
 assert.equal(a.section,1,'sewn on to the first bead');assert.equal(a.distance,0,'and not past it: one stroke per part');
});
// Critic 1 on f36fea8 (studio/play/2026-12-09-critic-stroke.md, frames 008-010): its first three needle drags ran
// 60-70 degrees off the seam and were told only «the needle left the line», so the first miss taught nothing about
// the direction. A pass that misses because it ran the wrong way now says which way the seam runs.
test('a needle pass the wrong way says which way the seam runs',()=>{
 const s=begin();const d=edgeDir(s),a=active(s),n={...a.needle};const w={x:-d.y,y:d.x}; // straight across the seam
 sim.controlStitch(s,{x:n.x+w.x*.4,y:n.y+w.y*.4,pressed:true});
 const r=sim.releaseStitch(s,{stroke:{dx:w.x*.4,dy:w.y*.4}});
 assert.equal(r.stroked,undefined);assert.equal(r.way,true);assert.equal(a.loose,false,'the thread is taut again');
});
// Critic 1 on f36fea8: "tap the cloth beside the hoop" ignored taps on the hoop; only the small outlined patch took
// it. A tap on the hoop is picked as cloth on press (pickStitchTarget), but release compared it with the raw 3D hit
// (null on the hoop), so the tap was dropped. Release now names its target the same way press does.
test('a tap on the hoop is the same target on release as on press',async()=>{
 const {readFileSync}=await import('node:fs');
 const src=readFileSync(new URL('../src/stitch-input-bindings.js',import.meta.url),'utf8');
 assert.match(src,/gesture\.up\(e,pickStitchTarget\(hit\(e\)/);
 const g=createStitchGesture(),st={phase:'sew',needle:{x:-.6,y:.1}},e={pointerId:1,clientX:100,clientY:100,button:0,isPrimary:true};
 g.down(e,'cloth',st,{x:.2,y:.2});assert.deepEqual(g.up(e,'cloth',{x:.2,y:.2}),{type:'tap',target:'cloth'});
});
