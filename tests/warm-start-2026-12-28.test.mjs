// "Start faster" (owner, 28 December 2026). With nothing stored, as after an install, the title showed Play and the page
// then stood still for 17 s on a fast Mac: every shader was waited for inside one frame (studio/perf/phone-speed-2026-12-28.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import './helpers/dolls.mjs';
import {countingChip,page} from './helpers/counting-chip.mjs';
import {createWorld} from '../src/render/world.js';
import {createState} from '../src/simulation.js';
import {warmStart,LONGEST,AT_ONCE} from '../src/render/warm-start.js';

test('nothing reaches the screen until the shaders are built, then Play is offered, and hardly any is left to build',t=>{
 page(t);const chip=countingChip(),state=createState();let up=false,shown=0,built=0;
 const world=createWorld(chip.canvas(),{onPick(){},onError(){},onReady(){up=true;built=chip.seen.shaders}});
 const r=world.renderer,render=r.render;r.render=function(...a){if(!r.getRenderTarget())shown||=chip.seen.shaders;return render.apply(this,a)};
 assert.equal(world.warming,true);for(let i=0;i<2000&&!up;i++)world.render(state,1/60,null);
 assert.ok(up);assert.equal(world.warming,false);assert.ok(shown>50,`only ${shown} built when the first picture was drawn`);assert.ok(built>50,`only ${built} built when Play was offered`);
 for(let i=0;i<30;i++){state.elapsed+=1/60;world.render(state,1/60,null)}
 assert.ok(chip.seen.shaders-built<=2,`${chip.seen.shaders-built} more in the first half second`);
});
// Six boxes, each its own surface; a drawing takes the chip .05 s, and `slow` shaders are never done.
function boxes(t,{slow=false}={}){
 page(t);const chip=countingChip({width:64,height:64});let time=0;const lit=chip.gl.getProgramParameter,draw=chip.gl.drawElements;let under=0,most=0;
 chip.gl.linkProgram=()=>{most=Math.max(most,++under)};
 chip.gl.getProgramParameter=(p,q)=>q===0x91B1?!slow&&(p.done||=(under--,true)):lit(p,q);chip.gl.drawElements=()=>{time+=.05;draw()};
 const renderer=new T.WebGLRenderer({canvas:chip.canvas()}),scene=new T.Scene(),camera=new T.PerspectiveCamera(),light=new T.PointLight();scene.add(light);
 for(let i=0;i<20;i++){const m=new T.MeshStandardMaterial();m.customProgramCacheKey=()=>'box'+i;scene.add(new T.Mesh(new T.BoxGeometry(),m))}
 const target=new T.WebGLRenderTarget(64,64),warm=warmStart({renderer,scene,camera,targets:()=>[target],now:()=>time});
 return {chip,renderer,scene,warm,target,light,later:s=>{time+=s},most:()=>most};
}
test('a few shaders at a time, then one drawing a frame when a drawing is slow; all is put back as it was',t=>{
 const b=boxes(t);b.renderer.shadowMap.needsUpdate=true;b.warm.begin();let frames=0,longest=0;
 while(!b.warm.ready()&&++frames<500){const d=b.chip.seen.draws;b.warm.ready();longest=Math.max(longest,b.chip.seen.draws-d)}
 assert.ok(frames<500);assert.ok(b.most()<=AT_ONCE,`${b.most()} at once`);assert.equal(longest,1);assert.equal(b.chip.seen.draws,20,'each surface once');
 b.scene.traverse(o=>{assert.equal(o.layers.mask,1);assert.equal(o.frustumCulled,true)});
 assert.equal(b.renderer.shadowMap.needsUpdate,true);assert.equal(b.renderer.getRenderTarget(),null);assert.equal(b.target.scissorTest,false);
});
test('a chip that never answers does not keep the player at the door for ever',t=>{
 const b=boxes(t,{slow:true});b.warm.begin();for(let i=0;i<50;i++)assert.equal(b.warm.ready(),false);
 b.later(LONGEST+1);assert.equal(b.warm.ready(),true);
});
