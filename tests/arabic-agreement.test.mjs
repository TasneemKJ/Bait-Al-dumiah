import test from 'node:test';
import assert from 'node:assert/strict';
import {strings,number,buttonsWord} from '../src/i18n.js';
const ar=strings.ar,en=strings.en,text=o=>Object.entries(o).filter(([,v])=>typeof v==='string');
const holes=s=>(s.match(/\{[a-zA-Z]+\}/g)||[]).sort().join();

test('Arabic copy has no Western digits and every placeholder matches English',()=>{
 for(const [k,v] of text(ar)){
  assert.doesNotMatch(v,/[0-9]/,`${k} must use Arabic-Indic digits or a {placeholder}`);
  assert.doesNotMatch(v,/%/,`${k} must use the Arabic percent sign ٪`);
  if(typeof en[k]==='string')assert.equal(holes(v),holes(en[k]),`${k} placeholders differ`);
 }
});
test('runtime numbers in Arabic come out as Arabic-Indic digits',()=>{
 assert.equal(number('ar',12),'١٢');assert.equal(number('ar',0),'٠');assert.equal(number('en',12),'12');
});
test('counts are written as "label: n / total", never as a number before a plural noun',()=>{
 for(const k of ['stitchProgress','teaProgress','chimeProgress'])assert.match(ar[k],/^[^{]+: \{[a-z]+\} \/ \{total\}$/,k);
 // A count of buttons takes its form from the number (2026-12-24): 8 أزرار, 45 زرّاً, 100 زرّ.
 for(const [n,w] of [[8,'أزرار'],[45,'زرّاً'],[100,'زرّ'],[103,'أزرار']])assert.equal(buttonsWord('ar',n),w);
 // No sum of seconds: a player waited in front of it (2026-12-29).
 for(const s of [ar,en])assert.doesNotMatch(s.activityCooldown,/\{/);
});
test('room locatives carry their own preposition: no kashida joined to the definite article',()=>{
 for(const r of ['kitchen','parlor','studio','bedroom']){assert.ok(ar[r+'In']&&en[r+'In'],r);assert.match(ar[r+'In'],/^في /)}
 assert.doesNotMatch(ar.storyFindRoom,/ـ/);assert.match(ar.storyFindRoom,/^ابحث \{room\}$/);
});
test('every English key has an Arabic form',()=>{
 for(const k of Object.keys(en))assert.ok(k in ar,`missing Arabic for ${k}`);
});
