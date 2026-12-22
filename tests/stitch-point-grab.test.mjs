// 2026-12-09, three blind runs (D1, D2, D3): players press the needle's point, not the brass grip above it. D3 dragged
// the grip onto the seam's start and pushed the point 60 px off the seam; a press on the point itself hit nothing.
// A press on the hoop near the point now picks the needle up, and the point then follows the finger.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createStitchGesture,pickStitchTarget,STITCH_INPUT} from '../src/stitch-input.js';

const sew={phase:'sew',needle:{x:-.58,y:-.05}};
const ev=(x,y)=>({pointerId:1,clientX:x,clientY:y,isPrimary:true,button:0});
test('a press on the hoop at the needle point picks the needle up',()=>{
 assert.equal(pickStitchTarget(null,sew,{x:-.55,y:-.02}),'needle');
 assert.equal(pickStitchTarget('needle',sew,{x:.5,y:.5}),'needle','the grip still works');
});
test('a press far from the point, or after the sewing, is not a grab',()=>{
 assert.equal(pickStitchTarget(null,sew,{x:.3,y:.4}),'cloth','not a grab: the cloth, so a drag there is named (2026-12-09)');
 assert.equal(pickStitchTarget(null,{...sew,phase:'finished'},{x:-.58,y:-.05}),'cloth','after the sewing a touch goes back (2026-12-22)');
 assert.equal(pickStitchTarget(null,{...sew,phase:'finished'},{x:4,y:-3}),'cloth','anywhere on the screen');
 assert.equal(pickStitchTarget('needle',{...sew,phase:'finished'},null),'needle','the grip still sews again');
 assert.equal(pickStitchTarget('spool',sew,{x:-.58,y:-.05}),'spool','the spool keeps its tap');
 assert.ok(STITCH_INPUT.pointGrab>0&&STITCH_INPUT.pointGrab<=.15);
});
test('held by the point, the point follows the finger',()=>{
 const g=createStitchGesture(),at={x:-.56,y:-.04};
 assert.equal(g.down(ev(0,0),pickStitchTarget(null,sew,at),sew,at),true);
 const c=g.move(ev(30,0),{x:-.2,y:.1});
 assert.ok(Math.hypot(c.x+.2,c.y-.1)<.03,`point ${c.x},${c.y} under the finger`);
});
