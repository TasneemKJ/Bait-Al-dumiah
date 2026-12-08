import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Phone play 2026-12-08: the notice sat exactly on the greet-visitor button (216-260 against 220-260).
test('a phone notice moves below the greet-visitor button', () => {
  const css = readFileSync(new URL('../src/hud.css', import.meta.url), 'utf8');
  assert.match(css, /@media\(max-width:680px\)\{#app:has\(\.visitor-hint:not\(\[hidden\]\)\) #toast\{top:270px\}\}/);
});
