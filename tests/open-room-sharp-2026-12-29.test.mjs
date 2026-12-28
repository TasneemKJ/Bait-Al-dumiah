// Owner, 29 December 2026 ("do what u recommend", asked: remove the blur when a room is open?). An open room is sharp to its
// back wall: the blur took away about half of what the cloths gained (studio/fabrics-2026-12-28.md). A doll seen close keeps hers.
import test from 'node:test';import assert from 'node:assert/strict';
import {softBehind} from '../src/render/world-frame.js';import {DEPTH} from '../src/render/miniature-lens.js';
import {windowsInWorld} from '../src/render/window-light.js';
const at=(st,busy=false)=>softBehind({focusedRoom:null,focusedDoll:null,...st},busy);
test('an open room is sharp, like the whole house',()=>{for(const id of ['kitchen','parlor','studio','bedroom'])assert.equal(at({focusedRoom:id}),0,id);
 assert.equal(at({}),0)});
test('behind a doll seen close it is still soft, and never while a hand is at work, looks close or places a thing',()=>{
 assert.equal(at({focusedDoll:'lina'}),DEPTH.doll);assert.ok(DEPTH.doll>0);
 assert.equal(at({focusedDoll:'lina'},true),0);
 for(const k of ['lean','placement','homeStage'])assert.equal(at({focusedDoll:'lina',[k]:'x'}),0,k)});
// Found under the blur: dark specks on the side walls of the kitchen and the studio. The window's light ended exactly on the
// inner face of the wall, so rounding gave it to one pixel and not to the next. The edge lies inside the wall now.
test('the window light ends inside the side walls, not on their faces',()=>{
 const face=4.83-.07;for(const w of windowsInWorld())for(const edge of [w.lo[0],w.hi[0]])
  if(Math.abs(Math.abs(edge)-face)<.1)assert.ok(Math.abs(edge)>face+.005&&Math.abs(edge)<face+.1,`${w.room}: ${edge}`)});
