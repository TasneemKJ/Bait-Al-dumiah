// Steps that hold (owner, 2026-12-28: "the ten techniques", movement first). A doll's feet are planted in the world and
// stay there while her body drifts over them; one foot takes a short step when it falls behind, the knees bend forward
// only, the sway follows the steps and not the clock, and no sole goes under the floor. Measured over 60 s at 60 steps a
// second with one, two and three dolls in one room (the numbers are in TODO.md, "Real light, and ten techniques").
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import {createState,moveDoll} from '../src/simulation.js';
import {ROOMS} from '../src/content.js';
import './helpers/dolls.mjs';
import {createDolls} from '../src/render/dolls.js';
import {createHouse} from '../src/render/house.js';
import {KNEE} from '../src/render/doll-measures.js';

const FPS=60,SECONDS=60,DT=1/FPS,FLOOR_TOL=.0005,SLIDE=.002,SOLE_LIMIT=1.0;
const ids=['lina','noor','sami'];
// One scene, many frames: every doll in the room, a frame at a time, as the game draws them.
function walk({count=1,room='kitchen',reduced=false,seconds=SECONDS,action=null}={}){
 const t={after(){}};textureCanvas(t);
 const house=createHouse(new T.Group()),state=createState(),view=createDolls(house.root);
 state.elapsed=100;state.clock=20;state.settings.reducedMotion=reduced;
 const mine=ids.slice(0,count);
 for(const id of mine)moveDoll(state,id,room);
 if(action)for(const id of mine)state.dolls.find(d=>d.id===id).action=action;
 const dolls=view.dolls.filter(v=>mine.includes(v.id)),floor=ROOMS.find(q=>q.id===room).y+.12;
 const samples=[];let prevAnkle=new Map();
 for(let f=0;f<seconds*FPS;f++){
  state.elapsed+=DT;view.update(state,DT,null,0,.2);
  dolls.forEach((v,vi)=>{v.root.updateMatrixWorld(true);
   const rootInv=new T.Matrix4().copy(v.root.matrixWorld).invert();
   v.legs.forEach((leg,li)=>{
    const sl=leg.foot.sole,p=sl.geometry.attributes.position,m=sl.matrixWorld.elements;
    let low=Infinity;for(let k=0;k<p.count;k++){const y=m[1]*p.getX(k)+m[5]*p.getY(k)+m[9]*p.getZ(k)+m[13];if(y<low)low=y}
    const ankleW=new T.Vector3(0,-KNEE,0).applyMatrix4(leg.shin.matrixWorld),knee=new T.Vector3().setFromMatrixPosition(leg.shin.matrixWorld);
    const ankle=ankleW.clone().applyMatrix4(rootInv),kneeL=knee.clone().applyMatrix4(rootInv),
      hipL=new T.Vector3().setFromMatrixPosition(leg.matrixWorld).applyMatrix4(rootInv);
    const key=vi*2+li,pv=prevAnkle.get(key),planted=low-v.root.matrixWorld.elements[13]<.002;
    samples.push({f,vi,li,lift:low-v.root.matrixWorld.elements[13],under:low<v.root.matrixWorld.elements[13]-FLOOR_TOL,
     planted,speed:pv&&pv.planted&&planted?Math.hypot(ankleW.x-pv.x,ankleW.z-pv.z)/DT:0,
     flex:leg.shin.quaternion.angleTo(new T.Quaternion()),forward:kneeL.z-(hipL.z+ankle.z)/2,
     reachX:ankle.x-(leg.position.x),bodyY:v.body.rotation.y});
    prevAnkle.set(key,{x:ankleW.x,z:ankleW.z,planted});
   });
  });
 }
 return {samples,dolls,floor,view,state};
}
// Feet that touch the floor do not move: the ankle of a planted foot stays put while the body drifts over it.
test('a planted foot stays put: after the first two seconds no planted ankle slides faster than .002 a second',()=>{
 for(const count of [1,2,3]){const {samples}=walk({count});
  const worst=Math.max(0,...samples.filter(s=>s.f>=FPS*2).map(s=>s.speed));
  assert.ok(worst<SLIDE,`${count} doll(s): a planted foot slid at ${worst.toFixed(4)} a second`)}
});
test('no sole goes under the floor at any frame (60 s, one to three dolls)',()=>{
 for(const count of [1,2,3]){const {samples}=walk({count});
  const under=samples.filter(s=>s.under).length;assert.equal(under,0,`${count} doll(s): ${under} sole frames under the floor`)}
});
test('a foot steps: it lifts about .02 house units, one foot at a time, and never both at once',()=>{
 const {samples}=walk({count:2});const frames=new Map();
 for(const s of samples){const own=s.f*3+s.vi;if(!frames.has(own))frames.set(own,[]);frames.get(own).push(s)} // her own two
 let both=0,most=0,lifted=0;
 for(const list of frames.values()){const up=list.filter(s=>s.lift>.006);if(up.length>1)both++;
  for(const s of up)most=Math.max(most,s.lift);if(up.length)lifted++}
 assert.equal(both,0,'both feet up in '+both+' frames');
 assert.ok(most>.012&&most<.03,'the lift is about .02: '+most.toFixed(4));
 assert.ok(lifted>FPS*3,'steps take place: '+lifted+' frames with a foot up');
});
test('knees bend forward only, and never past a joint limit',()=>{
 const {samples}=walk({count:3});
 const back=samples.filter(s=>s.forward<-.002);// a knee points forward: it sits before the hip-ankle line
 assert.equal(back.length,0,'a knee bent back in '+back.length+' frames');
 const most=Math.max(...samples.map(s=>s.flex));assert.ok(most<=SOLE_LIMIT,'knee past the limit: '+most.toFixed(3));
});
test('the sway follows the steps: the body turns only while a foot moves or just after it lands',()=>{
 const {samples}=walk({count:1});const rows=samples.filter(s=>s.li===0),other=samples.filter(s=>s.li===1);
 rows.forEach((s,i)=>{s.lift=Math.max(s.lift,other[i].lift)}); // either foot
 let quietTurns=0,lastLand=-Infinity;
 for(let i=1;i<rows.length;i++){const s=rows[i],p=rows[i-1];
  if([-1,0,1,2,3,4,5].some(k=>rows[i+k]?.lift>.006))lastLand=s.f; // from the moment the foot leaves the floor
  const quiet=s.f-lastLand>FPS*.75;
  if(quiet&&Math.abs(s.bodyY-p.bodyY)>1e-6)quietTurns++;}
 assert.equal(quietTurns,0,'the body turns on the clock in '+quietTurns+' frames');
});
test('reduced motion: no foot moves and none lifts',()=>{
 const {samples}=walk({count:3,reduced:true,seconds:20});
 assert.equal(Math.max(0,...samples.map(s=>s.speed)),0,'a foot moved');
 assert.equal(samples.filter(s=>s.lift>.006).length,0,'a foot lifted');
});
test('a doll who is not walking gives the legs back to their rest pose within .2 s',()=>{
 const {samples}=walk({count:1,seconds:3,action:'tea'});const late=samples.filter(s=>s.f>FPS*.4);
 assert.ok(late.every(s=>s.flex<.01),'a knee is still bent: '+Math.max(...late.map(s=>s.flex)).toFixed(3));
});
