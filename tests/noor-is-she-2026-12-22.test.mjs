// Noor was "he" in most Arabic lines and "she" in others (three blind players named it, 2026-12-22). She is she.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {strings} from '../src/i18n.js';
// A masculine verb or adjective next to the name, before or after it.
const HE=/(?:^|[\s«])(?:جلس(?: فيها)?|سأل|عاد|يقف|حلم|كفّ|أفسح|ترك(?: له)?|يستطيع|قال|يقول|ينتظر|نام|وقف|بقي)\s+نور(?![ء-ي])|نور\s+(?:نعسان(?!ة)|جائع(?!ة)|صامت(?!ة)|يحلم|ينظر|يسمّي|يترك|يريد|يقول|ينام|ينتظر|يحب|قال |جلس |نام )|نور[^.]*(?:ساعده|دعه|يستريح|تريحه|أرحه)(?![ء-ي])/;
test('every Arabic line on Noor is feminine',()=>{
 for(const [k,v] of Object.entries(strings.ar))if(typeof v==='string')assert.doesNotMatch(v,HE,k);
 for(const bad of ['سأل نور: لماذا','نور نعسان ويريد','نور يحلم بفناء','ترك له نور مكاناً','نور يترك ضوءاً صغيراً','أجب نور بلحن لطيف أو ساعده ليستريح'])assert.match(bad,HE);
 assert.match(strings.ar.noorBio,/^تحلم/);assert.match(strings.ar.noorWish_tea,/جائعة/);
});
test('English says her, never him, for Noor',()=>{
 for(const [k,v] of Object.entries(strings.en))if(/^noor|Noor\b/.test(k)||/\bNoor\b/.test(v))
  assert.doesNotMatch(String(v),/\bNoor\b[^.]*\b(?:he|his|him)\b/i,k);
});
// src/i18n.js is laid over the tables: a line rewritten in its table once never reached the player.
test('no line in a table is hidden by a different one laid over it',async()=>{
 const hidden=[];for(const f of readdirSync(new URL('../src/',import.meta.url)).filter(f=>/^locale-(?!data)/.test(f))){
  const table=(await import('../src/'+f)).default;
  for(const l of ['en','ar'])for(const [k,v] of Object.entries(table[l]))if(strings[l][k]!==v)hidden.push(`${f} ${l} ${k}`)}
 assert.deepEqual(hidden,[]);
});
