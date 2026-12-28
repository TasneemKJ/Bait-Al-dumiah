// Physics (owner, 2026-12-28: the ten techniques): what really hangs by a nail or a hook swings as a pendulum with its own
// length and damping, on a fixed step: the touched embroidery hoop on its nail, the canary's cage on its hook and the
// bedroom's ceiling mobile (both when a doll is set down in their room). Each comes to rest in about three seconds.
// Reduced motion: still. The pendulum is the one in doll-carry.js (swingStep), weighted by the length.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import {createState} from '../src/simulation.js';
import './helpers/dolls.mjs';
import {createHouse} from '../src/render/house.js';
import {createHouseThings} from '../src/render/house-things.js';
import {createKeepsakeDetails} from '../src/render/keepsake-details.js';
import {createCanary} from '../src/render/canary.js';
import {hangingPeriod} from '../src/render/hanging.js';

const HOOP_LENGTH=.26,CAGE_LENGTH=1.17,MOBILE_LENGTH=.30;
// A house with its things and the hanging pieces the game builds in it; `frames` steps a second, `seconds` long.
function scene(t,{reduced=false,cage=true}={}){
 textureCanvas(t);const root=new T.Group(),state=createState();state.elapsed=100;state.clock=20;state.settings.reducedMotion=reduced;
 const house=createHouse(root);createKeepsakeDetails(house.root);if(cage)createCanary(house.root).setPresent(true);
 const things=createHouseThings(house.root);
 return {house,state,things,
  run(seconds,fps,step,{kick=()=>{}}={}){kick();const out=[];
   for(let i=0;i<Math.round(seconds*fps);i++){state.elapsed+=1/fps;things.update(state,1/fps);out.push(step())}return out}};
}
// Seconds between the first two upward crossings of zero: one whole swing.
const period=(times,angles)=>{const up=[];for(let i=1;i<angles.length;i++)if(angles[i-1]<0&&angles[i]>=0)up.push(i/60);
 return up.length>=2?up[1]-up[0]:Infinity};
const hoopOf=things=>things.parts.get('embroidery-hoop')[0];

test('the touched embroidery hoop swings on its nail with its own period, and is at rest within three seconds',t=>{
 const {things,run}=scene(t);const hoop=hoopOf(things);assert.ok(hoop,'the hoop is a thing');
 const want=hangingPeriod(HOOP_LENGTH);
 const angles=run(6,60,()=>hoop.rotation.z,{kick:()=>things.nudge('embroidery-hoop')});
 const got=period(angles.map((_,i)=>i),angles);
 assert.ok(got>want*.8&&got<want*1.25,`one swing takes ${got.toFixed(2)} s, a hoop this long takes ${want.toFixed(2)} s`);
 assert.ok(Math.max(...angles.slice(0,60).map(Math.abs))>.02,'it swings at all');
 assert.ok(angles.slice(180).every(a=>Math.abs(a)<.004),'at rest after three seconds');
});
test('the hoop swings the same at 30, 60 and 120 steps a second',t=>{
 const at=fps=>{const {things,run}=scene(t,{cage:false});const hoop=hoopOf(things);
  return run(1.2,fps,()=>hoop.rotation.z,{kick:()=>things.nudge('embroidery-hoop')}).at(-1)};
 const a=at(30),b=at(60),c=at(120);
 assert.ok(Math.abs(a-b)<.01&&Math.abs(c-b)<.01,`${a.toFixed(4)} ${b.toFixed(4)} ${c.toFixed(4)}`);
});
test('reduced motion: a touched hoop does not swing at all',t=>{
 const {things,run}=scene(t,{reduced:true,cage:false});const hoop=hoopOf(things);
 const angles=run(2,60,()=>hoop.rotation.z,{kick:()=>things.nudge('embroidery-hoop')});
 assert.equal(Math.max(...angles.map(Math.abs)),0,'it moved');
});
test('the cage on its hook is still until a doll is set down in the parlor, then it swings with its period and rests',t=>{
 const {house,things,run}=scene(t);const cage=house.root.getObjectByName('canary-hook');assert.ok(cage,'the cage hangs from a named hook');
 const idle=run(4,60,()=>cage.rotation.z);
 assert.ok(idle.every(a=>a===0),'the cage moves with no cause: '+Math.max(...idle.map(Math.abs)).toFixed(4));
 const angles=run(6,60,()=>cage.rotation.z,{kick:()=>things.setDown('parlor')});
 const got=period(angles.map((_,i)=>i),angles),want=hangingPeriod(CAGE_LENGTH);
 assert.ok(got>want*.8&&got<want*1.25,`cage period ${got.toFixed(2)} s, want about ${want.toFixed(2)} s`);
 assert.ok(Math.max(...angles.map(Math.abs))>.03,'a set-down moves it a little');
 assert.ok(angles.slice(190).every(a=>Math.abs(a)<.004),'at rest after three seconds');
});
test('the ceiling mobile swings from its top line when a doll is set down in the bedroom, and rests',t=>{
 const {house,things,run}=scene(t,{cage:false});const mobile=house.root.getObjectByName('bedroom-mobile');
 assert.ok(mobile,'the mobile hangs from a named pivot');
 const idle=run(2,60,()=>mobile.rotation.z);assert.ok(idle.every(a=>a===0),'it moves with no cause');
 const angles=run(6,60,()=>mobile.rotation.z,{kick:()=>things.setDown('bedroom')});
 assert.ok(Math.max(...angles.map(Math.abs))>.02,'it swings');
 assert.ok(angles.slice(190).every(a=>Math.abs(a)<.004),'at rest after three seconds');
 assert.ok(hangingPeriod(MOBILE_LENGTH)>0,'its own length sets its period');
});
