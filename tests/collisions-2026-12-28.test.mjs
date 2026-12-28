// The collision gate (studio/collisions-2026-12-28.md). Measured in node on the start state, by day, with real world
// triangles from the camera's view: no seen depth fight between two paints, and no seen crossing of parts of different
// things, except the joints listed in tests/helpers/collision/joints.mjs. Planted faults prove the checker catches them.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import './helpers/collision/stamp.mjs';
import {measureParts,pairRecord} from './helpers/collision/parts.mjs';
import {classify} from './helpers/collision/classify.mjs';
import {JOINTS} from './helpers/collision/joints.mjs';
import {KNOWN_OPEN} from './helpers/collision/known-open.mjs';
import {meshTris,boxOf} from './helpers/collision/measure.mjs';

function item(made,x,y,z,size,color){
 const mesh=new T.Mesh(new T.BoxGeometry(...size),new T.MeshStandardMaterial({color}));
 mesh.position.set(x,y,z);mesh.updateMatrixWorld(true);const tri=meshTris(mesh)[0];
 return {mesh,name:'box',tri,box:boxOf(tri),made,via:'',col:new T.Color(color).getHexString()};
}
const EYE=[0,0,20],DIR=[0,0,-1];
const summary=list=>list.slice(0,40).map(r=>r.f!==undefined?`${r.a} | ${r.b} | paint ${r.ac} / ${r.bc} | at ${r.at} | depth ${r.over}`:
 `${r.a} | ${r.b} | cross ${r.over} on ${r.axis} | at ${r.at}`);

test('the gate catches a planted fault of each kind, and passes a listed joint', ()=>{
 const A=item('a.js:1',0,0,0,[1,1,1],0xffffff),B=item('b.js:1',.4,0,0,[1,1,1],0xffffff);
 const cross=pairRecord(A,B,{items:[A,B],eye:EYE,dir:DIR});
 assert.ok(cross&&cross.n>0,'two boxes that pass through each other are measured as a crossing');
 assert.equal(classify([cross],[],[]).faults.length,1,'a crossing of two things is a fault');
 assert.equal(classify([cross],[],[{a:'a.js:1',b:'b.js:1',why:'planted joint'}]).faults.length,0,'a listed joint is not a fault');
 const C=item('c.js:1',5,0,0,[1,1,.01],0xffffff),D=item('d.js:1',5,0,0,[1,1,.01],0xff0000);
 const fight=pairRecord(C,D,{items:[C,D],eye:EYE,dir:DIR});
 assert.ok(fight&&fight.f>0,'two paints on one plane are measured as a depth fight');
 assert.equal(classify([],[fight],[]).depthFights.length,1,'a depth fight between two paints is a fault');
});

let report=null;
test('the start state, by day: measured once for the two checks below', t=>{report=measureParts(t);assert.ok(report.items.length>1000)});

test('no seen depth fight between different paints', ()=>{
 const {depthFights}=classify(report.rows,report.fights,JOINTS);
 assert.deepEqual(summary(depthFights),[],`${depthFights.length} seen depth fights between different paints`);
});

// the open list: a pair named there is a known fault, fixed in a later commit; the list may only shrink
const pairKey=(a,b)=>[a,b].map(m=>String(m).split(':').slice(0,2).join(':')).sort().join(' | ');
const open=new Set(KNOWN_OPEN.map(k=>pairKey(k.a,k.b)));
test('no seen crossing of parts of different things, except the listed joints and the open list', ()=>{
 const {faults}=classify(report.rows,report.fights,JOINTS);
 const news=faults.filter(r=>!open.has(pairKey(r.a,r.b)));
 assert.deepEqual(summary(news),[],`${news.length} seen crossings of different things that are not joints or on the open list, deepest first`);
});
test('the open list only shrinks: every entry still crosses, so a fixed pair is taken off it', ()=>{
 const seen=new Set(classify(report.rows,report.fights,[]).faults.map(r=>pairKey(r.a,r.b)));
 const stale=[...open].filter(k=>!seen.has(k));
 assert.deepEqual(stale,[],`${stale.length} entries on the open list no longer cross: remove them from known-open.mjs`);
});
