// Instancing (owner, 2026-12-28: "For bait, do instancing professionally"). A shape that stands in many places is
// drawn once with all its places; a keepsake that moves as one is one thing to draw. The picture stays as it was:
// each copy keeps its place, its size, its shadow, its own shade and its own part in the table's mirror.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
const load=(file,name)=>import(`../src/render/${file}.js`).then(m=>m[name]);
const instanceRepeats=await load('batching','instanceRepeats'),handmade=await load('surface-noise','handmade');
const ball=await load('primitives','ball'),mat=await load('primitives','mat'),isSmall=await load('mirror','isSmall');

const shown=root=>{const out=[];root.updateMatrixWorld(true);root.traverseVisible(o=>{
 if(o.isMesh&&o.material.visible&&!o.material.transparent)out.push(o)});return out};
const places=o=>Array.from({length:o.count},(_,i)=>{const m=new T.Matrix4();o.getMatrixAt(i,m);
 return m.premultiply(o.matrixWorld)});
const near=(a,b,why)=>a.elements.forEach((v,i)=>assert.ok(Math.abs(v-b.elements[i])<1e-5,why));
// Seven copies in a moved, turned and shrunk group, some deeper than others.
function sevenBalls(){
 const root=new T.Group(),inner=new T.Group();root.position.set(3,1,-2);root.rotation.y=.4;root.scale.setScalar(.5);
 inner.position.x=.7;root.add(inner);
 for(let i=0;i<7;i++)ball(i%2?inner:root,i,i*.1,0,.02,.02+i*.002,.03,mat(0xc59b60)).rotation.z=i*.2;
 return root;
}

test('copies of one shape in one paint become one draw, each where it stood, with its shadow and draw order',()=>{
 const root=sevenBalls(),before=shown(root).map(o=>o.matrixWorld.clone());
 assert.equal(before.length,7);instanceRepeats(root);
 const [set,...more]=shown(root);assert.equal(more.length,0);assert.ok(set.isInstancedMesh);assert.equal(set.count,7);
 assert.ok(set.castShadow&&set.receiveShadow);
 const now=places(set);for(const m of before)assert.ok(now.some(n=>{try{near(m,n);return true}catch{return false}}),'a copy moved');
 // culled as a whole: every copy lies inside the reach it was given
 const ballAt=set.boundingSphere.clone().applyMatrix4(set.matrixWorld);
 for(const m of before)assert.ok(ballAt.containsPoint(new T.Vector3().setFromMatrixPosition(m)));
});
test('what is hidden, moves by itself, is see-through, mirrored, in another paint or alone is left as it is',()=>{
 const root=new T.Group(),gold=mat(0xc59b60),add=(o,f)=>{f?.(o);return o};
 const copy=f=>add(ball(root,0,0,0,.02,.02,.02,gold),f);
 const hidden=[0,1].map(()=>copy(o=>{o.visible=false})),still=[0,1].map(()=>copy(o=>{o.userData.noBatch=true}));
 const glass=new T.MeshStandardMaterial({transparent:true}),clear=[0,1].map(()=>copy(o=>{o.material=glass}));
 const turned=[0,1].map(()=>copy(o=>{o.scale.x*=-1})),alone=copy(o=>{o.material=mat(0x123456)});
 instanceRepeats(root);
 for(const o of [...hidden,...still,...clear,...turned,alone])assert.equal(o.parent,root);
 assert.ok(!root.children.some(o=>o.isInstancedMesh));
});
test('each copy keeps a shade of its own, and the shared shape is not written on',()=>{
 const root=sevenBalls(),shape=root.children[1].geometry;instanceRepeats(root);handmade(root);
 const [set]=shown(root),own=set.geometry.attributes.aPart;
 assert.ok(own.isInstancedBufferAttribute,'one mark for each copy, not for each corner');assert.equal(own.count,7);
 assert.equal(new Set(Array.from({length:7},(_,i)=>own.getW(i))).size,7);
 assert.equal(shape.attributes.aPart,undefined);
});
test('the table mirrors a set of small copies as little as it mirrored each of them alone',()=>{
 const root=sevenBalls();root.updateMatrixWorld(true);for(const o of shown(root))assert.ok(isSmall(o));
 instanceRepeats(root);root.updateMatrixWorld(true);assert.ok(isSmall(shown(root)[0]));
});

test('the 48 nails of the floor edges are one draw, and still leave with the open front',async t=>{
 textureCanvas(t);const root=(await load('ornaments','createCraftDetails'))(new T.Group()).root;
 const nails=root.getObjectByName('front-nails'),drawn=shown(nails);
 assert.equal(drawn.length,1);assert.equal(drawn[0].count,48);assert.ok(drawn[0].castShadow);
 nails.visible=false;assert.ok(!shown(root).includes(drawn[0]));
});
test('the bars of the cage are one draw',async t=>{
 textureCanvas(t);const {root}=(await load('canary','createCanary'))(new T.Group());root.visible=true;
 const bars=shown(root).filter(o=>o.isInstancedMesh);
 assert.ok(bars.some(o=>o.count>=20));assert.ok(bars.every(o=>!o.castShadow&&o.receiveShadow));
 const hits=[];for(const o of bars)o.raycast(new T.Raycaster(),hits);assert.equal(hits.length,0);
 assert.ok(shown(root).length<=22,`${shown(root).length} draws for the cage and its bird`);
});
test('the slates are two draws by day; a mark adds its ladder and its star, on its own slate only',async t=>{
 textureCanvas(t);const parent=new T.Group(),mischief=(await load('mischief','createMischief'))(parent);
 const slates=parent.getObjectByName('visitor-slates');assert.ok(slates,'the slates stand in one group');
 const day=shown(slates);assert.deepEqual(day.map(o=>o.count).sort((a,b)=>a-b),[3,12]);assert.ok(mischief);
 const slate=await load('mischief-art','slate'),alone=slate(new T.Group(),[0,0,0]);
 const bare=shown(alone.root).length;alone.write('high');assert.equal(shown(alone.root).length-bare,2);
 alone.write(null);assert.equal(shown(alone.root).length,bare);
});
test('a hand print is two draws: the flour and its edge',async t=>{
 textureCanvas(t);const print=(await load('mischief-art','handprint'))(new T.Group());print.visible=true;
 assert.deepEqual(shown(print).map(o=>o.count),[6,6]);
});
test('a placed keepsake is one draw for each of its paints and shadows, its lamp still its own, and takes its shapes away with it',async t=>{
 textureCanvas(t);const root=new T.Group(),sync=(await load('decor-sync','createDecorSync'))(root);
 const s={elapsed:1,day:1,settings:{},decor:['plant','bear','musicbox','lamp','mobile','cup'].map((item,i)=>(
  {id:i+1,item,room:['kitchen','parlor'][i>2?1:0],slot:i%3,active:true}))};
 sync.add(s);sync.place(s,{nightMix:1});
 for(const d of s.decor){const o=sync.items.get(d.id),drawn=shown(o),paints=new Set(drawn.map(m=>[m.material.uuid,m.castShadow,m.receiveShadow].join()));
  assert.equal(drawn.length,paints.size,`${d.item}: ${drawn.length} draws for ${paints.size} paints`)}
 const lamp=sync.items.get(4);assert.equal(lamp.getObjectByName('pleated-lampshade').material,lamp.userData.shade);
 // the joined shapes belong to this one keepsake, glazed ones too: they are freed when it goes
 const own=[];for(const o of sync.items.values())o.traverse(m=>{if(m.bakedParts)own.push(m.geometry)});
 let freed=0;for(const g of own)g.addEventListener('dispose',()=>freed++);assert.ok(own.length>5);
 sync.prune({decor:[]});assert.equal(freed,own.length);
});
