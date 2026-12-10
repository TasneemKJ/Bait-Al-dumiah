// 2026-12-10 Antigravity animation audit: the sheet popped open in one frame.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
const st = readFileSync(new URL('../src/sheet-settle.js', import.meta.url), 'utf8');
test('the sheet opens through settleIn, which animates and respects reduced motion', () => {
  assert.match(ui, /renderPanel\(\);settleIn\(host\.querySelector\('#sheet'\)\)/);
  assert.match(st, /if\(still\(\)\|\|!d\.animate\)return;/);
  assert.match(st, /prefers-reduced-motion: reduce/);
  assert.match(st, /d\.animate\(phone\?RISE:SETTLE/);
});
