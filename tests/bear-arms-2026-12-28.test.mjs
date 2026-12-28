// The bear's arms meet its body at the shoulder (2026-12-28 collision pass, studio/collisions-2026-12-28.md).
// The body is an ellipsoid (story-props.js bearBody); each arm is a smaller ellipsoid at x = ±0.10 times a factor.
// The gap is measured on the arm's inner edge, height by height, against the body's width at that height.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('the bear arms touch the body at the top of the shoulder (gap under .005)', ()=>{
 const src=readFileSync(new URL('../src/render/story-props.js',import.meta.url),'utf8');
 const m=src.match(/ball\(bear,x\*([\d.]+),\.19,\.01,\.038,\.075,\.04,cloth\)/);
 assert.ok(m,'the arm ball is found in bearBody');
 const centre=.10*Number(m[1]);
 const bodyHalf=y=>.115*Math.sqrt(Math.max(0,1-((y-.16)/.15)**2));
 const armInner=y=>centre-.038*Math.sqrt(Math.max(0,1-((y-.19)/.075)**2));
 let worst=-Infinity,at=0;
 for(let y=.12;y<=.26;y+=.005){const gap=armInner(y)-bodyHalf(y);if(gap>worst){worst=gap;at=y}}
 assert.ok(worst<.005,`gap ${worst.toFixed(4)} at height ${at.toFixed(3)}`);
});
