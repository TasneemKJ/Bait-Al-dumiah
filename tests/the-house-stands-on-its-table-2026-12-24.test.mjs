// The outside judge, 2026-12-24: "Even with these changes it looks like a prototype floating in a pink void." The title stands
// the house on a rosewood table; Play took the table away. Two of two buyers also lost the first night's spoon: its trail
// was pale on pale and ended by a box on the wrong side of the room.
import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';import {readFileSync} from 'node:fs';
import {homeUniforms,updateHomeUniforms} from '../src/render/home-backdrop.js';
import {FIRST_TRAIL,trailSteps} from '../src/render/mischief-art.js';import {MISCHIEF_SPOTS} from '../src/content.js';
const source=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const renderer={getSize:v=>v.set(393,852),getPixelRatio:()=>3};
function camera(zoom=1,y=4){const h=12.8/(393/852),c=new T.OrthographicCamera(-h*.2306,h*.2306,h/2,-h/2,.1,200);
 c.zoom=zoom;c.position.set(0,y+12,30);c.lookAt(0,y,0);c.updateProjectionMatrix();c.updateMatrixWorld();return c}
test('the table stays under the house in play, and the backdrop never goes back to an empty field',()=>{
 assert.match(source('src/render/world-frame.js'),/homeRoomOf=[^;]*mix:1,open:1-st\.homeMix/);
 const u=homeUniforms();updateHomeUniforms(u,{mix:1,open:0,camera:camera(),renderer});
 const title={h:u.horizon.value,unit:u.unit.value};assert.equal(title.unit,1);
 updateHomeUniforms(u,{mix:1,open:1,camera:camera(),renderer});
 assert.ok(Math.abs(u.horizon.value-title.h)<1e-6,'Play begins on the same table edge');assert.ok(u.home.value===1&&u.open.value===1);
});
test('paper and planks grow with the house when a room is opened, so they never slide like a screen pattern',()=>{
 const u=homeUniforms();updateHomeUniforms(u,{mix:1,open:0,camera:camera(),renderer});const edge=u.horizon.value;
 updateHomeUniforms(u,{mix:1,open:1,camera:camera(2,6),renderer});assert.ok(Math.abs(u.unit.value-2)<1e-6);
 assert.ok(u.horizon.value<edge,'a room upstairs sees less of the table');
 const glsl=source('src/render/home-backdrop.js');assert.match(glsl,/\(px-focus\*res\)\/unit\+origin/);
});
test('at night the paper opens into the sky, so the moon and the stars stay',()=>{
 const a=source('src/render/atmosphere.js');assert.match(a,/moon\.visible=mix>\.05&&paper<1/);assert.match(a,/stars\.material\.opacity=mix\*\.78\*\(1-paper\)/);
});
test('the first trail walks to the place that holds the thing, and its last step points at it',()=>{
 const spot=MISCHIEF_SPOTS.find(p=>p.id==='kettle'),steps=trailSteps(FIRST_TRAIL),last=steps.at(-1);
 assert.ok(steps.length>=8);assert.ok(Math.abs(last.x-spot.at[0])<.25,'it ends in front of the stove');
 const dx=spot.at[0]-last.x,dz=spot.at[2]-last.z,d=Math.hypot(dx,dz);
 assert.ok((Math.sin(last.turn)*dx+Math.cos(last.turn)*dz)/d>.9,'the toes point at the stove');
 assert.ok(steps[0].x<-.9,'it comes from the other side of the room');
 for(let i=1;i<steps.length;i++)assert.ok(Math.hypot(steps[i].x-steps[i-1].x,steps[i].z-steps[i-1].z)<.42,'no gap to lose it in');
});
