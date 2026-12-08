import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import * as sim from '../src/simulation.js';
import {createSewingPlay} from '../src/render/sewing-play.js';
import {textureCanvas} from './helpers/render-node.mjs';
// 2026-12-08, blind runs 2-6: the thread "went slack" with no warning; a drag drifted off the seam and the work stopped.
// The thread from the last stitch to the needle now shows the strain before it breaks: taut, pale and thin near the edge.
const status=s=>sim.stitchStatus(s);
function onSeam(s){const a=s.activities.active;const p=status(s).sections[0];return {a,p0:p[0],p1:p[1]}}
test('strain is 0 on the seam and rises toward 1 at the edge of the corridor',()=>{
 const s=sim.createState();sim.beginActivity(s,'stitch');const {a,p0,p1}=onSeam(s);
 a.pressed=true;a.needle={x:p0[0]+(p1[0]-p0[0])*.3,y:p0[1]+(p1[1]-p0[1])*.3};
 assert.ok(status(s).strain<.05,`on the seam ${status(s).strain}`);
 const dx=p1[0]-p0[0],dy=p1[1]-p0[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
 a.needle={x:a.needle.x+nx*.13,y:a.needle.y+ny*.13};
 const st=status(s).strain;assert.ok(st>.7&&st<=1,`near the edge ${st}`);
 a.pressed=false;assert.equal(status(s).strain,0,'a lifted needle pulls nothing');
 a.pressed=true;a.loose=true;assert.equal(status(s).strain,0,'a slack thread pulls nothing');
});
test('the drawn thread to the needle brightens and thins as the strain rises',t=>{
 textureCanvas(t);const s=sim.createState();sim.beginActivity(s,'stitch');const table=createSewingPlay(new T.Group());
 const {a,p0,p1}=onSeam(s);a.pressed=true;a.needle={x:p0[0]+(p1[0]-p0[0])*.3,y:p0[1]+(p1[1]-p0[1])*.3};
 table.update(s);const taut=table.root.getObjectByName('stitch-pulled-thread');assert.ok(taut,'pulled thread exists');
 assert.equal(taut.visible,true);const calm={l:taut.material.color.getHSL({}).l,w:taut.scale.x};
 const dx=p1[0]-p0[0],dy=p1[1]-p0[1],L=Math.hypot(dx,dy);a.needle={x:a.needle.x-dy/L*.14,y:a.needle.y+dx/L*.14};
 table.update(s);const tight={l:taut.material.color.getHSL({}).l,w:taut.scale.x};
 assert.ok(tight.l>calm.l+.15,`brightens: ${calm.l} -> ${tight.l}`);assert.ok(tight.w<calm.w*.75,`thins: ${calm.w} -> ${tight.w}`);
 a.pressed=false;table.update(s);assert.equal(taut.visible,false,'hidden when the needle is lifted');
});
