// The first five minutes, played blind on a new save, one round after another (2026-12-28).
// Each test is one moment a stranger waited, got lost or did not know what to do. The lists: studio/play/evidence/2026-12-28-first-five.
import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import * as sim from '../src/simulation.js';import {translate} from '../src/i18n.js';
import {createTeaTable} from '../src/render/tea-table.js';import {teaView,teaViewKey} from '../src/tea-ui.js';
import {TEA_TABLE} from '../src/content.js';import {textureCanvas} from './helpers/render-node.mjs';

function table(t){textureCanvas(t);const s=sim.createState();sim.beginActivity(s,'tea');const v=createTeaTable(new T.Group());v.update(s);
 return {s,cups:s.activities.active.cups,v,get:(i,n)=>v.root.getObjectByName('tea-cup-'+i).getObjectByName(n)}}
const top=(o,h)=>o.position.y+h;

test('round 21: the gold line of a good cup is never under its tea',t=>{
 const {s,cups,v,get}=table(t);
 for(const off of [-.06,0,.06]){cups[0].fill=cups[0].target+off;v.update(s);
  assert.ok(sim.teaStatus(s).cups[0].ready);
  assert.ok(get(0,'tea-target-band').position.y>=top(get(0,'tea-liquid-surface'),.004)-1e-9,`${off}: the tea hides the line`)}
});
test('round 21: a cup poured past its line stands at the rim and runs down its side; a good one does not',t=>{
 const {s,cups,v,get}=table(t);cups[0].fill=cups[0].target+.2;cups[1].fill=cups[1].target;v.update(s);
 assert.equal(get(0,'tea-over-the-rim').visible,true);assert.equal(get(1,'tea-over-the-rim').visible,false);
 assert.ok(top(get(0,'tea-liquid-surface'),.004)>TEA_TABLE.cupHeight-.03,'the tea is at the rim');
 cups[0].fill=0;v.update(s);assert.equal(get(0,'tea-over-the-rim').visible,false,'an emptied cup is wiped');
});
test('round 21: the tea climbs to the rim without a jump',t=>{
 const {s,cups,v,get}=table(t);let last=null;
 for(let f=0;f<=1.2;f+=.005){cups[0].fill=f;v.update(s);const y=get(0,'tea-liquid-surface').position.y;
  if(last!==null)assert.ok(y>=last-1e-9&&y-last<.012,`at ${f.toFixed(3)}: ${last} to ${y}`);last=y}
});
test('round 21: after each pour the strip says how that cup stands',()=>{
 for(const locale of ['ar','en']){
  const s=sim.createState();s.settings.locale=locale;sim.beginActivity(s,'tea');const c=s.activities.active.cups,t=k=>translate(locale,k);
  const says=()=>teaView(s,sim.teaStatus(s)).shortInstructions;
  assert.equal(says(),t('teaPointerShort'));
  c[0].fill=.3;assert.equal(says(),t('teaMoreShort'));
  s.activities.active.pressed=true;assert.equal(says(),t('teaPointerShort'),'while the finger pours the rule stays');s.activities.active.pressed=false;
  c[0].fill=c[0].target;assert.equal(says(),t('teaNextShort'));
  c[1].fill=1.1;assert.equal(says(),t('teaEmptyShort'));
  c[1].fill=c[1].target;assert.equal(says(),t('teaReadyShort'));
  for(const k of ['teaMoreShort','teaNextShort'])assert.notEqual(t(k),k)}
});
test('round 21: the strip is written again when the finger lifts, not only when a cup changes',()=>{
 const s=sim.createState();sim.beginActivity(s,'tea');s.activities.active.cups[0].fill=.3;
 const key=()=>teaViewKey(s,sim.teaStatus(s),'pointer',null);
 s.activities.active.pressed=true;const held=key();s.activities.active.pressed=false;assert.notEqual(key(),held);
});
