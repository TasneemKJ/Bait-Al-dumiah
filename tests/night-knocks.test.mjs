// 2026-12-08 blind play: night 2 said night 1's line word for word. The door now differs from night to night.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const house = readFileSync(new URL('../src/locale-house.js', import.meta.url), 'utf8');
const cmd = readFileSync(new URL('../src/cmd-house.js', import.meta.url), 'utf8');

test('four nights, four different knocks, in both languages', () => {
  for (let n = 0; n < 4; n++) {
    const lines = [...house.matchAll(new RegExp(`"nightHint-${n}":"([^"]+)"`, 'g'))].map((m) => m[1]);
    assert.equal(lines.length, 2, `night ${n}`);
  }
  assert.equal(new Set([...house.matchAll(/"nightHint-\d":"([^"]+)"/g)].map((m) => m[1])).size, 8);
  assert.match(cmd, /app\.ui\.t\('nightHint-'\+app\.state\.day%4\)/);
});
