// "Add a test that stops new effects from slowing the game again" (owner, 28 December 2026). In December the drawing
// orders of the whole house went from 275 to 596 and its shaders to 147, one good effect at a time, and nobody was told.
// The real game is drawn here on a chip that counts (helpers/counting-chip.mjs): the same numbers on every machine.
// A number over its ceiling: first make the effect cheaper, or give it to the full look only. A ceiling is raised only
// with the frame times before and after, and the reason, in studio/perf/ceilings.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/dolls.mjs';
import {countingChip,page} from './helpers/counting-chip.mjs';
import {createWorld} from '../src/render/world.js';
import {createState} from '../src/simulation.js';
import {ROOMS} from '../src/content.js';

function start(t,{quality='auto',wide=393,tall=852,dpr=3,clock}={}){
 page(t,dpr);const chip=countingChip({width:wide*2,height:tall*2}),state=createState();state.settings.quality=quality;
 if(clock)state.clock=clock;let up=false,frames=0;
 const world=createWorld(chip.canvas(),{onPick(){},onError(e){throw new Error(e)},onReady(){up=true},quality});
 const frame=()=>{state.elapsed+=1/60;world.render(state,1/60,null)};while(!up&&frames++<2000)frame();
 assert.ok(up,'the first picture never came');
 const run=n=>{for(let i=0;i<n;i++)frame()};run(120);
 return {chip,state,world,run,count(){const d=chip.seen.draws;run(12);const {info}=world.renderer;
  return {orders:Math.round((chip.seen.draws-d)/12),shaders:info.programs.length,megabytes:Math.round(chip.megabytes),
   shapes:info.memory.geometries,pictures:info.memory.textures}}};
}
const under=(got,most)=>{for(const [k,v] of Object.entries(most))assert.ok(got[k]<=v,`${k}: ${got[k]}, the ceiling is ${v}`)};
export const CEILING={
 'a phone, by day':[{},{orders:500,shaders:80,megabytes:260}],
 'a phone, by night':[{clock:130},{orders:545,shaders:85,megabytes:260}],
 'a tablet, by day':[{wide:1024,tall:1366,dpr:2},{orders:610,shaders:90,megabytes:420}],
};
for(const [name,[how,most]] of Object.entries(CEILING))test(`${name}: the whole house stays under its ceilings`,t=>{
 const got=start(t,how).count();t.diagnostic(`${name}: ${JSON.stringify(got)}`);under(got,most);
});
test('going through every room three times leaves nothing behind',t=>{
 const g=start(t),round=()=>{for(const r of ROOMS){g.world.focusRoom(r.id);g.run(40)}g.world.home();g.run(40);const {orders,...kept}=g.count();return kept};
 round();const once=round(),later=(round(),round());assert.deepEqual(later,once);
});
test('the screen gets no smoothing of its own, except on Low, which draws straight to it',t=>{
 assert.equal(start(t).chip.seen.smooth,false);assert.equal(start(t,{quality:'low'}).chip.seen.smooth,true);
});
