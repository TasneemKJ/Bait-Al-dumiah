// Round 2, change 1: the night waits for an open question, and a missing thing is named by two signs together.
// Before: 0 of 3 blind players found Noor's ribbon (a room and no clue where), and night fell inside a puzzle.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {MISCHIEF_SPOTS,ROOMS} from '../src/content.js';
import {strings} from '../src/i18n.js';
import {restore} from '../src/save-codec.js';
import {STIRS,scopeFor,missing,DUSK_HOLD} from '../src/sim-mischief.js';

const MARKS=['high','middle','low'];
const nightOf=(n,day)=>{const s=sim.createState();s.story.chapter=3;s.story.step=0;s.day=day;s.clock=120;s.dayTime=60;
 s.elapsed=1000;s.mischief.nights=n-1;s.mischief.lastDay=day-1;sim.step(s,.1);return s};
// Plays one night: tries the places in order until found or lost.
const play=(s,places)=>{for(const p of places){const r=sim.search(s,p.id);if(r.found)return true;if(r.lost)return false}return false};
const share=pick=>{let won=0,all=0;for(let n=2;n<8;n++)for(let day=2;day<62;day++){const s=nightOf(n,day),m=missing(s);
 assert.ok(m,'the visitor came');all++;if(play(s,pick(m,n*day)))won++}return won/all};
const turned=(list,k)=>list.map((_,i)=>list[(i+k)%list.length]);

test('every room has one high, one middle and one low hiding place',()=>{
 for(const r of ROOMS){const here=MISCHIEF_SPOTS.filter(p=>p.room===r.id);
  if(!here.length)continue;assert.deepEqual(here.map(p=>p.mark).sort(),[...MARKS].sort(),r.id)}
});
test('the signs of the night name one place only together',()=>{
 const both=share(m=>MISCHIEF_SPOTS.filter(p=>p.room===m.room&&p.mark===m.mark));
 const room=share((m,k)=>turned(MISCHIEF_SPOTS.filter(p=>p.room===m.room),k%3));
 const mark=share((m,k)=>turned(MISCHIEF_SPOTS.filter(p=>p.mark===m.mark),k%4));
 const blind=share((m,k)=>turned(MISCHIEF_SPOTS,k%12));
 assert.equal(both,1,'a reader of both signs always finds it');
 assert.ok(room>.5&&room<.8,`room only ${room}`);assert.ok(mark>.35&&mark<.65,`mark only ${mark}`);
 assert.ok(blind<.27,`blind ${blind}`);
});
test('from the second night one wrong search is allowed and the next one loses the thing',()=>{
 for(let n=2;n<9;n++)assert.equal(STIRS[scopeFor(n)],1);
});
// A second of play by someone who keeps touching the house.
const at=s=>{sim.attend(s);sim.step(s,1)};
test('night waits while a question of the story is open, and comes when it is answered',()=>{
 const s=sim.createState();s.clock=118;s.dayTime=118;for(let i=0;i<60;i++)at(s);
 assert.equal(sim.isNight(s),false,'the first question is still open');
 s.story.step=1;for(let i=0;i<5;i++)sim.step(s,1);assert.equal(sim.isNight(s),true);
});
test('a house left alone keeps its clock',()=>{const s=sim.createState();s.clock=118;sim.attend(s);
 for(let i=0;i<50;i++)sim.step(s,1);assert.equal(sim.isNight(s),true)});
test('the wait has an end, and the lamp always brings the night',()=>{
 const s=sim.createState();s.clock=118;for(let i=0;i<DUSK_HOLD+10;i++)at(s);
 assert.equal(sim.isNight(s),true,'a question left open cannot keep the visitor away');
 const lamp=sim.createState();sim.changeLight(lamp);sim.step(lamp,1);assert.equal(sim.isNight(lamp),true);
});
test('the wait survives a reload',()=>{
 const s=sim.createState();s.clock=118;for(let i=0;i<50;i++)at(s);
 const back=restore(JSON.stringify(s));
 assert.equal(back.mischief.held,s.mischief.held);assert.ok(back.mischief.held>40);
});
test('the slate shows the mark by the empty place only, and is clean on the taught night',()=>{
 const s=nightOf(3,3),m=missing(s);assert.equal(sim.slateMark(s,m.home),m.mark);
 for(const r of ROOMS)if(r.id!==m.home)assert.equal(sim.slateMark(s,r.id),null);
 const first=nightOf(1,2);assert.equal(sim.slateMark(first,missing(first).home),null);
});
test('the words of the night name the signs, never the room or the height',()=>{
 for(const l of ['en','ar'])assert.doesNotMatch(strings[l]['mischief-where-signs'],
  /high|middle|low|kitchen|bedroom|علي|وسط|سفل|مطبخ|نوم|تطريز|جلوس/i);
});
test('the room of the trail shows its three hiding places alike, never which one holds the thing',async()=>{
 const {markedPlaces}=await import('../src/render/mischief.js');
 for(let n=2;n<8;n++){const m=missing(nightOf(n,n+3)),ids=markedPlaces(m);assert.equal(ids.length,3);
  assert.ok(ids.includes(m.spot));assert.ok(ids.every(id=>MISCHIEF_SPOTS.find(p=>p.id===id).room===m.room))}
 assert.deepEqual(markedPlaces(missing(nightOf(1,2))),[],'the taught night has its glint');
});
