import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {carePose,stopMotionTime,BREATH} from '../src/render/doll-acting.js';
import {clampHorizontalPan,PHONE_PAN_WIDTH,HOUSE_PAN_MAX_X,ROOM_PAN_MAX_X} from '../src/render/camera-motion.js';

function makeDollRig(){
 const makeArm=sign=>{
  const arm=new T.Group();
  arm.position.set(sign*.19,.73,0);
  arm.forearm=new T.Group();
  arm.hand=new T.Group();
  arm.add(arm.forearm);
  arm.forearm.add(arm.hand);
  return arm;
 };
 return {
  body:new T.Group(),
  head:new T.Group(),
  arms:[makeArm(-1),makeArm(1)],
  teaPhase:0,
 };
}

test('stop-motion idle breathing uses a gentle 1.4 percent vertical pulse at 12 fps and holds still when reduced',()=>{
 const a=makeDollRig(),b=makeDollRig(),s=makeDollRig();
 const peakT=Math.PI/(2*BREATH);
 carePose(a,{action:'idle'},peakT,false);
 carePose(b,{action:'idle'},peakT+1/24,false);
 const expected=1+Math.sin(stopMotionTime(peakT,12)*BREATH)*.014;
 assert.ok(Math.abs(a.body.scale.y-expected)<1e-6,`expected ${expected}, got ${a.body.scale.y}`);
 assert.ok(a.body.scale.y>1.012&&a.body.scale.y<1.0151,'idle breath is gentle and still seen (1.4%, owner 2026-12-27)');
 assert.equal(a.body.scale.y,b.body.scale.y,'12 fps quantization holds within one step');
 carePose(s,{action:'idle'},peakT,true);
 assert.equal(s.body.scale.y,1);
 assert.equal(s.body.scale.x,1);
});

test('tea care pose runs a subtle 2.5 s sip cycle, clears torso lean after tea, and holds still when reduced',()=>{
 const v=makeDollRig(),d={action:'tea',lastCare:0};
 carePose(v,d,0.25,false);
 const headHold=v.head.rotation.x,armHold=v.arms[1].quaternion.clone(),bodyHold=v.body.rotation.x;
 carePose(v,d,1.50,false);
 const headSip=v.head.rotation.x,armSip=v.arms[1].quaternion.clone(),bodySip=v.body.rotation.x;
 carePose(v,d,2.50,false);
 const headReturn=v.head.rotation.x;
 assert.ok(v.teaPhase>.99,'still in hold window at 2.5 s');
 assert.ok(headSip>headHold+.075,`head should bow deeper at sip peak (${headHold} -> ${headSip})`);
 assert.ok(bodySip>bodyHold+.025,`torso should lean subtly during sip (${bodyHold} -> ${bodySip})`);
 assert.ok(armHold.angleTo(armSip)>.04,'cup arm should move closer during sip');
 assert.ok(headReturn<headSip-.05,'head relaxes after sip peak');

 carePose(v,{action:'idle'},3.0,false);
 assert.equal(v.body.rotation.x,0,'torso lean resets when leaving tea');

 const stillA=makeDollRig(),stillB=makeDollRig();
 carePose(stillA,d,0.25,true);
 carePose(stillB,d,1.50,true);
 assert.equal(stillA.head.rotation.x,stillB.head.rotation.x);
 assert.equal(stillA.body.rotation.x,0);
 assert.ok(stillA.arms[1].quaternion.angleTo(stillB.arms[1].quaternion)<1e-6);
});

test('narrow phone viewports clamp horizontal room pan and keep wide viewports untouched',()=>{
 const target=new T.Vector3(5.5,4.2,1.9);
 const camera=new T.OrthographicCamera(-5,5,5,-5,.1,100);
 camera.position.set(11.3,9.8,25.9);
 assert.equal(clampHorizontalPan(target,camera,1024,{maxX:HOUSE_PAN_MAX_X,baseY:3.65,baseZ:0}),false);
 assert.equal(target.x,5.5);

 assert.equal(clampHorizontalPan(target,camera,PHONE_PAN_WIDTH-1,{maxX:HOUSE_PAN_MAX_X,baseY:3.65,baseZ:0}),true);
 assert.equal(target.x,HOUSE_PAN_MAX_X);
 assert.equal(target.y,3.65);
 assert.equal(target.z,0);
 assert.ok(Math.abs(camera.position.x-target.x-5.8)<1e-6,'camera shifts with clamped target');
 assert.ok(Math.abs(camera.position.y-target.y-5.6)<1e-6);
 assert.ok(Math.abs(camera.position.z-target.z-24)<1e-6);

 target.x=-7;
 assert.equal(clampHorizontalPan(target,camera,393,{maxX:ROOM_PAN_MAX_X,baseY:3.65,baseZ:0}),true);
 assert.equal(target.x,-ROOM_PAN_MAX_X);

 const frameSrc=readFileSync(new URL('../src/render/world-frame.js',import.meta.url),'utf8');
 assert.match(frameSrc,/controls\.enablePan=canPan/);
 assert.match(frameSrc,/T\.TOUCH\.PAN/);
 assert.match(frameSrc,/T\.MOUSE\.PAN/);
 assert.match(frameSrc,/clampHorizontalPan\(/);
});

test('Home title ambient pulse is guarded by prefers-reduced-motion and body.reduced-motion',()=>{
 const css=readFileSync(new URL('../src/home.css',import.meta.url),'utf8');
 assert.match(css,/#home\{[^}]*overflow:hidden/);
 assert.match(css,/@keyframes homeLampPulse\{/);
 assert.match(css,/@keyframes homeCurtainBreathe\{/);
 assert.match(css,/@media\(prefers-reduced-motion:no-preference\)\{[\s\S]*body:not\(\.reduced-motion\)[\s\S]*homeLampPulse[\s\S]*homeCurtainBreathe/);
});
