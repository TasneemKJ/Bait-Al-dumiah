import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {createStitchGesture,pickStitchTarget} from '../src/stitch-input.js';
import {translate} from '../src/i18n.js';
// 2026-12-09, three blind title critics all quit at the first seam (studio/play/2026-12-09-critic*-title.md):
// a spool tap on a taut seam unpicked a 70% section with no word, the slack rule (lift, then tap the spool) was
// hidden, and passes that sewed nothing, or drags on the cloth away from the needle, said nothing.
const active=s=>s.activities.active;
const go=(s,x,y)=>{sim.controlStitch(s,{x,y,pressed:true});for(let k=0;k<80&&Math.hypot(active(s).needle.x-x,active(s).needle.y-y)>1e-6;k++)sim.step(s,.05)};
const begin=()=>{const s=sim.createState();sim.beginActivity(s,'stitch');return s};

test('a spool tap on a taut seam never unpicks sewn work, and says why',()=>{
 const s=begin();go(s,-.45,-.2);const kept=active(s).distance;sim.releaseStitch(s);
 const r=sim.unpickStitch(s);
 assert.equal(r.ok,false);assert.equal(r.reason,'stitchTaut');assert.equal(active(s).distance,kept);
});
test('lifting a slack needle pulls the thread taut at the last good stitch, and says so',()=>{
 const s=begin();go(s,-.45,-.2);const kept=active(s).distance;go(s,0,.59);assert.equal(active(s).loose,true);
 const r=sim.releaseStitch(s);
 assert.equal(r.rethreaded,true);const a=active(s);assert.equal(a.loose,false);
 assert.ok(Math.abs(a.distance-kept)<1e-9);assert.ok(Math.hypot(a.needle.x+.45,a.needle.y+.2)<.02);
 go(s,-.3,-.4);go(s,0,-.6);assert.equal(a.section,1,'sewing goes on with no spool tap');
});
test('a pass that sews nothing is named on release; a pass that sews is not',()=>{
 const s=begin();go(s,-.75,.3);assert.equal(sim.releaseStitch(s).missed,true);
 const t=begin();go(t,-.45,-.2);assert.ok(!sim.releaseStitch(t).missed);
 const u=begin();assert.ok(!sim.releaseStitch(u).missed,'a release with no press is not a pass');
});
test('a drag on the cloth while sewing is reported, not dropped',()=>{
 const g=createStitchGesture(),p=(x,y)=>({pointerId:1,clientX:x,clientY:y,isPrimary:true,button:0});
 g.down(p(10,10),'cloth',{phase:'sew',needle:{x:0,y:0}},null);
 assert.ok(['drag','stroke'].includes(g.up(p(60,40),'cloth')?.type),'a cloth drag is a stroke now (redesign 2026-12-09)');
 // The working cloth has no mesh target while sewing; a press on the hoop away from the needle is the cloth.
 const sewing={phase:'sew',needle:{x:-.6,y:0}};
 assert.equal(pickStitchTarget(null,sewing,{x:.4,y:.3}),'cloth');assert.equal(pickStitchTarget(null,sewing,{x:-.58,y:.02}),'needle');
 assert.equal(pickStitchTarget(null,sewing,{x:3,y:0}),null);
});
test('every new reason has plain English and fusha copy',()=>{
 for(const key of ['stitchTaut','stitchRethreaded','stitchMissed','stitchGrabNeedle'])for(const locale of ['en','ar']){
  const text=translate(locale,key);assert.ok(text&&text!==key,`${locale} ${key}`);assert.doesNotMatch(text,/[!—]|لمس|المس/);
 }
});
