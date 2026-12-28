// Low Power Mode holds a page to 30 frames a second on purpose (https://bugs.webkit.org/show_bug.cgi?id=215745).
// That is not a slow phone: the picture keeps its sharpness and its lens. A phone that is really slow still steps down.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pixelGovernor,lensKeeper} from '../src/render/visual-policy.js';

const TICK=1/60;
// A phone: the pace it is held to, and how long a frame takes at a sharpness. Frames land on the screen's own ticks,
// so a slow phone too can stand at exactly 30. What was drawn last is still being worked on for `lag` frames.
function phone({pace=60,work,lag=3}){
 const p={pace,work,time:0,still:0,longest:0,r:3,low:3,lens:true,frames:[]},g=pixelGovernor(),keep=lensKeeper();
 let undrawn=0,drawn=3;
 p.play=seconds=>{for(let t=0;t<seconds;){
  const busy=undrawn<lag?p.work(drawn):0,dt=Math.max(1/p.pace,Math.ceil(busy/TICK-1e-6)*TICK);
  p.r=g.ratio(3,dt);p.lens=keep('high',p.r,3);p.low=Math.min(p.low,p.r);t+=dt;p.time+=dt;p.frames.push(dt);
  if(g.resting?.()){undrawn++;p.still+=dt;p.longest=Math.max(p.longest,undrawn)}else{undrawn=0;drawn=p.r}}
 return p};
 return p;
}
const quick=()=>.010,dots=(ms,r)=>ms/1000*r*r/9;

test('a phone held at 30 keeps its sharpness and its lens, and the picture hardly ever stands still',()=>{
 const p=phone({pace:30,work:quick}).play(600);
 assert.equal(p.low,3,`sharpness fell to ${p.low}`);assert.equal(p.lens,true);
 assert.ok(p.longest<=8,`${p.longest} frames still in a row`);assert.ok(p.still<1.5,`${p.still}s still in ten minutes`);
});
// Seen on a real chip, 28 December: left idle for half of each frame it slows itself down, and the same drawing takes
// twice as long. Less sharpness then makes it slower still, not smoother.
test('a chip that slows itself down while the pace is held never chases the picture into blur',()=>{
 const g=pixelGovernor(),keep=lensKeeper();let low=3,lens=true;
 for(let i=0,t=0;t<900;i++){const dt=t<20?1/30:.036+.010*Math.sin(t/7);t+=dt;
  const still=g.resting(),r=g.ratio(3,still?1/30:dt);low=Math.min(low,r);lens=keep('high',r,3)}
 assert.equal(low,2);assert.equal(lens,true);
});
test('a short frame right after the question is not the end of the hold',()=>{
 const g=pixelGovernor();let asked=0,was=false;
 for(let t=0;t<170;){const after=was&&!g.resting(),dt=after?.0167:1/30;was=g.resting();t+=dt;g.ratio(3,dt);
  if(g.resting()&&!was)asked++}
 assert.equal(asked,1);
});
test('a chip already slowed when play begins is asked too',()=>{
 const g=pixelGovernor(),keep=lensKeeper();let low=3,lens=true;
 for(let t=0;t<300;){const dt=g.resting()?1/30:.045;t+=dt;const r=g.ratio(3,dt);low=Math.min(low,r);lens=keep('high',r,3)}
 assert.equal(low,2);assert.equal(lens,true);
});
test('frames that stay slow with nothing to draw are no held pace: the old rule stands',()=>{
 const g=pixelGovernor();let r=3;for(let t=0;t<40;t+=.05)r=g.ratio(3,.05);assert.equal(r,1);
});
test('held at 30 and far too weak for it: below 21 frames a second the picture gives way further',()=>{
 const p=phone({pace:30,work:r=>dots(110,r)}).play(90);
 assert.ok(p.r<2&&p.r>=1.5,`settled at ${p.r}`);
});
test('Low Power Mode switched on and off in the middle of play changes nothing',()=>{
 const p=phone({work:quick}).play(20);
 for(let i=0;i<3;i++){p.pace=30;p.play(40);p.pace=60;p.play(40)}
 assert.equal(p.low,3);assert.equal(p.lens,true);
});
test('a slow phone that stands at exactly 30 is still slow: it steps down until it is smooth',()=>{
 const p=phone({work:r=>dots(24,r)}).play(60);
 assert.ok(p.r<=2.5&&p.r>=2,`settled at ${p.r}`);
 assert.ok(p.frames.slice(-60).every(dt=>dt<.0175),'and runs at 60 again');
});
test('held at 30 and too slow even for that: it steps down to what 30 can carry, no further',()=>{
 const p=phone({pace:30,work:r=>dots(45,r)}).play(60);
 assert.ok(p.r<=2.5&&p.r>=2.25,`settled at ${p.r}`);
});
test('softened at 60, then held at 30: there is time for the full picture again',()=>{
 const p=phone({work:r=>dots(24,r)}).play(60);assert.ok(p.r<3);
 p.pace=30;p.play(120);assert.equal(p.r,3);
});
test('when Low Power Mode ends, a phone too slow for full sharpness is found out within a few minutes',()=>{
 const p=phone({pace:30,work:r=>dots(24,r)}).play(60);assert.equal(p.r,3);
 p.pace=60;p.play(240);assert.ok(p.r<3,'it would stay at 30 for no reason');
});
test('when the hold ends, a phone that only misses a frame now and then keeps its sharpness',()=>{
 const g=pixelGovernor();let low=3;
 for(let i=0,t=0;t<900;i++){const held=t<60,dt=held?1/30:i%10===0&&!g.resting()?1/30:1/60;t+=dt;low=Math.min(low,g.ratio(3,dt))}
 assert.equal(low,3);
});
test('after a share picture the next frame is drawn even while the drawing rests',()=>{
 const text=readFileSync(new URL('../src/render/world-picture.js',import.meta.url),'utf8');
 assert.match(text,/finally\{[^}]*st\.resized=true/,'the night picture would stay on the screen');
});
