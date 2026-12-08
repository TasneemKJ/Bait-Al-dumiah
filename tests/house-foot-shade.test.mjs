// 2026-12-08 (owner: "assets well placed, nothing floating"): in the intro and in play the house hung in the pale room,
// because phones draw no shadow map and the key light throws the map's shade behind the house. A soft-mask blob
// (SHADOWS.md recipe "Give a new object a shadow") now lies under the plinth and the courtyard slab on every tier,
// and fades out on Home, where the table draws its own contact.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const atmo = readFileSync(new URL('../src/render/atmosphere.js', import.meta.url), 'utf8');
const hb = readFileSync(new URL('../src/render/home-backdrop.js', import.meta.url), 'utf8');

const num = (src, re) => Number(src.match(re)?.[1]);

test('a foot shade covers the plinth and the courtyard slab, a hair above the floor', () => {
  const m = atmo.match(/export const FOOT_SHADE=\{width:([\d.]+),depth:([\d.]+),z:([-\d.]+),y:([-\d.]+),color:(0x[0-9a-f]+),opacity:([\d.]+),inner:\[([\d.]+),([\d.]+)\]\}/);
  assert.ok(m, 'FOOT_SHADE exists in atmosphere.js');
  const [w, d, z, y, , op, iw, id] = m.slice(1).map((v, i) => (i === 4 ? v : Number(v)));
  const px = num(hb, /PLINTH_FRONT=\{x:([\d.]+)/), pz = num(hb, /PLINTH_FRONT=\{x:[\d.]+,y:[-\d.]+,z:([\d.]+)/);
  const slabFront = num(hb, /PORCH_FRONT=\{x:[\d.]+,y:[-\d.]+,z:([\d.]+)/);
  const back = pz - 5.0; // the plinth is 5.0 deep (ornaments.js createGarden)
  // the solid core spans the whole footprint
  assert.ok(w * iw >= 2 * px - 0.5, `core width ${w * iw} vs plinth ${2 * px}`);
  assert.ok(z + (d * id) / 2 >= slabFront - 0.3, 'core reaches the slab front');
  assert.ok(z - (d * id) / 2 <= back + 0.3, 'core reaches the plinth back');
  assert.ok(y > -0.7 && y < -0.68, 'a hair above the floor at -.70');
  assert.ok(op >= 0.17 && op <= 0.35, 'opacity inside the recipe range');
  assert.match(m[5], /^0x(422535|453041)$/, 'the recipe plum');
});

test('the foot shade is created for the house and fades on Home', () => {
  assert.match(atmo, /if\(home\.house&&!footShade\)footShade=houseFootShade\(home\.house\)/);
  assert.match(atmo, /footShade\.material\.opacity=FOOT_SHADE\.opacity\*\(1-room\)/);
  assert.match(atmo, /depthWrite:false/);
});
