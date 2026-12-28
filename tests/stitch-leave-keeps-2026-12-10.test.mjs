import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {fillStitch} from './tea-test-helpers.mjs';
import {readFileSync} from 'node:fs';
// 2026-12-10 blind run (studio/play/2026-12-10-03-18-blind-drive.md): both seams of Nour's bear sewn (2/2), a tap below
// the table missed the cloth, «اترك القماش» left the work, and the machine began again at 0/2 with the goal unmoved.
function sewnBear(){
 const s=sim.createState();sim.interactStory(s,'prop:mint-tin','red');sim.interactStory(s,'prop:sewing-machine');
 fillStitch(s);assert.equal(sim.stitchStatus(s).ready,true);return s;
}
test('leaving a ready seam finishes it and the story moves on',()=>{
 const s=sewnBear();const r=sim.finishReadyStitch(s);assert.equal(r?.ok,true);
 sim.endActivity(s);assert.equal(sim.storyStatus(s).held,'mended-bear');
});
test('leaving an unfinished seam changes nothing',()=>{
 const s=sim.createState();sim.interactStory(s,'prop:mint-tin','red');sim.interactStory(s,'prop:sewing-machine');
 assert.equal(sim.finishReadyStitch(s),null);sim.endActivity(s);assert.equal(sim.storyStatus(s).held,'red-thread');
});
test('a finished seam is not finished twice',()=>{
 const s=sewnBear();sim.finishStitch(s);assert.equal(sim.finishReadyStitch(s),null);
});
test('the leave button goes through finishReadyStitch',()=>{
 assert.match(readFileSync(new URL('../src/cmd-activities.js',import.meta.url),'utf8'),/'stitch-exit':app=>\{\s*const result=sim\.finishReadyStitch/);
});
