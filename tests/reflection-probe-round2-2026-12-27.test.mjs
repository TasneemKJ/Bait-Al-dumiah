// Reflection probes, round two (owner, 2026-12-27: "the result cannot be seen"): the picture adds its shape, not its
// level, kept between 40 and 250 percent of the studio light; the polished things read a sharper picture; a new
// picture of the house waits a few seconds after the last one.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
const R=await import('../src/render/reflection-room.js');

test('the picture adds its shape to the studio light and never leaves 40 to 250 percent of it',()=>{
 assert.deepEqual(R.liftClamp([.5,.5,.5],[10,-1,.6]).map(v=>+v.toFixed(6)),[1.25,.2,.6]);
 assert.deepEqual(R.liftClamp([0,0,0],[3,-3,0]),[0,0,0]);
 assert.equal(R.CONTRAST,3);
});
test('the polished things read a sharper picture; matt and rough surfaces keep their own',()=>{
 assert.deepEqual(R.tuneFor(new T.MeshPhysicalMaterial({metalness:1,roughness:.3})),[.27,3.2,-1],'brass');
 assert.deepEqual(R.tuneFor(new T.MeshPhysicalMaterial({clearcoat:.4,roughness:.25})),[.27,3.2,-1],'glaze');
 assert.deepEqual(R.tuneFor(new T.MeshPhysicalMaterial({transparent:true,roughness:.08})),[.27,3.2,-1],'window glass');
 assert.equal(R.tuneFor(new T.MeshStandardMaterial({roughness:.82}))[1],3,'matt keeps the plain gain');
 assert.equal(R.tuneFor(new T.MeshStandardMaterial({roughness:.82}))[0],-1);
 const wood=new T.MeshStandardMaterial({roughness:.6});wood.map=new T.Texture();wood.map.name='waxed-walnut-1';
 assert.deepEqual(R.tuneFor(wood),[.28,1.2,.5],'waxed wood gets a soft hint only');
 const eye=new T.MeshPhysicalMaterial({roughness:.34});eye.name='doll-EyeL';
 assert.equal(R.tuneFor(eye)[0],.27,'the glass eyes');
});
test('a new picture of the house waits a few seconds after the last one, and the first one does not',()=>{
 assert.equal(R.bakeReady(10,9.5),false);assert.equal(R.bakeReady(13,10),true);assert.equal(R.bakeReady(12,10,3),false);
});
test('the shine and the contrast reach the shader: a mean, a tune per material, and the clamp',()=>{
 const m=new T.MeshPhysicalMaterial({metalness:1,roughness:.3});R.reflectRooms(m);
 const s={uniforms:{},vertexShader:'#include <common>\n#include <worldpos_vertex>\nvoid main(){}',
  fragmentShader:'#include <common>\n#include <envmap_physical_pars_fragment>\n#include <lights_fragment_maps>\nvoid main(){}'};
 m.onBeforeCompile(s,{});
 assert.match(s.fragmentShader,/roomMean\(/);assert.match(s.fragmentShader,/studio\*2\.50/);assert.match(s.fragmentShader,/uRoomTune/);
 assert.deepEqual(s.uniforms.uRoomTune.value.toArray(),[.27,3.2,-1]);
});
