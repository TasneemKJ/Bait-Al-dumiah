// Reflection probes, round three (2026-12-27). Round two could not be seen for two reasons, both here as tests: the six
// eyes of a room's picture all looked at the same wall, and a window was no brighter in it than the plaster beside it.
import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
const R=await import('../src/render/reflection-room.js'),P=await import('../src/render/reflection-probe.js');

test('the six eyes of a room look six ways, one along each axis',()=>{
 const eye=P.sixEyes(new T.WebGLCubeRenderTarget(8),T.WebGLCoordinateSystem);eye.updateMatrixWorld(true);
 const ways=eye.children.map(c=>c.getWorldDirection(new T.Vector3()).toArray().map(v=>Math.round(v)).join());
 assert.equal(new Set(ways).size,6,ways.join(' | '));
 for(const w of ways)assert.equal(w.split(',').map(Number).reduce((a,b)=>a+Math.abs(b),0),1);
});
test('while a picture is taken the windows and bulbs are as bright as light itself, and are put back after it',()=>{
 const glass=new T.MeshStandardMaterial({emissive:0x8baaca,emissiveIntensity:.14}),wall=new T.MeshStandardMaterial(),
  bulb=new T.MeshStandardMaterial({emissive:0xffbd67,emissiveIntensity:1.2}),root=new T.Group();
 for(const m of [glass,wall,bulb,bulb])root.add(new T.Mesh(new T.BufferGeometry(),m));
 let seen=null;P.trulyBright(root,new Set([glass]),0,()=>{seen=[glass,wall,bulb].map(m=>m.emissiveIntensity)});
 assert.ok(seen[0]>=5,'a window by day '+seen[0]);assert.equal(seen[1],wall.emissiveIntensity);assert.ok(seen[2]>=5,'a bulb '+seen[2]);
 assert.deepEqual([glass.emissiveIntensity,bulb.emissiveIntensity],[.14,1.2]);
 assert.throws(()=>P.trulyBright(root,new Set([glass]),1,()=>{throw new Error('x')}));assert.equal(glass.emissiveIntensity,.14);
});
test('light itself comes back from a shiny thing whole, the rest of the room only as shape',()=>{
 assert.deepEqual(R.liftClamp([.5,.5,.5],[10,-1,.6]).map(v=>+v.toFixed(6)),[1.25,.2,.6],'shape stays between 40 and 250 percent');
 const s={uniforms:{},vertexShader:'#include <common>\n#include <worldpos_vertex>',fragmentShader:'#include <common>\n#include <envmap_physical_pars_fragment>'};
 R.roomShader(s);assert.match(s.fragmentShader,/clamp\(lift,studio\*0\.40,studio\*2\.50\)\+glint/);
});
test('the window of the room the house stands in is seen by day only in pictures: tall, in front, on the left, with bars',()=>{
 const w=P.tableWindow(),box=new T.Box3().setFromObject(w),s=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());
 assert.ok(s.y>s.x*1.5,'tall');assert.ok(c.x<-1&&c.z>2,'in front on the left');assert.ok(box.min.y<-1.5,'low enough for an upright cup');
 assert.equal(w.children.length,6,'six panes, so its bars show');
 assert.ok(w.children[0].material.color.r>5);w.userData.dispose();
});
test('nothing stands between a cup and that window: it is just outside the open front, where a cup looks down 20 degrees',()=>{
 const w=P.tableWindow(),box=new T.Box3().setFromObject(w),c=box.getCenter(new T.Vector3());
 const down=Math.tan(20*Math.PI/180)*Math.hypot(c.x,c.z);
 assert.ok(box.min.y<-down&&down<1.45,'its glass is met above the ground');assert.ok(box.min.z>1.85,'outside the room');
 w.userData.dispose();
});
test('the two cups on the kitchen table show that window: rays traced from where they really stand',()=>{
 const w=P.tableWindow(),{min,max,at}=R.roomBox(0),see=new T.Vector3(5.8,5.6,24).normalize(),cast=new T.Raycaster();
 for(const x of [-3.15,-2.72]){let hits=0;
  for(let a=-60;a<=60;a+=2){const n=new T.Vector3(Math.sin(a*Math.PI/180),0,Math.cos(a*Math.PI/180));
   const r=see.clone().negate().reflect(n),d=new T.Vector3(...R.boxDirection([x,1.1,.13],r.toArray(),min,max,at)).normalize();
   cast.set(new T.Vector3(),d);if(cast.intersectObject(w,true).some(h=>h.point.y>-1.5))hits++}
  assert.ok(hits>=7,`cup at ${x}: ${hits*2} degrees of its side show the window`)}
 w.userData.dispose();
});
test('each room is packed into its own tile at any screen ratio: the place is set on the picture, not on the renderer',()=>{
 const atlas=new T.WebGLRenderTarget(R.TILE*R.COLS,R.TILE*R.ROWS),seen=new Set();
 for(let set=0;set<2;set++)for(let room=0;room<4;room++){
  const {viewport:v,scissor:s,scissorTest}=P.tileView(atlas,room,set);
  assert.deepEqual(v.toArray(),[room*R.TILE,set*R.TILE,R.TILE,R.TILE]);assert.deepEqual(s.toArray(),v.toArray());
  assert.ok(scissorTest);seen.add(v.toArray().join())}
 assert.equal(seen.size,8);
 assert.ok(!/\.setViewport\(|\.setScissor\(/.test(readFileSync(new URL('../src/render/reflection-probe.js',import.meta.url),'utf8')),'nothing scaled by the screen');
});
