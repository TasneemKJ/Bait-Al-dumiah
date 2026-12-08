// Three blind runs on 2026-12-08 (11:39, 11:45, 13:46) stalled at the sewing: "the seam is a thin faint line, hard to
// see". Measured: the guide (0x947989) on the mending patch (0xc5a080) was 1.63:1. Non-text contrast needs 3:1 (WCAG 1.4.11),
// on the patch and on the bare linen, and the line must be wider than the old .010.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/render/sewing-play.js', import.meta.url), 'utf8');
const lum = (h) => [16, 8, 0].map((s) => ((h >> s) & 255) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const guide = Number(src.match(/guideMaterial=new T\.MeshStandardMaterial\(\{color:(0x[0-9a-f]{6})/i)[1]);
const patch = Number(src.match(/CircleGeometry\(\.20,24\),\s*new T\.MeshStandardMaterial\(\{color:(0x[0-9a-f]{6})/i)[1]);
test('the seam guide reads at 3:1 on the mending patch and on the linen', () => {
  assert.ok(ratio(guide, patch) >= 3, `patch ${ratio(guide, patch).toFixed(2)}:1`);
  assert.ok(ratio(guide, 0xf1e1c7) >= 3, `linen ${ratio(guide, 0xf1e1c7).toFixed(2)}:1`);
});
test('the seam guide is wider than the old hairline', () => {
  const w = Number(src.match(/guide\.geometry=strandGeometry\(allPoints\(stitch\.sections\),table\.clothScale,([.\d]+)/)[1]);
  assert.ok(w >= 0.013, `width ${w}`);
});
