import {live} from './helpers/live.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {strings} from '../src/i18n.js';
import {mischiefLines} from '../src/mischief-ui.js';
import {DOLLS} from '../src/content.js';

// 2026-12-09 round on cbb6a4b: 3 of 3 blind players quit at minute 5 because "nothing can go wrong". The visitor's
// borrowed thing is a real stake (its doll is quiet a day), but the cost was never said and the deadline was felt
// only after the quit point. Now the take says the cost, and dusk warns once while the thing is still away.
const wait=(s,n)=>{for(let i=0;i<n;i++)live(s,1)};
const fresh=()=>{const s=sim.createState();for(const d of s.dolls)d.comfort=50;return s};
const t=(lang)=>(k)=>strings[lang][k]??k;

test('the take says what losing the thing costs, in both languages, for every doll',()=>{
 for(const lang of ['en','ar'])for(const d of DOLLS){
  const lines=mischiefLines({type:'mischief-take',item:'teaspoon',doll:d.id,home:'kitchen',scope:'first'},t(lang));
  // 2026-12-22: what is missing and where to look are on the paper, which opens by itself; the slip says the cost.
  assert.equal(lines.length,1,lang+' '+d.id);
  assert.notEqual(lines[0],'mischief-stake-'+d.id,'missing copy '+lang+' '+d.id);
 }
});
test('dusk warns once, only while the thing is still away on a lived day',()=>{
 // Since the home-by-dawn rule a dusk warning is for a thing carried over a hurried dawn.
 const s=fresh();wait(s,90);assert.ok(sim.missing(s),'taken on night 1');
 sim.changeLight(s);assert.ok(sim.missing(s),'a hurried dawn keeps it out');wait(s,60);s.events.splice(0);
 wait(s,50);const warns=s.events.splice(0).filter(e=>e.type==='mischief-dusk');
 assert.equal(warns.length,1);assert.equal(warns[0].doll,'lina');
 wait(s,5);assert.equal(s.events.splice(0).filter(e=>e.type==='mischief-dusk').length,0,'once');
 const f=fresh();wait(f,90);const m=sim.missing(f);sim.search(f,m.spot);
 wait(f,240-130+110);assert.equal(f.events.filter(e=>e.type==='mischief-dusk').length,0,'not when found');
});
test('the dusk warning has a line in both languages',()=>{
 for(const lang of ['en','ar'])assert.equal(mischiefLines({type:'mischief-dusk',item:'teaspoon',doll:'lina'},t(lang)).length,1);
});
test('the stake does not say tomorrow: the quiet day is the day after the next night (said on night 1)',()=>{
 for(const d of DOLLS){assert.doesNotMatch(strings.ar['mischief-stake-'+d.id],/غد/);assert.doesNotMatch(strings.en['mischief-stake-'+d.id],/tomorrow/i)}
});
