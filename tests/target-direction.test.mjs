// Blind critics (2026-12-06): holding a story item, the object it fits can be in another room and off screen,
// with no sign of where. The held chip shows an arrow toward it. Pure rule here; the wiring is checked in source.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import {targetDirection} from '../src/story-ui.js';

test('on-screen or unknown targets give no arrow', () => {
  assert.equal(targetDirection({x:200,y:300},400,800), null);
  assert.equal(targetDirection(null,400,800), null);
  assert.equal(targetDirection({x:NaN,y:3},400,800), null);
});
test('an off-screen target gives the side it lies on, the larger overshoot wins', () => {
  assert.equal(targetDirection({x:-80,y:300},400,800), 'left');
  assert.equal(targetDirection({x:520,y:300},400,800), 'right');
  assert.equal(targetDirection({x:200,y:-90},400,800), 'up');
  assert.equal(targetDirection({x:200,y:930},400,800), 'down');
  assert.equal(targetDirection({x:-300,y:-10},400,800), 'left');
});
test('the chip carries the direction and the css draws it, quietly', () => {
  const ui=fs.readFileSync('src/story-ui.js','utf8'), css=fs.readFileSync('src/story.css','utf8');
  assert.match(ui, /dataset\.targetDir/);
  assert.match(css, /data-target-dir/);
  assert.match(css, /prefers-reduced-motion[\s\S]*data-target-dir|data-target-dir[\s\S]*prefers-reduced-motion/);
});
