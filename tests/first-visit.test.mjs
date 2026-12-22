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

// 2026-12-08 (advisor, then a sim probe): after a found teaspoon, a hurried player's night 2 took nothing, because
// every later visit waited for a lived day. Night 2 was night 1 again. Taking no longer waits; losing still does.
test('a hurried night 2 after a found teaspoon brings a new thing, named by its two signs', () => {
  const s = sim.createState(); sim.changeLight(s); wait(s, 10);
  assert.equal(sim.search(s, sim.missing(s).spot).found, true);
  sim.changeLight(s); wait(s, 3); sim.changeLight(s); wait(s, 10);
  const m = sim.missing(s);
  assert.ok(m, 'the visitor came on night 2');
  assert.notEqual(m.item, 'teaspoon');
  assert.equal(m.scope, 'signs');
  sim.changeLight(s); sim.changeLight(s); wait(s, 100);
  assert.equal(sim.missing(s)?.item, m.item, 'hurried days still never lose it');
});
