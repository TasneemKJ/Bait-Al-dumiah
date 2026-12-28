// The collision gate (studio/collisions-2026-12-28.md). Measured in node on the start state, by day, with real world
// triangles from the camera's view: no seen depth fight between two paints; no more seen crossings, and no more parts that
// touch nothing, than were looked at one by one on 28 December (parts of one thing, legs on a rug, leaves in their soil).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import './helpers/collision/stamp.mjs';
import {measureParts,pairRecord} from './helpers/collision/parts.mjs';
import {classify,byFiles,alone} from './helpers/collision/classify.mjs';
import {CROSSINGS,ALONE} from './helpers/collision/looked-at.mjs';
import {meshTris,boxOf} from './helpers/collision/measure.mjs';
import {INTERACTIVE_PROPS,CATALOG,ROOMS} from '../src/content.js';
import {makeFurniture} from '../src/render/house.js';
import {standsAt} from '../src/render/placement-preview.js';
import {rugHeight} from '../src/render/displacement.js';

function item(made,x,y,z,size,color){
 const mesh=new T.Mesh(new T.BoxGeometry(...size),new T.MeshStandardMaterial({color}));
 mesh.position.set(x,y,z);mesh.updateMatrixWorld(true);const tri=meshTris(mesh)[0];
 return {mesh,name:'box',tri,box:boxOf(tri),made,via:'',col:new T.Color(color).getHexString()};
}
const EYE=[0,0,20],DIR=[0,0,-1];
const say=list=>list.slice(0,40).map(r=>`${r.a} | ${r.b} | ${r.over} on ${r.axis} | at ${r.at}`);
const over=(now,seen)=>Object.entries(now).filter(([k,n])=>n>(seen[k]??0)).map(([k,n])=>`${k}: ${n}, looked at ${seen[k]??0}`);

test('the gate catches a planted fault of each kind', ()=>{
 const A=item('a.js:1',0,0,0,[1,1,1],0xffffff),B=item('b.js:1',.4,0,0,[1,1,1],0xffffff);
 const cross=pairRecord(A,B,{items:[A,B],eye:EYE,dir:DIR});
 const planted=byFiles(classify([cross],[]).crossings);
 assert.deepEqual(planted,{'a.js | b.js':1});assert.equal(over(planted,{}).length,1);
 const C=item('c.js:1',5,0,0,[1,1,.01],0xffffff),D=item('d.js:1',5,0,0,[1,1,.01],0xff0000);
 assert.equal(classify([],[pairRecord(C,D,{items:[C,D],eye:EYE,dir:DIR})]).depthFights.length,1);
 assert.deepEqual(alone([A,B,C]),{'c.js':1},'a part that touches nothing is counted');
});

let report=null;
test('the start state, by day: measured once for the checks below', t=>{report=measureParts(t);assert.ok(report.items.length>1000)});

test('no seen depth fight between different paints', ()=>assert.deepEqual(say(classify(report.rows,report.fights).depthFights),[]));

test('no seen crossing beyond those that were looked at', ()=>{
 const {crossings}=classify(report.rows,report.fights),more=over(byFiles(crossings),CROSSINGS);
 assert.deepEqual(more,[],say(crossings.filter(r=>more.some(m=>[r.a,r.b].every(x=>m.includes(x.split(':')[0]))))).join('\n'));
});
test('nothing new hangs in the air', ()=>assert.deepEqual(over(alone(report.items),ALONE),[]));

// The places found by eye on 28 December, each by its real shape. House units; the house stands .26 above the ground.
const near=(file,[x,y,z],r=.03)=>report.items.filter(i=>i.made.startsWith(file)&&[x,y,z].every((v,k)=>Math.abs((i.box.a[k]+i.box.b[k])/2-v)<r));
const one=(file,at,r)=>{const f=near(file,at,r);assert.ok(f.length,`${file} has a part at ${at}`);return f[0].box};
test('the jasmine stands clear of the chimney, and is touched where it stands', ()=>{
 const x=2.4+INTERACTIVE_PROPS.find(p=>p.id==='jasmine-window').position[0],sill=one('story-props',[x,1.315,-1.43]);
 const mantel=one('ornaments',[1.08,1.48,-1.30]);assert.ok(sill.a[0]>mantel.b[0],`${sill.a[0]} against ${mantel.b[0]}`)});
test('the candle stands outside the lampshade', ()=>{
 const shade=report.items.find(i=>i.name==='pleated-lampshade'&&i.box.a[0]>0&&i.box.a[1]<2&&i.box.a[0]<1)?.box;assert.ok(shade);
 const candle=one('ornaments',[1.54,1.66,-1.29]);assert.ok(candle.a[0]>shade.b[0]||candle.b[2]<shade.a[2])});
test('no bulb of the string hangs above the roof', ()=>{
 const bulbs=report.items.filter(i=>i.made.startsWith('ornaments')&&Math.abs(i.box.b[0]-i.box.a[0]-.07)<.004&&Math.abs((i.box.a[2]+i.box.b[2])/2-1.84)<.01&&i.box.a[1]>6.5);
 assert.ok(bulbs.length>10,'the string is still there: '+bulbs.length);
 for(const {box:b} of bulbs)assert.ok(b.b[1]<8.56-Math.abs((b.a[0]+b.b[0])/2)*.373,`a bulb at ${b.a}`)});
test('the kettle stands on a burner, the jars on the table', ()=>{
 const kettle=one('house',[-1.38,1.495,-.91]);assert.ok(Math.abs(kettle.a[1]-1.315)<.012,'kettle foot '+kettle.a[1]);
 const jar=one('house',[-3.12,4.39,-.93]);assert.ok(Math.abs(jar.a[1]-4.29)<.012,'jar foot '+jar.a[1])});
test('a keepsake stands on its floor, and no rug corner comes up through its foot', ()=>{
 for(const c of CATALOG.filter(c=>c.id!=='rug')){const g=makeFurniture(c.id);g.traverse(o=>{if(o.isMesh)o.geometry.computeBoundingBox()});
  const foot=new T.Box3().setFromObject(g).min.y;assert.ok(Math.abs(foot)<.012,`${c.id} foot at ${foot}`)}
 for(const room of ROOMS){const floor=room.id==='kitchen'?.101:.111;assert.ok(standsAt(room)-floor<.021,room.id)}
 for(let u=0;u<=.1;u+=.01)for(let v=0;v<=.12;v+=.01)assert.ok(.111+rugHeight(u,v,3.6,2.6)<.13+.04,`the rug's front corner at ${u},${v}`)});
