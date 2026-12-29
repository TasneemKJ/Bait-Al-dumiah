// Round 2, change 1: the night waits for an open question, and a missing thing is named by two signs together.
// Before: 0 of 3 blind players found Noor's ribbon (a room and no clue where), and night fell inside a puzzle.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {MISCHIEF_SPOTS,ROOMS} from '../src/content.js';
import {strings} from '../src/i18n.js';
import {STIRS,scopeFor,missing} from '../src/sim-mischief.js';

const MARKS=['high','middle','low'];
const nightOf=(n,day)=>{const s=sim.createState();s.story.chapter=3;s.story.step=0;s.day=day;s.clock=120;s.dayTime=60;
 s.elapsed=1000;s.mischief.nights=n-1;s.mischief.lastDay=day-1;sim.step(s,.1);return s};
// Plays one night: tries the places in order until found or lost.
const play=(s,places)=>{for(const p of places){const r=sim.search(s,p.id);if(r.found)return true;if(r.lost)return false}return false};
const share=pick=>{let won=0,all=0;for(let n=2;n<8;n++)for(let day=2;day<62;day++)if(day%3){const s=nightOf(n,day),m=missing(s);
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
// The wait of dusk for an open question (180 s at most) is gone since 2026-12-24: the house always waits (the-house-waits test).
test('the slate shows the mark by the empty place only, and is clean on the taught night',()=>{
 const s=nightOf(3,4),m=missing(s);assert.equal(sim.slateMark(s,m.home),m.mark);
 for(const r of ROOMS)if(r.id!==m.home)assert.equal(sim.slateMark(s,r.id),null);
 const first=nightOf(1,2);assert.equal(sim.slateMark(first,missing(first).home),null);
});
test('the words of the night name the signs, never the hiding room or the height',()=>{
 // {home} is the room of the slate, which the button opens; the hiding room is only "where the footprints are".
 for(const l of ['en','ar'])assert.doesNotMatch(strings[l]['mischief-where-signs'].replace(/\{home\}/g,''),
  /high|middle|low|kitchen|bedroom|علي|وسط|سفل|مطبخ|نوم|تطريز|جلوس/i);
});
test('the room of the trail shows its three hiding places alike, never which one holds the thing',async()=>{
 const {markedPlaces}=await import('../src/render/mischief.js');
 for(let n=2;n<8;n++){const m=missing(nightOf(n,3*n+1)),ids=markedPlaces(m);assert.equal(ids.length,3);
  assert.ok(ids.includes(m.spot));assert.ok(ids.every(id=>MISCHIEF_SPOTS.find(p=>p.id===id).room===m.room))}
 assert.deepEqual(markedPlaces(missing(nightOf(1,2))),['kettle'],'the taught night shows one hand, on the place');
});
