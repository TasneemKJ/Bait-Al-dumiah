// 2026-12-08 (owner: "assets well placed, no cut-outs"): on Home the dollhouse hovered over the table, because the
// table is a backdrop shader and the house cast nothing on it. The table now darkens just in front of the plinth's
// bottom edge, which is projected from the plinth's own corners. Evidence: studio/play/evidence/2026-12-08-scene-title.png.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const hb = readFileSync(new URL('../src/render/home-backdrop.js', import.meta.url), 'utf8');
const orn = readFileSync(new URL('../src/render/ornaments.js', import.meta.url), 'utf8');
const frame = readFileSync(new URL('../src/render/world-frame.js', import.meta.url), 'utf8');

test('the shadow corners are the walnut plinth corners, so a resized plinth moves its shadow', async () => {
  const { PLINTH_FRONT } = await import('../src/render/home-backdrop.js');
  const m = orn.match(/box\(g,0,(-?[\d.]+),([\d.]+),([\d.]+),([\d.]+),([\d.]+),wood,true\)/);
  assert.ok(m, 'createGarden draws the walnut plinth box');
  const [cy, cz, w, h, d] = m.slice(1).map(Number);
  assert.ok(Math.abs(PLINTH_FRONT.x - w / 2) < 1e-6, 'half width');
  assert.ok(Math.abs(PLINTH_FRONT.y - (cy - h / 2)) < 1e-6, 'bottom face');
  assert.ok(Math.abs(PLINTH_FRONT.z - (cz + d / 2)) < 1e-6, 'front face');
});

test('the corners go through the turned house, and the table darkens along that sloped edge', () => {
  assert.match(hb, /house\.localToWorld\(fl\.set\(-x,y,z\)\)\.project\(camera\)/);
  assert.match(hb, /edge=mix\(plinth\.y,plinth\.w,t\)/);
  assert.match(hb, /return c\*\(1\.-inside\*step\(0\.,below\)\*exp\(-below\/\d+\.\)/);
  assert.match(frame, /atmosphere\.update\([^)]*house:house\?\.root\?\?house\}/);
});
