import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import {grabCue,showGrabCue} from '../src/render/grab-cue.js';
test('a new player sees a pulsing ring on the needle grip', () => {
  const a = grabCue(false, 0, 0), b = grabCue(false, 0, 700);
  assert.equal(a.visible, true); assert.ok(a.opacity > 0 && b.opacity > 0); assert.notEqual(a.scale, b.scale);
});
test('it stops for good at the first grab, and once a section is sewn', () => {
  assert.equal(grabCue(true, 0, 0).visible, false); assert.equal(grabCue(false, 1, 0).visible, false);
});
test('the sewing scene wires it to the needle and remembers the first grab', () => {
  const src = fs.readFileSync(new URL('../src/render/sewing-play.js', import.meta.url), 'utf8');
  assert.match(src, /showGrabCue\(cueObj,stitch\)/); assert.match(src, /buildGrabCue\(T,needle/);
});
test('showGrabCue remembers the first grab', () => {
  const ring = { visible: false, scale: { setScalar() {} } }, c = { ring, mat: { opacity: 0 }, grabbed: false };
  showGrabCue(c, { pressed: false, completedSections: 0 }, 0); assert.equal(ring.visible, true);
  showGrabCue(c, { pressed: true, completedSections: 0 }, 0);
  showGrabCue(c, { pressed: false, completedSections: 0 }, 500); assert.equal(ring.visible, false);
});
