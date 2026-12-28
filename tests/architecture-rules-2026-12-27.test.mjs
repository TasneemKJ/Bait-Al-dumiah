// Procedural architecture (owner, 2026-12-27: "procedural architecture"): the roof and the posts are laid by seeded rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
const A=await import('../src/render/architecture.js');
const {createLevantineSetting}=await import('../src/render/levantine-setting.js');
const {createCraftDetails}=await import('../src/render/ornaments.js');

test('a roof as a roofer lays it: courses overlap, joints are staggered, every tile a little different',()=>{
 for(const sign of [-1,1]){const tiles=A.roofTiles(sign),courses=new Map();
  for(const t of tiles){const c=Math.round((Math.abs(t.at[0])-.2)/A.ROOF.step);courses.set(c,[...(courses.get(c)??[]),t])}
  assert.equal(courses.size,13);assert.ok(tiles.every(t=>t.size[0]>A.ROOF.step+.05),'each reaches over the next');
  const joints=c=>courses.get(c).map(t=>t.at[2]-t.size[2]/2).slice(1);
  for(let c=0;c<12;c++)for(const j of joints(c))for(const k of joints(c+1))assert.ok(Math.abs(j-k)>.15,'a joint over a joint');
  assert.ok(new Set(tiles.map(t=>t.turn[2].toFixed(6))).size>tiles.length*.9,'no two lie the same');
  const odd=tiles.filter(t=>t.fired<.8||t.fired>1.14).length/tiles.length;assert.ok(odd>.04&&odd<.22,'odd ones: '+odd);
  // the same outline as before: nothing past the eaves, the gable or the back
  for(const t of tiles){assert.ok(Math.abs(t.at[0])<5.05&&t.at[2]-t.size[2]/2>-2.2&&t.at[2]+t.size[2]/2<1.86);assert.equal(Math.sign(t.at[0]),sign)}
 }
});
test('the same seed lays the same house',()=>{assert.deepEqual(A.roofTiles(1),A.roofTiles(1));assert.deepEqual(A.ridgeCaps(),A.ridgeCaps());
 assert.deepEqual(A.pierCourses(5),A.pierCourses(5));assert.notDeepEqual(A.pierCourses(5),A.pierCourses(6));
});
test('the caps cover the ridge from end to end, round side up',()=>{const caps=A.ridgeCaps();
 for(let i=1;i<caps.length;i++)assert.ok(caps[i].at[2]-caps[i].long/2<caps[i-1].at[2]+caps[i-1].long/2,'no gap at '+i);
 const root=new T.Group();A.layRidge(root,()=>new T.MeshBasicMaterial());root.updateMatrixWorld(true);
 for(const o of root.children){const b=new T.Box3().setFromObject(o);assert.ok(b.max.y-o.position.y>.12,'it arches up');assert.ok(o.position.y-b.min.y<.05)}
});
test('the posts: uneven stones, banded every third, the same foot and top, no stone inside another',()=>{for(const seed of [759,1227,1695]){
 const c=A.pierCourses(seed);assert.equal(c.length,20);assert.ok(Math.abs(c[0].y-c[0].h/2-.0325)<1e-6&&Math.abs(c[19].y+c[19].h/2-6.1225)<1e-6);
 for(let i=1;i<20;i++)assert.ok(c[i].y-c[i].h/2>c[i-1].y+c[i-1].h/2);
 const h=c.map(q=>q.h);assert.ok(Math.max(...h)/Math.min(...h)>1.4,'uneven');c.forEach((q,i)=>assert.equal(q.dark,i%3===0))}
});
test('the vine keeps clear of the posts: no leaf or rose grows into the stone',t=>{textureCanvas(t);
 const root=new T.Group();createLevantineSetting(root);createCraftDetails(root);root.updateMatrixWorld(true);
 const at=new T.Vector3(),m=new T.Matrix4(),size=new T.Vector3(),turn=new T.Quaternion();let deep=0,seen=0;
 root.traverse(o=>{if(!o.isInstancedMesh||o.userData.place!=='vine'||!['leaf','petal'].includes(o.userData.foliage))return;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.decompose(at,turn,size);seen++;
   if(Math.abs(Math.abs(at.x)-4.68)<.12&&at.z<1.78)deep++}});
 assert.ok(seen>150);assert.equal(deep,0,deep+' of '+seen+' grow into the post');
});
