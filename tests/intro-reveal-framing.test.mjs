// 2026-12-08 (owner: "assets well placed, logical, beautiful"): the reveal's line names the three dolls ("behind these
// walls live three small hearts"), but its camera framed the bedroom: roof filled the screen and the two ground-floor
// dolls sat under the caption (studio/play/evidence/2026-12-08-intro-reveal-before-after.png). The reveal now ends on
// the whole house, a little closer than the approach, so every doll is in frame above the caption.
import test from 'node:test';
import assert from 'node:assert/strict';
import {introKeys,REVEAL_PUSH} from '../src/render/intro-camera.js';
import {houseFraming} from '../src/render/house-framing.js';

for(const [w,h] of [[390,844],[1024,1366],[844,390]])test(`the reveal frames the whole house (${w}x${h})`,()=>{
 const house=houseFraming(w,h,null,{}),reveal=introKeys(w,h)[2];
 assert.deepEqual(reveal.target,house.target,'aimed at the whole house, not one room');
 assert.ok(reveal.zoom>=house.zoom&&reveal.zoom<=house.zoom*1.2,`zoom ${reveal.zoom} vs house ${house.zoom}`);
 assert.ok(REVEAL_PUSH>1,'still a push in from the approach');
});
