// Instanced foliage (owner, 2026-12-27: "instancing and instance foliage"): the vine on the outer posts, the garden's
// shrubs, pots, roses and grass tufts are drawn as instances, one draw per kind and place. Each instance has its own
// place, turn, size and a slight green of the palette. Nothing is covered: no lantern, door, doll or label moves.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
const {createHouse}=await import('../src/render/house.js');
const {createCraftDetails,createGarden}=await import('../src/render/ornaments.js');
const {handmade}=await import('../src/render/surface-noise.js');

function build(t){textureCanvas(t);const scene=new T.Group(),house=createHouse(scene);
 createCraftDetails(house.root);createGarden(house.root);handmade(house.root);return house.root}
const instanced=root=>{const out=[];root.traverse(o=>{if(o.isInstancedMesh&&o.userData.foliage)out.push(o)});return out};
const count=list=>list.reduce((s,o)=>s+o.count,0);
const place=(o,i)=>{const e=o.instanceMatrix.array,k=i*16;return [e[k+12],e[k+13],e[k+14]]};

test('the vine and the garden plants are instances: one draw per kind and place, not one mesh per leaf',t=>{
 const root=build(t),set=instanced(root);
 assert.ok(set.length===8,`${set.length} instanced meshes`);
 const kinds=new Set(set.map(o=>o.userData.foliage+':'+o.userData.place));assert.equal(kinds.size,set.length,'one mesh per kind and place');
 for(const want of ['leaf:vine','stem:vine','leaf:garden','petal:garden'])assert.ok(kinds.has(want),want);
});
test('fuller: more leaves than before, the vine more than two to a joint and real leaves on the shrubs',t=>{
 const set=instanced(build(t));
 const vine=set.filter(o=>o.userData.foliage==='leaf'&&o.userData.place==='vine'),garden=set.filter(o=>o.userData.foliage==='leaf'&&o.userData.place==='garden');
 assert.ok(count(vine)>=150,`vine leaves ${count(vine)} (was 68)`);
 assert.ok(count(garden)>=300,`garden leaves ${count(garden)}`);
});
test('every instance has its own place and a slight green of the palette, reproducibly',t=>{
 const set=instanced(build(t));
 for(const o of set.filter(o=>o.userData.foliage==='leaf')){
  const seen=new Set();for(let i=0;i<o.count;i++)seen.add(place(o,i).map(v=>v.toFixed(3)).join());
  assert.ok(seen.size>=o.count*.97,`${o.name} places ${seen.size} of ${o.count}`);
  assert.ok(o.instanceColor,o.name+' has colours');
  const colours=new Set();for(let i=0;i<o.count;i++){colours.add(o.instanceColor.array.slice(i*3,i*3+3).map(v=>v.toFixed(3)).join())}
  assert.ok(colours.size>=4,`${o.name} colours ${colours.size}`);
 }
 const again=instanced(build(t));
 assert.deepEqual(set.map(o=>Array.from(o.instanceMatrix.array.slice(0,400))),again.map(o=>Array.from(o.instanceMatrix.array.slice(0,400))),'seeded');
});
test('nothing is covered: the vine stays on its posts, the garden stays off the house, lanterns and the door stay clear',t=>{
 const set=instanced(build(t));
 for(const o of set){
  for(let i=0;i<o.count;i++){const [x,y,z]=place(o,i);
   if(o.userData.place==='vine')assert.ok(Math.abs(Math.abs(x)-4.95)<.45&&z>1.2&&z<2.2&&y>-.1&&y<6.2,`vine ${x} ${y} ${z}`);
   else{assert.ok(Math.abs(x)>4.85||z>1.95&&y<.05, // beside the house, or low between the front stones
     `garden ${o.userData.foliage} at ${x}, ${z}`);
    // the lantern's post with its pane and frame reach about .17. The garden's roses stand where they stood before this
    // change (their petals may come near a post); every new leaf, stem and blade keeps clear of it.
    if(o.userData.foliage!=='petal'&&o.userData.foliage!=='centre')for(const lx of [-5.62,5.62])
     assert.ok(Math.hypot(x-lx,z-1.22)>.22,`lantern covered at ${x}, ${z}`)}
  }
 }
});
test('the instances are lit and shaded like the surfaces round them: dressed, with the instance matrix in the shader',t=>{
 const set=instanced(build(t));
 for(const o of set.filter(o=>o.userData.foliage!=='leaf')){const m=o.material; // a leaf has its own mask and sheen
  const s={uniforms:{},vertexShader:T.ShaderLib.physical.vertexShader,fragmentShader:T.ShaderLib.physical.fragmentShader};
  m.onBeforeCompile(s,{});
  assert.ok(s.vertexShader.includes('instanceMatrix')&&s.vertexShader.includes('nzModel'),o.name+' shader ignores its instance');
  assert.ok(s.fragmentShader.includes('nzClosed'),o.name+' is not dressed with the shade of its surroundings');
 }
});
test('the bounding sphere holds the whole set (culling), and the new triangles stay small',t=>{
 const set=instanced(build(t));let tri=0;
 for(const o of set){assert.ok(o.boundingSphere&&o.boundingSphere.radius>0,o.name+' has no bounding sphere');
  const g=o.geometry,n=g.index?g.index.count:g.attributes.position.count;tri+=n/3*o.count}
 assert.ok(tri<120000,`${tri} instanced triangles`);
});
