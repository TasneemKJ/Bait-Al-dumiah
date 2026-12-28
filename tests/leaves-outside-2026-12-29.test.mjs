// Nothing that grows outside comes through the walls (seen when the blur of an opened room was taken away, 29 December:
// a leaf tip of the big pot on the kitchen's left wall). Every corner is held against the side walls' inner faces.
import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
const {createHouse,OUTSIDE_POTS}=await import('../src/render/house.js'),{plant}=await import('../src/render/primitives.js'),{createCraftDetails,createGarden}=await import('../src/render/ornaments.js');
const FACE=4.76,BACK=-1.66,FRONT=1.45; // the inner faces of the side walls and the back wall, and the back of the posts

test('no leaf, stem or rose of the vine and the garden stands inside a room',t=>{
 textureCanvas(t);const house=createHouse(new T.Group());createCraftDetails(house.root);createGarden(house.root);house.root.updateMatrixWorld(true);
 const V=new T.Vector3(),M=new T.Matrix4(),back=house.root.matrixWorld.clone().invert(),inside=[];let seen=0;
 house.root.traverse(o=>{if(!o.isInstancedMesh||!o.userData.foliage)return;const p=o.geometry.attributes.position;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld).premultiply(back);seen++;let deep=0,at;
   for(let k=0;k<p.count;k++){V.fromBufferAttribute(p,k).applyMatrix4(M);const d=FACE-Math.abs(V.x);
    if(d>deep&&V.y>.2&&V.y<6&&V.z>BACK&&V.z<FRONT){deep=d;at=V.toArray().map(v=>+v.toFixed(2))}}
   if(at)inside.push(`${o.name} ${i} at ${at} by ${deep.toFixed(3)}`)}});
 assert.ok(seen>500,`${seen} parts looked at`);assert.deepEqual(inside,[]);
});
test('no leaf of the big pots outside comes through a wall',t=>{
 textureCanvas(t);const V=new T.Vector3(),through=[];
 for(const pot of OUTSIDE_POTS){const g=plant(new T.Group(),...pot);g.updateMatrixWorld(true);let near=9;
  g.traverse(o=>{const p=o.geometry?.attributes.position;for(let k=0;k<(p?.count??0);k++)
   near=Math.min(near,Math.abs(V.fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld).x))});
  if(near<FACE+.02)through.push(`the pot at ${pot[0]} reaches ${near.toFixed(3)}, the wall's face is ${FACE}`)}
 assert.equal(OUTSIDE_POTS.length,3);assert.deepEqual(through,[]);
});
