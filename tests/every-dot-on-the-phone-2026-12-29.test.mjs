// "Still look very pixelated" (owner, 29 December 2026, a picture drawn at two dots a point on a screen of three). A
// phone draws every dot its screen has, each edge out of four samples, and steps down only while frames are slow.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/dolls.mjs';
import fs from 'node:fs';
import * as T from 'three';
import {TEXTILE,clothDots} from '../src/render/textile.js';
import {countingChip,page} from './helpers/counting-chip.mjs';
import {createLens,samplesFor} from '../src/render/miniature-lens.js';
import {detail,pixelGovernor,lensKeeper,lensTop} from '../src/render/visual-policy.js';
import {createSharpness} from '../src/sharpness.js';

test('a phone on Auto draws every dot of its screen, and no more than it has',()=>{
 assert.equal(detail(390,844,'auto',3).pixelRatio,3);assert.equal(detail(375,667,'auto',2).pixelRatio,2);
 assert.equal(detail(390,844,'auto',3).look,'light','the lighter look stays');
});
test('a phone that is quick only at two dots a point comes to rest there and keeps its soft background',()=>{
 const top=detail(390,844,'auto',3).pixelRatio,floor=detail(390,844,'auto',3).floor;
 for(const quick of [2,1.75]){
  const g=pixelGovernor({floor}),keep=lensKeeper();let r=top,fine=true,slow=0;
  for(let t=0;t<180;){const dt=r>quick?.024:1/60;t+=dt;if(dt>.02)slow+=dt;r=g.ratio(top,dt);fine=keep('auto',r,lensTop('light',top),g.spent())}
  assert.equal(r,quick);assert.equal(fine,true);assert.ok(slow<24,`slow for ${slow} s of 180`);
 }
 assert.equal(lensTop('full',3),3,'the full look keeps its own rule');
});
test('what earlier builds kept under the old limit of two is forgotten once',()=>{
 const data=new Map([['bait-al-dumiah.sharpness.2','{"light":2}'],['bait-al-dumiah.sharpness','{"light":1}']]);
 const s=createSharpness({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)});
 assert.equal(s.recall('light'),null);assert.equal(data.size,0);s.remember('light',2.5);assert.equal(s.recall('light'),2.5);
});
test('the house is drawn into the one picture with four samples, every frame; the one the lens works in has none',t=>{
 page(t,3);const chip=countingChip({width:390*3,height:844*3}),renderer=new T.WebGLRenderer({canvas:chip.canvas()});
 renderer.setPixelRatio(3);const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10),drawn=[];
 const lens=createLens(renderer,scene,camera),render=renderer.render.bind(renderer);
 renderer.render=(s,c)=>{const to=renderer.getRenderTarget();if(s===scene)drawn.push(to);else if(to&&to!==drawn.at(-1))assert.equal(to.samples,0);render(s,c)};
 const first=lens.target();
 for(const soft of [0,0,.01,.01,0,.01,0])lens.draw({on:true,focus:5,soft,glow:false});
 assert.equal(drawn.length,7);assert.ok(drawn.every(x=>x===first),'it changed places');
 assert.equal(samplesFor(1024,1366,2),2,'a tablet is not made slower');assert.equal(samplesFor(390,844,3),4);
 assert.equal(first.samples,4);assert.ok(first.depthTexture,'the blur reads the depth');lens.dispose();
});
test('cloth fades by its size to the eye, not by the dots: more dots do not turn a carpet into a grid',()=>{
 assert.match(TEXTILE,/float fw=length\(fwidth\(on\)\)\*uDots,/);
 // what a thread measures in dots, times this, is the same at two dots a point and at three; never finer than a dot
 assert.equal(clothDots(2),1);assert.equal(clothDots(3)*2/3,1);assert.equal(clothDots(1.5),1);assert.equal(clothDots(1),1);
 const frame=fs.readFileSync(new URL('../src/render/world-frame.js',import.meta.url),'utf8');
 assert.match(frame,/DOTS\.value=clothDots\(budget\.pixelRatio\)/);
});
