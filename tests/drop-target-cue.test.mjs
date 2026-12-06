import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as sim from '../src/simulation.js';
import {STORY_CHAPTERS,INTERACTIVE_PROPS} from '../src/content.js';
import {dropTargetCue,dropTargetsFor} from '../src/render/drop-target-cue.js';

const KEYS=INTERACTIVE_PROPS.map(p=>'prop:'+p.id);

test('a valid drop target glows softly and pulses while an item is held', () => {
  const targets=[{key:'prop:sewing-machine',accepts:'red-thread'}];
  const a=dropTargetCue('red-thread',targets,0), b=dropTargetCue('red-thread',targets,700);
  assert.equal(a.length,1); assert.equal(a[0].key,'prop:sewing-machine'); assert.equal(a[0].visible,true);
  assert.ok(a[0].opacity>0&&a[0].opacity<=0.5,'soft opacity'); assert.ok(b[0].opacity>0);
  assert.notEqual(a[0].opacity,b[0].opacity);
});

test('invalid targets show nothing, and nothing shows when no item is held', () => {
  assert.deepEqual(dropTargetCue('red-thread',[{key:'prop:mint-tin',accepts:null},
    {key:'prop:moon-bed',accepts:'mended-bear'}],0),[]);
  assert.deepEqual(dropTargetCue(null,[{key:'prop:sewing-machine',accepts:'red-thread'}],0),[]);
  assert.deepEqual(dropTargetCue(undefined,[],0),[]);
});

test('the cued object is the one the story takes the held item on, at every held step', () => {
  let checked=0;
  STORY_CHAPTERS.forEach((chapter,ci)=>{
    chapter.steps.forEach((step,si)=>{
      if(si===0||!chapter.steps[si-1].gives)return;
      const s=sim.createState(); s.story.chapter=ci; s.story.step=si;
      const status=sim.storyStatus(s), next='prop:'+status.next.object;
      const cued=dropTargetCue(status.held,dropTargetsFor(status,KEYS),0).map(c=>c.key);
      assert.deepEqual(cued,[next],`chapter ${chapter.id} step ${si}`);
      // The drop the cue points at is not refused as "not here"; every other object is.
      const ok=sim.createState(); ok.story.chapter=ci; ok.story.step=si;
      const res=sim.interactStory(ok,next);
      assert.notEqual(res.reason,'storyNotHere',`${next} accepts the held ${status.held}`);
      const other=KEYS.find(k=>k!==next);
      const bad=sim.createState(); bad.story.chapter=ci; bad.story.step=si;
      assert.equal(sim.interactStory(bad,other).reason,'storyNotHere');
      checked++;
    });
  });
  assert.ok(checked>=5,'walked the held steps of every chapter');
});

test('the object scene draws the cue on its targets, quiet and in the grab-cue palette', () => {
  const src=fs.readFileSync(new URL('../src/render/drop-target-cue.js',import.meta.url),'utf8');
  const code=src.replace(/\/\/.*$/gm,'');
  assert.match(src,/0xf3dfae/); assert.doesNotMatch(code,/Sprite|sparkle|text/i);
  assert.match(code,/reducedMotion/);
  const wired=fs.readFileSync(new URL('../src/render/object-interactions.js',import.meta.url),'utf8');
  assert.match(wired,/from '\.\/drop-target-cue\.js'/);
  assert.match(wired,/buildDropTargetCue\(T,root\)/);
  assert.match(wired,/updateDropTargetCue\(dropCue,state,targets,hideGuides\)/);
});
