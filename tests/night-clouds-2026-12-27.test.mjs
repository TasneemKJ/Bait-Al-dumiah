// Volumetric clouds (owner, 2026-12-27: "volumetric clouds"): wool in the night sky, marched once, then only drifting.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
const C=await import('../src/render/cloud-layer.js');
const {createAtmosphere}=await import('../src/render/atmosphere.js');
// a stand-in for the renderer that keeps what was drawn and where
const pen=()=>{const drawn=[];let target=null;return {drawn,autoClear:true,getRenderTarget:()=>target,setRenderTarget(t){target=t},
 render(){drawn.push({target,box:target.scissor.toArray(),cut:target.scissorTest,clear:this.autoClear})}}};
const state=(o={})=>({elapsed:0,clock:21.5,paused:false,settings:{reducedMotion:false},...o});

test('the volume is marched once, a strip a frame, side by side over the whole picture, and never again',()=>{
 const r=pen(),c=C.createClouds(new T.Scene(),r);for(let i=0;i<60;i++)c.update(1,i,false);
 assert.equal(r.drawn.length,C.CLOUDS.strips);assert.ok(C.CLOUDS.strips>=12,'no frame carries the whole of it');
 const [w,h]=C.CLOUDS.size;r.drawn.forEach((d,i)=>{assert.deepEqual(d.box,[i*w/C.CLOUDS.strips,0,w/C.CLOUDS.strips,h]);
  assert.ok(d.cut&&!d.clear,'a strip leaves the others alone')});
 assert.equal(r.getRenderTarget(),null);assert.equal(r.autoClear,true,'the renderer is given back as it was');
});
test('only in the night sky: none by day or before the paper wall, and never half painted',()=>{
 const c=C.createClouds(new T.Scene(),pen());c.update(1,0,false);assert.equal(c.sky.visible,false,'one strip is no cloud');
 for(let i=0;i<C.CLOUDS.strips;i++)c.update(0,i,false);assert.equal(c.sky.visible,false,'day');c.update(1,40,false);assert.ok(c.sky.visible);
});
test('they drift slowly, and stand still when motion is reduced or the game is paused',t=>{textureCanvas(t);
 const scene=new T.Scene(),a=createAtmosphere(scene,pen()),sky=scene.getObjectByName('night-clouds'),at=()=>sky.material.uniforms.drift.value;
 for(let i=0;i<20;i++)a.update(state({elapsed:i}),1);const was=at();a.update(state({elapsed:119}),1);
 const moved=(at()-was)*C.CLOUDS.span[0];assert.ok(moved>2&&moved<9,'in 100 seconds: '+moved);const held=at();
 a.update(state({elapsed:300,settings:{reducedMotion:true}}),1);assert.equal(at(),held);a.update(state({elapsed:400,paused:true}),1);assert.equal(at(),held);
});
test('behind the house and the moon, before the stars, and hiding no depth',()=>{
 const scene=new T.Scene(),c=C.createClouds(scene,pen());assert.ok(c.sky.position.z<-9&&c.sky.position.z>-11,'moon at -8, stars from -11');
 assert.equal(c.sky.material.depthWrite,false);assert.ok(c.sky.material.transparent);
});
test('the clouds are heaps with depth on a flat base, the same every night, and the sky tiles where it wraps',()=>{
 const p=C.puffs(),again=C.puffs();assert.deepEqual(p.map(q=>q.toArray()),again.map(q=>q.toArray()));assert.ok(p.length>=30);
 const z=p.map(q=>q.z);assert.ok(Math.max(...z)-Math.min(...z)>1.2,'depth');
 for(const q of p)assert.ok(q.y+q.w<C.CLOUDS.span[1]&&q.y-q.w>0,'inside the picture');
 const {data,width:n}=C.woolNoise().image,at=(x,y,z)=>data[(x%n)+n*((y%n)+n*(z%n))];let seam=0,inside=0;
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){seam+=Math.abs(at(n-1,a,b)-at(n,a,b));inside+=Math.abs(at(9,a,b)-at(10,a,b))}
 assert.ok(seam<inside*1.6,`no seam: ${seam} against ${inside}`);
});
