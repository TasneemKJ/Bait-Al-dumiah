// Area light from the windows (owner, 2026-12-27: "area light"). The glass of each room's window is a sheet with a size:
// its light falls on the sill, the counter and the floor in front, wide near the glass and fading into the room. It is
// the analytic diffuse light of a rectangle (the four edges' form factor), for at most three windows, each only in the
// room it is in. No texture, no shadow map: three uniform arrays, one shared set for every dressed surface.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {handmade} from '../src/render/surface-noise.js';
import {ROOMS} from '../src/content.js';
import {nightSky,duskGlow} from '../src/render/visual-policy.js';
const W = await import('../src/render/window-light.js');
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

const kitchen = ROOMS.find(r => r.id === 'kitchen');
const windows = W.windowsInWorld();
const kitchenWindow = windows.find(w => w.room === 'kitchen');
const bedroomWindow = windows.find(w => w.room === 'bedroom');

// The numeric integral of max(0, n.w) over the sheet, seen from p, divided by pi: the light a white Lambert floor gets.
function numeric(p, n, win, N = 500) {
 const [c0, c1, , c3] = [0, 1, 2, 3].map(k => win.corners.slice(k * 3, k * 3 + 3));
 const dx = Math.hypot(c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]) / N;
 const dy = Math.hypot(c3[0] - c0[0], c3[1] - c0[1], c3[2] - c0[2]) / N;
 const side = win.side;
 let sum = 0;
 for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
  const u = (i + .5) / N, v = (j + .5) / N;
  const q = [0, 1, 2].map(k => c0[k] + (c1[k] - c0[k]) * u + (c3[k] - c0[k]) * v);
  const d = [0, 1, 2].map(k => q[k] - p[k]), r = Math.hypot(...d);
  const cosP = (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / r;
  const cosW = -(side[0] * d[0] + side[1] * d[1] + side[2] * d[2]) / r;
  if (cosP > 0 && cosW > 0) sum += cosP * cosW / (r * r) * dx * dy;
 }
 return sum / Math.PI;
}

test('a window sheet gives the form factor of its rectangle: the closed form equals the numeric integral', () => {
 const cases = [
  [[-3.85, 1.20, -1.20], [0, 1, 0]],   // the sill's top, just in front of the glass
  [[-3.00, .36, .20], [0, 1, 0]],      // the floor in front of the window
  [[-2.00, .36, 1.00], [0, 1, 0]],     // the floor further into the room
  [[-3.50, 1.60, -1.00], [0, 0, 1]],   // a wall facing the glass
  [[-4.20, 2.40, -.60], [1, 0, 0]],    // a surface turned sideways, seeing the sheet on its slant
  [[2.90, 1.20, -1.00], [0, 1, 0]],    // the bedroom's sill
 ];
 for (const [p, n] of cases) {
  const win = p[0] < 0 ? kitchenWindow : bedroomWindow;
  const closed = W.rectDiffuse(p, n, win.corners), num = numeric(p, n, win);
  assert.ok(Math.abs(closed - num) <= .004 + .01 * num, `${p} ${n}: ${closed} against ${num}`);
 }
});

test('the sheet is one-sided: nothing behind the glass, and light falls off with the distance into the room', () => {
 const behind = W.windowLight([-3.00, .40, -1.90], [0, 1, 0], kitchenWindow);
 assert.equal(behind, 0, 'behind the glass, outside the wall');
 // a floor under a high window is brightest a little way out from the wall (the glass is high above the foot of it)
 const near = W.rectDiffuse([-3.00, .36, -1.10], [0, 1, 0], kitchenWindow.corners);
 const mid = W.rectDiffuse([-3.00, .36, .20], [0, 1, 0], kitchenWindow.corners);
 const far = W.rectDiffuse([-3.00, .36, 1.40], [0, 1, 0], kitchenWindow.corners);
 const sill = W.rectDiffuse([-3.40, 1.43, -1.20], [0, 1, 0], kitchenWindow.corners);
 assert.ok(near > 0 && mid > far && far > 0, `${near} ${mid} ${far}`);
 assert.ok(sill > mid, `the sill under the glass ${sill} gets more than the floor ${mid}`);
});

test('each window lights only the room it is in, never through a wall', () => {
 const inKitchen = [-3.00, .36, .20], nextDoor = [inKitchen[0] + 2.4 * 2, .36, .20]; // the parlor, across the partition
 assert.ok(W.windowLight(inKitchen, [0, 1, 0], kitchenWindow) > 0, 'its own room is lit');
 assert.equal(W.windowLight(nextDoor, [0, 1, 0], kitchenWindow), 0, 'the next room gets none');
 assert.equal(W.windowLight([-3.00, .36, 1.90], [0, 1, 0], kitchenWindow), 0, 'past the open front of the room');
 assert.equal(W.windowLight([-3.00, 3.60, .20], [0, 1, 0], kitchenWindow), 0, 'the room above, through the ceiling');
 const studio = windows.find(w => w.room === 'studio');
 assert.equal(W.windowLight([-3.00, .36, .20], [0, 1, 0], studio), 0, 'the studio window does not reach the kitchen');
 assert.ok(windows.length === 3 && windows.length <= 4, 'at most four windows in the one array');
});

test('off is zero, and the day, dusk and night colours are the sky\'s own for the hour', () => {
 const out = W.windowLookOut();
 W.windowLook(0, 100, false, out);
 assert.ok(out.every(c => c.x === 0 && c.y === 0 && c.z === 0), 'nothing when the shadows are off');
 W.windowLook(0, 40, true, out);
 const day = out[0].clone();
 assert.ok(day.x > 0 && day.y > 0 && day.z > 0, 'lit by day');
 assert.ok(Math.abs(day.z / day.x - W.DAY_TOP[2] / W.DAY_TOP[0]) < .02, 'a low sun, warm');
 W.windowLook(1, 180, true, out);
 const night = out[0].clone(), sky = nightSky().top;
 assert.ok(night.z > 0 && night.z > night.x, 'a cool night sheet');
 assert.ok(Math.abs(night.z / night.x - sky[2] / sky[0]) < .02, 'the night sky top colour');
 const day2 = day;
 const strength = v => v.x + v.y + v.z;
 assert.ok(strength(night) < strength(day2) / 2, 'the night sheet is faint, under half the day one');
 assert.ok(strength(night) > 0, 'but it is there');
 W.windowLook(0, 96 + 14, true, out);
 const dusk = out[0].clone();
 assert.ok(duskGlow(110) > .99 && dusk.x / dusk.z > day2.x / day2.z + .3, 'at golden hour the sheet turns amber');
});

test('one shared set of uniforms, written in place, and every dressed surface reads the same one', () => {
 const U = W.WINDOW_UNIFORMS;
 for (const k of ['wlCorner', 'wlLo', 'wlHi', 'wlSide', 'wlTint']) assert.ok(U[k], k);
 const before = U.wlTint.value;
 W.windowLook(.5, 60, true, U.wlTint.value);
 assert.equal(U.wlTint.value, before, 'the same array is rewritten, not made again');
 const root = new T.Group();
 const m1 = new T.MeshStandardMaterial({vertexColors: true, roughness: .82});
 const m2 = new T.MeshStandardMaterial({vertexColors: true, roughness: .82});
 root.add(new T.Mesh(new T.BoxGeometry(), m1), new T.Mesh(new T.BoxGeometry(), m2));
 handmade(root);
 const s1 = {uniforms: {}, vertexShader: '#include <common>\n#include <project_vertex>',
  fragmentShader: '#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>\n#include <aomap_fragment>'};
 m1.onBeforeCompile(s1);
 assert.equal(s1.uniforms.wlTint, U.wlTint, 'a dressed surface gets the shared array, not a copy');
 assert.equal(s1.uniforms.wlCorner, U.wlCorner);
});

test('the term is appended to the lights chunk, with no texture: three arrays and a loop of four edges', () => {
 const end = T.ShaderChunk.lights_fragment_end, pars = T.ShaderChunk.lights_pars_begin;
 assert.match(end, /#include <lights_fragment_end>|RE_IndirectDiffuse/, 'the original chunk is kept');
 assert.match(end, /wlForm\(/, 'the window term is added at the end of the lights');
 assert.match(end, /reflectedLight\.directDiffuse\s*\+=/);
 assert.doesNotMatch(end.slice(end.lastIndexOf('wlForm(')), /sampler/, 'no sampler in the term');
 assert.match(end, /all\(greaterThanEqual\(wlP,wlLo\[w\]\)\)&&all\(lessThanEqual\(wlP,wlHi\[w\]\)\)/, 'the box test as in the reference');
 assert.match(pars, /uniform vec3 wlCorner\[12\]/);
 assert.match(pars, /uniform vec3 wlTint\[3\]/);
 assert.match(pars, /float wlForm\(vec3 p,vec3 n,int w\)/);
 const again = T.ShaderChunk.lights_fragment_end;
 assert.equal(again.split('wlForm(vec3').length - 1, 0, 'no double declaration in the end chunk');
 assert.equal(pars.split('float wlForm(vec3').length - 1, 1, 'declared once');
});

test('the windows are where house.js builds them, and the house frame is the one it sets', () => {
 const house = read('src/render/house.js');
 assert.match(house, /root\.position\.y=\.26/);
 assert.match(house, /window\(p,-1\.45,1\.15,/);
 assert.match(house, /window\(p,-1\.35,1\.30,/);
 assert.match(house, /window\(p,\.5,1\.23,/);
 assert.match(house, /arch\(p,x,y\+\.085,-1\.53,\.87,1\.47,glass,\.025\)/, 'the glass: 0.87 wide, 1.47 high, at -1.53');
 assert.equal(kitchenWindow.corners[3].toFixed(3), (kitchen.x - 1.45 - .435).toFixed(3));
});

test('the sheet is in the day and night pass only where the game shows it: the shadows setting, not a new one', () => {
 assert.match(read('src/render/world-lighting.js'), /windowLook\(nightMix,state\.clock,renderer\.shadowMap\?\.enabled/);
 assert.match(read('src/render/surface-noise.js'), /WINDOW_UNIFORMS/);
});

test('beside the glass the light is held back, so a sill or a curtain is never burnt white; the far floor keeps its light', () => {
 const day = c => c * W.DAY_GAIN * Math.max(...W.WINDOWS.map(w => w.day)) * .94;
 assert.ok(day(W.softNear(.5)) < 3.6, 'the brightest a white sill can get');
 assert.ok(W.softNear(.01) > .0094, 'the floor far from the glass keeps 94 percent');
 let last = 0; for (let f = .005; f <= .5; f += .005) { assert.ok(W.softNear(f) > last, 'nearer is brighter'); last = W.softNear(f); }
 assert.match(T.ShaderChunk.lights_pars_begin, /return f1\/\(1\.\+6\.\*f1\);/, 'the same curve in the shader');
});

test('daylight is warm: a low sun, not the pale sky, which came out blue on pale paint', () => {
 for (const c of [W.DAY_TOP, W.SUNSET]) assert.ok(c[2] / c[0] < .45 && c[1] / c[0] < .7 && c[1] > c[2], c.join());
});
