import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const CANONICAL = [
  'STYLE', 'CHARACTERS', 'OBJECTS', 'WORLD', 'STORY',
  'ANIMATION', 'ATMOSPHERE', 'MOTION', 'LIGHTS', 'SHADOWS', 'UI', 'SOUND',
  'LANGUAGE', 'PIPELINE', 'RECIPES',
];
const TAG = /<!--\s*check:\s*(\S+)\s*::\s*([\s\S]*?)\s*-->/g;

for (const name of CANONICAL) {
  const doc = `docs/${name}.md`;
  test(`${doc} exists, is locked, and every checked fact matches source`, () => {
    assert.ok(existsSync(doc), `${doc} missing`);
    const md = readFileSync(doc, 'utf8');
    const top = md.split('\n').slice(0, 15).join('\n');
    assert.match(top, /^Locked:\s*v\d+(?:\.\d+)?\s*·\s*\d{4}-\d{2}-\d{2}\s*·\s*changes need the owner/m);
    assert.match(md, /^## Changelog\s*$/m);
    const bad = [];
    for (const [, file, snippet] of md.matchAll(TAG)) {
      if (!existsSync(file) || !readFileSync(file, 'utf8').includes(snippet)) {
        bad.push(`${file} :: ${snippet.slice(0, 80)}`);
      }
    }
    assert.deepEqual(bad, []);
  });
}
