import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
// Seen on 28 December: with Larger text on, the writing at the three work tables stayed at 12.5 and 9.5 points.
test('larger text reaches the writing at the three work tables',()=>{
 const rule=read('src/accessibility.css').match(/\.large-text :is\(([^)]*)\)\{zoom:1\.25\}/);assert.ok(rule,'the rule');
 for(const t of ['tea','stitch','chime']){const view=read(`src/${t}-view.js`);
  for(const part of ['progress','work-','exit']){assert.ok(rule[1].split(',').some(s=>s.startsWith(`.${t}-${part}`)),`${t} ${part}`);
   assert.ok(view.includes(`${t}-${part}`),`${t}-${part} is in the view`)}}
});
// Seen the same day on an iPad: the paper of a thing looked at lay over the zoom button.
test('the zoom buttons step aside while the paper of a thing is up, as on a phone',()=>{
 assert.match(read('src/quiet.css'),/#ui:has\(\.object-ribbon\) \.camera-tools\{visibility:hidden\}/);
});
