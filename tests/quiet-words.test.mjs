// 2026-12-08, owner: no cringe or over-explaining. No line announces a doll's feeling or adds a filler tail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const src = new URL('../src/', import.meta.url);
const copy = readdirSync(src).filter((f) => f.startsWith('locale')).map((f) => readFileSync(new URL(f, src), 'utf8')).join('\n');

test('found, finished and restored lines say what happened and stop', () => {
  for (const re of [/فابتهج/, /and \w+ brightens/, /خياطة جميلة نصنعها/, /another seam to sew/, /وما زال للشاي مكان/, /room for tea\./, /عنايتك الحانية/, /small kindnesses live here/, /قلب فضولي/, /Curious heart/, /ما أجمل هذا الصنيع/, /Beautifully done/]) assert.doesNotMatch(copy, re);
});
