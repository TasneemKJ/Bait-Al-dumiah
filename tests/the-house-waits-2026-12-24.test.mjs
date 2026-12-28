// The redesign of 2026-12-22 ("the house waits for you"): nothing in the house moves until the player moves it. Interface stood
// at 4 through nine blind plays: day, night, task and view changed by themselves, four times in nine minutes.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {strings} from '../src/i18n.js';

const run=(s,seconds,dt=1)=>{for(let t=0;t<seconds;t+=dt){sim.step(s,dt);s.events.length=0}};
const needs=s=>s.dolls.map(d=>[d.hunger,d.energy,d.comfort].map(v=>Math.round(v*10)/10).join()).join('|');
test('ten minutes with no touch: the day stays the same day, and it is still day',()=>{
 for(const chapter of [0,1]){const s=sim.createState();s.story.chapter=chapter;run(s,600);
  assert.equal(s.day,1);assert.equal(sim.isNight(s),false);
  assert.equal(sim.houseWaits(s),chapter>0,'the first evening comes only after the first mystery (2026-12-27)')}
});
test('ten minutes with no touch at night: still that night, and the lost thing can still be found',()=>{
 const s=sim.createState();sim.changeLight(s);run(s,600);assert.equal(s.day,1);assert.equal(sim.isNight(s),true);
 assert.equal(sim.houseWaits(s),true);assert.ok(sim.missing(s),'the visitor came and the search is open');
});
test('no one gets hungry or tired while the house waits',()=>{
 const s=sim.createState();run(s,200);const before=needs(s),worry=s.unease;run(s,600);assert.equal(needs(s),before);assert.equal(s.unease,worry);
});
test('the lamp ends the day and the night, whenever the player says so',()=>{
 const s=sim.createState();run(s,300);sim.changeLight(s);assert.equal(sim.isNight(s),true);run(s,300);assert.equal(sim.isNight(s),true);
 sim.changeLight(s);assert.equal(sim.isNight(s),false);assert.equal(s.day,2);
});
test('the evening says once that it waits for the lamp',()=>{
 const s=sim.createState(),said=[];s.story.chapter=1;for(let i=0;i<300;i++){sim.step(s,1);said.push(...s.events.splice(0).filter(e=>e.type==='evening-waits'))}
 assert.equal(said.length,1);for(const l of ['en','ar'])assert.ok(strings[l].eveningWaits,l);
});
test('a night left with the thing still away has a cost, and the lamp says so first',async()=>{
 const s=sim.createState();sim.changeLight(s);run(s,90);const item=sim.missing(s).item;sim.changeLight(s);
 const lost=[];for(let i=0;i<5;i++){sim.step(s,1);lost.push(...s.events.splice(0).filter(e=>e.type==='mischief-lost'))}
 assert.equal(lost[0]?.item,item);
 const src=(await import('node:fs')).readFileSync(new URL('../src/cmd-house.js',import.meta.url),'utf8');
 assert.match(src,/lampAsk/);for(const l of ['en','ar'])assert.ok(strings[l].lampAsk?.includes('{item}'),l);
});
