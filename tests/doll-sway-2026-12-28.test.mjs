// Secondary motion (owner, 2026-12-28: the ten techniques): skirt and plaits answer the body's change of speed and each
// landing step by a damped spring, not by a sine on the clock. A spring settles in under 1.2 s and the skirt never
// passes .04 rad. A standing doll's cloth stays still.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import {createState,moveDoll} from '../src/simulation.js';
import './helpers/dolls.mjs';
import {createDolls} from '../src/render/dolls.js';
import {createHouse} from '../src/render/house.js';
import {createSpring,SKIRT_LIMIT} from '../src/render/doll-sway.js';

const DT=1/60;
function scene(count,room,action=null){
 const t={after(){}};textureCanvas(t);
 const house=createHouse(new T.Group()),state=createState(),view=createDolls(house.root);
 state.elapsed=100;state.clock=20;
 const ids=['noor','lina','sami'].slice(0,count);
 for(const id of ids){moveDoll(state,id,room);if(action)state.dolls.find(d=>d.id===id).action=action}
 const run=(seconds,each=()=>{})=>{for(let f=0;f<Math.round(seconds*60);f++){state.elapsed+=DT;view.update(state,DT,null,0,.2);each(f)}};
 return {view,state,run,doll:id=>view.dolls.find(v=>v.id===id)};
}
test('a spring settles in under 1.2 s after a landing, and is pushed no further than its limit',()=>{
 const s=createSpring();let peak=0,settled=-1;
 s.kick(1.2);
 for(let f=0;f<60*3;f++){const x=s.update(DT,0);peak=Math.max(peak,Math.abs(x));if(f/60>1.2)assert.ok(Math.abs(x)<.02*peak,'still moving after 1.2 s');
  if(settled<0&&Math.abs(x)<.02*peak&&f/60>.05)settled=f/60}
 assert.ok(peak>0,'it moved');assert.ok(settled>0&&settled<1.2,'settles at '+settled);
 assert.ok(SKIRT_LIMIT<=.04+1e-12,'the skirt never passes .04 rad');
 const hard=createSpring();for(let f=0;f<120;f++){const x=hard.update(DT,f<60?40:-40);assert.ok(Math.abs(x)<=SKIRT_LIMIT+1e-12,'limit: '+x)}
});
test('a standing doll keeps her skirt and plaits still: no sine on the clock',()=>{
 const {doll,run}=scene(3,'bedroom','tea');run(1.5);
 const noor=doll('noor'),lina=doll('lina');let most=0,hair=0;
 run(8,()=>{most=Math.max(most,Math.abs(noor.skirt.rotation.z));
   if(lina.hairStyle)for(const tail of lina.hairStyle.tails)hair=Math.max(hair,Math.abs(tail.rotation.z-(-lina.head.rotation.z*.6)))});
 assert.ok(most<.0005,'a standing skirt sways: '+most.toFixed(5));
 assert.ok(hair<.002,'plaits sway on the clock: '+hair.toFixed(4));
});
test('a walking doll: the skirt never passes its limit, and a landing sets it moving',()=>{
 const {doll,run}=scene(1,'bedroom');run(.5);const noor=doll('noor');let most=0,moved=0;
 run(20,()=>{most=Math.max(most,Math.abs(noor.skirt.rotation.z));moved=Math.max(moved,Math.abs(noor.skirt.rotation.x))});
 assert.ok(most<=SKIRT_LIMIT+1e-9,'skirt past the limit: '+most.toFixed(4));
 assert.ok(most>.001,'the skirt moves at all: '+most.toFixed(5));
});
