// The 3D house that does not start. Two of three buyers met the error page at their first open on 28 December 2026 and
// one reload repaired it; the page kept no reason, so nobody could say why. Now the first failure tries once more by
// itself, a second one shows the page, and the reason is kept and can be read on it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {startFailed,started,WHY}=await import('../src/start-trouble.js').catch(()=>({}));
const box=(broken=false)=>{const m=new Map();return {getItem:k=>{if(broken)throw Error('blocked');return m.get(k)??null},
 setItem:(k,v)=>{if(broken)throw Error('blocked');m.set(k,String(v))},removeItem:k=>{if(broken)throw Error('blocked');
  m.delete(k)}}};
// One player: what the browser keeps between reloads, and what was done.
const phone=(broken=false)=>{const did=[],p={did,tries:box(broken),store:box(broken),reload:()=>did.push('reload'),
 show:why=>did.push(why)};return p};
const lost=new Error('Error creating WebGL context.');

test('the first failure tries again by itself, once; the second shows the page with its reason',()=>{
 const p=phone();startFailed(lost,p);assert.deepEqual(p.did,['reload']);
 startFailed(lost,p);startFailed(lost,p);
 assert.deepEqual(p.did,['reload','Error: Error creating WebGL context.','Error: Error creating WebGL context.']);
});
test('a house that started has its one more try back',()=>{
 const p=phone();startFailed(lost,p);started(p.tries);startFailed(lost,p);assert.deepEqual(p.did,['reload','reload']);
});
test('the reason outlives the reload that repaired it',()=>{
 const p=phone();startFailed(lost,p);started(p.tries);assert.match(p.store.getItem(WHY),/Error creating WebGL context/);
});
test('where nothing can be remembered it never reloads by itself, so it cannot go round for ever',()=>{
 const p=phone(true);startFailed(lost,p);assert.deepEqual(p.did,['Error: Error creating WebGL context.']);started(p.tries);
 const none={...phone(),tries:undefined,store:undefined};startFailed('odd',none);assert.deepEqual(none.did,['Error: odd']);
});
test('a long reason is cut, and the game uses all of this',()=>{
 const p=phone(true);startFailed(new Error('x'.repeat(900)),p);assert.ok(p.did[0].length<=160);
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/startFailed\(error,/);assert.match(main,/onReady\(\)\{started\(/);
});
