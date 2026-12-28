// The home harness runs main.js with its names supplied, so a missing import passed 976 tests and would have thrown at the
// first touch with a thing in the hand (2026-12-24). The linter knows; the suite now asks it.
import test from 'node:test';import assert from 'node:assert/strict';import {ESLint} from 'eslint';
test('no module uses a name it does not have',async()=>{
 const found=(await new ESLint().lintFiles(['src'])).flatMap(f=>f.messages.map(m=>`${f.filePath.split('/').pop()}:${m.line} ${m.message}`));
 assert.deepEqual(found,[]);
});
