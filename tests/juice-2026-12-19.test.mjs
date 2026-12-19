import test from 'node:test';
import assert from 'node:assert/strict';
import {stitchSnapScale} from '../src/render/sewing-play.js';
import {revealLampDip,revealTremorPx} from '../src/render/world-lighting.js';

test('stitchSnapScale snaps 1.08 -> 1.0 back-out and rests at 1.0',()=>{
 assert.equal(stitchSnapScale(0,false),1.08);
 assert.equal(stitchSnapScale(0.24,false),1);
 assert.equal(stitchSnapScale(1,false),1);
 assert.equal(stitchSnapScale(-0.1,false),1);
 assert.equal(stitchSnapScale(0,true),1);
});

test('revealLampDip and revealTremorPx decay monotonically to 0 and respect reducedMotion',()=>{
 assert.equal(revealTremorPx(0,false),1.5);
 const t1=revealTremorPx(0.1,false),t2=revealTremorPx(0.2,false),t3=revealTremorPx(0.45,false);
 assert.ok(t1>t2&&t2>t3&&t3===0);
 assert.equal(revealTremorPx(0,true),0);
 const d0=revealLampDip(0,false),d1=revealLampDip(0.35,false),d2=revealLampDip(0.7,false);
 assert.ok(d0>d1&&d1>d2&&d2===0);
 assert.equal(revealLampDip(0,true),0);
});
