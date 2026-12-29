// "Why the game looks pixilated on my phone" (owner, 29 December 2026, with a picture: one drawn dot on 3 x 3 dots of the
// screen, the lowest sharpness there was, kept from an earlier start). Their yes: on a phone never under 1.5, what was
// kept before is forgotten once, and a sharper picture is tried again sooner. And the thing in the hand can be read.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {detail,pixelGovernor,lensKeeper,PIXEL_FLOOR,PHONE_FLOOR} from '../src/render/visual-policy.js';
import {createSharpness,SHARPNESS_KEY} from '../src/sharpness.js';

// The governor's own rules, tried with a floor under the top: the first one, of the morning.
const FLOOR=1.5;
const run=(g,max,dt,seconds)=>{let r=g.ratio(max,dt);for(let s=0;s<seconds;s+=dt)r=g.ratio(max,dt);return r};
test('a phone never draws under its floor, however slow; a tablet keeps the old floor, and the player\'s own Low stays',()=>{
 assert.equal(PHONE_FLOOR,3,'every dot, since the owner\'s "Yes" of the same day');
 assert.equal(detail(390,844,'auto',3).floor,PHONE_FLOOR);assert.equal(detail(844,390,'auto',3).floor,PHONE_FLOOR);
 assert.equal(detail(390,844,'high',3).floor,PHONE_FLOOR,'High on a phone too');
 assert.equal(detail(1024,1366,'auto',2).floor,PIXEL_FLOOR);assert.equal(detail(390,844,'low',3).floor,PIXEL_FLOOR);
 const g=pixelGovernor({floor:FLOOR});assert.equal(run(g,2,.06,120),1.5);
 assert.equal(run(pixelGovernor({floor:FLOOR}),1.25,.06,60),1.25,'a screen that cannot show more is drawn as it is');
 assert.equal(run(pixelGovernor({floor:FLOOR,start:1}),2,1/60,1),2,'an older, lower value is no value');
});
test('a phone still slow at its floor gives up the soft background instead, one that is quick there keeps it',()=>{
 const g=pixelGovernor({floor:FLOOR}),keep=lensKeeper();let fine=true;
 for(let t=0;t<60;t+=.06)fine=keep('auto',g.ratio(2,.06),2,g.spent());assert.equal(fine,false);
 const h=pixelGovernor({floor:FLOOR}),kept=lensKeeper();let r=2,soft=true;
 for(let t=0;t<120;){const dt=r>1.5?.026:1/60;t+=dt;r=h.ratio(2,dt);soft=kept('auto',r,2,h.spent())}
 assert.equal(h.spent(),false);assert.equal(soft,true);
});
test('a phone that began soft is sharp again within a minute and a quarter of smooth play',()=>{
 const kept=[],g=pixelGovernor({floor:FLOOR,start:1.5,keep:v=>kept.push(v)});
 assert.equal(run(g,2,1/60,40),1.5,'not while the first things are touched');
 assert.equal(run(g,2,1/60,35),2);run(g,2,1/60,12);assert.equal(kept.at(-1),2);
});
test('the frame asks for the floor of the device it runs on',()=>{
 const frame=readFileSync(new URL('../src/render/world-frame.js',import.meta.url),'utf8');
 assert.match(frame,/pixelGovernor\(\{floor:budget\.floor,/);assert.match(frame,/keepLens\([^)]*st\.pixels\.spent\(\)\)/);
});
test('what was kept before this version is forgotten once',()=>{
 const old='bait-al-dumiah.sharpness',data=new Map([[old,'{"light":1}']]);
 const store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const s=createSharpness(store);assert.notEqual(SHARPNESS_KEY,old);assert.equal(s.recall('light'),null);assert.equal(data.has(old),false);
 s.remember('light',1.75);assert.equal(createSharpness(store).recall('light'),1.75,'and the new one is kept');
});
// The picture showed #eee0d4 under pale words: the general button colour for a finger or a pointer, which a phone keeps
// after the touch. Every rule for such a button must lose to the thing's own night paper.
test('at night the paper of the thing in the hand stays dark under the finger, so its pale words can be read',()=>{
 const css=['styles','story','quiet','hud','gameplay'].map(f=>readFileSync(new URL(`../src/${f}.css`,import.meta.url),'utf8')).join('\n');
 const own=css.match(/\.night \.held-item:hover:not\(:disabled\)\{background:(#[0-9a-f]+)\}/);assert.ok(own,'its own colour under the finger');
 const night=css.match(/\.night \.held-item,\.night \.scene-response\{background:(#[0-9a-f]+)/)[1];assert.equal(own[1],night);
});
// Found by a reader before the upload: a phone that begins at its floor in Low Power Mode is asked too, once.
test('a healthy phone that begins at its floor in Low Power Mode keeps the soft background; a slow one is asked only once',()=>{
 const g=pixelGovernor({floor:FLOOR,start:1.5}),keep=lensKeeper();let fine=true;
 for(let t=0;t<120;t+=1/30)fine=keep('auto',g.ratio(2,1/30),2,g.spent());
 assert.equal(fine,true);run(g,2,1/60,90);assert.equal(g.ratio(2,1/60),2);assert.equal(g.spent(),false);
 const written=[],s=pixelGovernor({floor:FLOOR,start:1.5,keep:v=>written.push(v)});let asked=0,was=false;
 for(let t=0;t<120;t+=.045){s.ratio(2,.045);if(s.resting()&&!was)asked++;was=s.resting()}
 assert.equal(s.spent(),true);assert.equal(asked,1);assert.deepEqual(written,[]);
});
test('slow on the player\'s own Low says nothing about the look they go back to',()=>{
 const keep=lensKeeper();assert.equal(keep('low',1,1.25,true),false);assert.equal(keep('auto',2,2,false),true);
});
