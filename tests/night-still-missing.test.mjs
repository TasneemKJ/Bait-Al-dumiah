// 2026-12-08, simulated: with the borrowed thing unfound, the next nights bring no new visitor, and the door
// said an ordinary knock line. It says the thing is still out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');

test('a night with the thing still out says so, in both languages', () => {
  assert.equal([...read('locale-house.js').matchAll(/"nightStill":"[^"]+"/g)].length, 2);
  assert.match(read('cmd-house.js'), /mischief\?\.item\?'nightStill':'nightHint-'\+app\.state\.day%4/);
});
