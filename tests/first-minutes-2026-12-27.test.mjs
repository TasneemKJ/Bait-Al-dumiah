// The first five minutes, played blind on a fresh save (studio/play/first-five-minutes-2026-12-27.md). Three faults cost
// the player the first mystery's pace: the goal folded away before it was seen, the right place did not answer, and
// evening, «nothing is urgent» and a doll walking off came in the middle of the first question.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createQuiet,PAPER} from '../src/quiet-hud.js';
import * as sim from '../src/simulation.js';
import {INTERACTIVE_PROPS,MISCHIEF_SPOTS,DOLLS} from '../src/content.js';
import {visitRoom} from '../src/idle-life.js';

const goal={text:'Lina craves a cup of tea',counters:'36|1'};
test('the first goal is still open after a slow title, Play, the film and Skip, until the first care',()=>{
 for(const [play,skip] of [[2,3],[7.5,8],[7.5,19.7],[60,72]]){
  const q=createQuiet();q.tick(0,{...goal,first:true});q.tick(play-.1,{...goal,first:true});
  q.away(play);q.away(skip);assert.equal(q.tick(skip+.1,{...goal,first:true}).paper,true,`Play ${play}, Skip ${skip}`);
  q.away(skip+30);assert.equal(q.tick(skip+31,{...goal,first:true}).paper,true,'a touch on the house keeps it too');
 }
});
test('an answer to a touch leaves the first goal open, and takes the paper\u2019s place once the first care is given',()=>{
 const q=createQuiet();q.tick(0,{...goal,first:true});q.away(1);q.hush();assert.equal(q.tick(2,{...goal,first:true}).paper,true);
 q.tick(3,{text:'next',counters:'44|1'});q.hush();assert.equal(q.tick(4,{text:'next',counters:'44|1'}).paper,false);
});
test('the player can still fold the first goal by hand, and after the first care a touch on the house folds the paper',()=>{
 const q=createQuiet();q.tick(0,{...goal,first:true});q.set(6,false);assert.equal(q.tick(7,{...goal,first:true}).paper,false);
 const p=createQuiet();p.tick(0,{...goal,first:true});p.tick(20,{text:'next',counters:'44|1'});
 p.away(20+PAPER.hush+.1);assert.equal(p.tick(24,{text:'next',counters:'44|1'}).paper,false);
});
// The board as it is drawn (src/render/thread-props.js: 1.30 by .62 about its own place): what lies before any point of it?
const board=INTERACTIVE_PROPS.find(p=>p.id==='thread-board');
const covers=(spot,x,y)=>spot.at&&spot.room===board.room&&Math.abs(x-spot.at[0])<=spot.size[0]/2&&Math.abs(y-spot.at[1])<=spot.size[1]/2;
test('by day every hiding place that lies over the thread board opens the board: spools, pegs and leaf',()=>{
 const s=sim.createState();let met=0;
 for(let i=0;i<=12;i++)for(let j=0;j<=8;j++){const x=board.position[0]-.65+1.3*i/12,y=board.position[1]-.31+.62*j/8;
  for(const spot of MISCHIEF_SPOTS)if(covers(spot,x,y)){met++;
   assert.deepEqual(sim.nookTouch(s,spot.id),{object:'prop:thread-board'},`${spot.id} at ${x.toFixed(2)}, ${y.toFixed(2)}`)}}
 assert.ok(met>0,'a hiding place does lie over the board');
});
test('while a thing is missing the spools are searched, right or wrong, as before',()=>{
 for(const spot of ['spools','yarn']){const s=sim.createState();s.mischief.item='teaspoon';s.mischief.spot=spot;
  assert.deepEqual(sim.nookTouch(s,'spools'),{search:'spools'})}
});
const run=(s,seconds)=>{const said=[];for(let i=0;i<seconds;i++){sim.step(s,1);said.push(...s.events.splice(0).map(e=>e.type))}return said};
test('day one: no evening and no calm line while the first mystery is open, however long it takes',()=>{
 for(const cares of [0,1]){const s=sim.createState();s.cares=cares;const said=run(s,900);
  assert.equal(sim.isNight(s),false);assert.equal(sim.houseWaits(s),false);
  assert.ok(!said.includes('evening-waits')&&!said.includes('calm'),said.join());assert.ok(s.clock<96,'and it is not golden hour either')}
});
test('the first mystery solved, the light goes on and the evening comes and waits, more than a minute later',()=>{
 const s=sim.createState();s.cares=1;run(s,900);s.story.chapter=1;
 assert.ok(!run(s,60).includes('evening-waits'));assert.ok(run(s,60).includes('evening-waits'));assert.equal(sim.houseWaits(s),true);
});
test('the lamp still ends day one at once, mystery or not, and later days run as before',()=>{
 const s=sim.createState();sim.changeLight(s);assert.equal(sim.isNight(s),true);run(s,300);sim.changeLight(s);
 assert.equal(s.day,2);run(s,200);assert.equal(sim.houseWaits(s),true);
});
test('a save already in its first evening keeps it',()=>{
 const s=sim.createState();run(s,1);s.clock=sim.lightEdge(s);assert.equal(sim.houseWaits(s),true);run(s,30);assert.equal(sim.houseWaits(s),true);
});
test('«nothing is urgent» is not said while the story has a question open; once it is told the line comes, once',()=>{
 const s=sim.createState();s.cares=1;s.clock=100;assert.ok(!run(s,200).includes('calm'),'not even in a save already past its hour');
 s.story.chapter=1;assert.ok(!run(s,60).includes('calm'),'the music cabinet is locked and its key is lost');
 s.story.chapter=3;assert.equal(run(s,200).filter(k=>k==='calm').length,1);
});
test('nobody drifts to another room while the first mystery is open; afterwards they do',()=>{
 const s=sim.createState();for(const {id} of DOLLS)assert.equal(visitRoom(s,id),null,id);
 s.cares=1;for(const {id} of DOLLS)assert.equal(visitRoom(s,id),null,id);
 s.story.chapter=1;for(const {id} of DOLLS)assert.ok(visitRoom(s,id),id);
});
