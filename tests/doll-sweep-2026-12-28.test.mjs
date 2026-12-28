// Collision engineering (owner, 2026-12-28: the ten techniques): every doll is swept through a whole drift in every room,
// with one, two and three dolls there, and while each piece of furniture is looked at. No doll's body may stand inside a
// piece of furniture, nor inside another doll.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import {createState,moveDoll} from '../src/simulation.js';
import {ROOMS} from '../src/content.js';
import './helpers/dolls.mjs';
import {createDolls} from '../src/render/dolls.js';
import {createKeepsakeDetails} from '../src/render/keepsake-details.js';
import {createHouse} from '../src/render/house.js';

const DT=1/60,FRAMES=60*60,LOOK_FRAMES=60*8,EVERY=6;
const ids=['lina','noor','sami'];
// How far a doll reaches from her middle, by height above her soles (measured from the dolls themselves): her shoes, the
// hem of a skirt, her body. Cloth gives a little, so two hundredths are taken off the hem.
const REACHES=y=>y<.18?.14:y<.60?.23:.20;
const LOW=.10,HIGH=1.1,LINE=.88;
const SOLID=new Map();
// The still house is joined into a few large meshes, so a mesh's own box says nothing: every triangle that reaches the
// strip the dolls use is looked at by itself, in the house's own frame. What lies flat on the floor is walked on.
function solids(house,room){
 const r=ROOMS.find(q=>q.id===room),floor=r.y+.12,band=new T.Box3(new T.Vector3(r.x-2.2,floor+LOW,LINE-.25),
  new T.Vector3(r.x+2.2,floor+HIGH,LINE+.55)),out=[],q=[0,1,2].map(()=>new T.Vector3()),into=new T.Matrix4(),m=new T.Matrix4();
 house.root.updateMatrixWorld(true);into.copy(house.root.matrixWorld).invert();
 house.root.traverseVisible(o=>{if(!o.isMesh||!o.material.visible||o.isInstancedMesh)return;m.multiplyMatrices(into,o.matrixWorld);
  const p=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:p.count;
  for(let k=0;k<n;k+=3){q.forEach((v,e)=>v.fromBufferAttribute(p,ix?ix.getX(k+e):k+e).applyMatrix4(m));
   const t=new T.Triangle(...q.map(v=>v.clone()));if(!band.intersectsTriangle(t))continue;
   out.push({t,y:Math.max(LOW,Math.min(HIGH,t.getMidpoint(new T.Vector3()).y-floor)),name:o.name||o.parent?.name||'house'})}});
 return out}
const near=new T.Vector3(),axis=new T.Vector3();
const inside=(v,{t,y})=>{axis.copy(v.root.position);axis.y+=y;t.closestPointToPoint(axis,near);
 return Math.hypot(near.x-axis.x,near.z-axis.z)<REACHES(y)&&Math.abs(near.y-axis.y)<.05};
function sweep({room,count,look=null}){
 textureCanvas({after(){}});
 const house=createHouse(new T.Group()),state=createState();
 createKeepsakeDetails(house.root);if(!SOLID.has(room))SOLID.set(room,solids(house,room)); // before the dolls stand in it
 const view=createDolls(house.root),things=SOLID.get(room);state.elapsed=100;state.clock=20;
 const mine=ids.slice(0,count);for(const id of mine)moveDoll(state,id,room);
 const dolls=view.dolls.filter(v=>mine.includes(v.id));let furnitureHits=0,pairHits=0,first=null;
 if(look)view.setLookedAt(look);
 for(let f=0;f<(look?LOOK_FRAMES:FRAMES);f++){
  state.elapsed+=DT;view.update(state,DT,null,0,.2);if(f%EVERY)continue;
  for(const v of dolls){const hit=things.find(s=>inside(v,s));if(!hit)continue;furnitureHits++;
   first??={id:v.id,f,name:hit.name,at:v.root.position.toArray().map(n=>+n.toFixed(2))}}
  for(const a of dolls)for(const b of dolls)if(a.id<b.id&&
    Math.hypot(a.root.position.x-b.root.position.x,a.root.position.z-b.root.position.z)<2*REACHES(.4))pairHits++;
 }
 return {furnitureHits,pairHits,first};
}
test('no doll stands inside a piece of furniture on a whole drift, in any room, with one to three dolls',()=>{
 const problems=[];
 for(const room of ROOMS.map(r=>r.id))for(const count of [1,2,3]){
  const {furnitureHits,first}=sweep({room,count});if(furnitureHits)problems.push(`${room} x${count}: ${furnitureHits} frames, first ${JSON.stringify(first)}`)}
 assert.deepEqual(problems,[],'overlaps with furniture');
});
test('no two dolls stand in one place on a whole drift, in any room, with one to three dolls',()=>{
 const problems=[];
 for(const room of ROOMS.map(r=>r.id))for(const count of [2,3]){const {pairHits}=sweep({room,count});
  if(pairHits)problems.push(`${room} x${count}: ${pairHits} frames`)}
 assert.deepEqual(problems,[],'doll on doll');
});
test('a doll who makes way for a looked-at thing enters no other thing',()=>{
 const problems=[];
 for(const room of ROOMS.map(r=>r.id))for(const x of [-1.8,-1.2,-.6,0,.6,1.2,1.8]){
  const {furnitureHits,first}=sweep({room,count:1,look:{room,x,half:.3}});
  if(furnitureHits)problems.push(`${room} at ${x}: ${JSON.stringify(first)}`)}
 assert.deepEqual(problems,[],'steps aside into furniture');
});
