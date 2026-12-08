// 2026-12-08 blind play: night 2 repeated night 1. A new player presses for night straight away, so the visitor,
// who waited for a whole minute of day, never came. The first visit now comes a few seconds after dark.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';

const wait = (s, n) => { for (let i = 0; i < n; i++) sim.step(s, 1); };

test('the first night met brings the visitor even on a hurried day, and costs nothing', () => {
  const s = sim.createState(); sim.changeLight(s);
  wait(s, 4); assert.equal(sim.missing(s), null);
  wait(s, 6); assert.equal(sim.missing(s)?.item, 'teaspoon');
  sim.changeLight(s); sim.changeLight(s); wait(s, 12);
  assert.equal(sim.missing(s)?.item, 'teaspoon', 'hurried nights never lose it');
});
