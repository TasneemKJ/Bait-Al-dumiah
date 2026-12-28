import * as T from 'three';
import {HIP,KNEE} from './doll-measures.js';

// Steps that hold (owner, 2026-12-28). Each foot has a place on the floor in the house's own frame. While the body
// drifts, the feet stay on their places and each leg reaches its foot by a two-bone solve (hip, knee; the knee bends
// forward only). A foot that falls more than STEP.at behind its hip takes one short step ahead in the direction of
// travel, one foot at a time; when she stops, both feet come home under the hips. Off the idle walk (carried, tea,
// play, rest, the music box's turn) the legs blend back to their rest pose over STEP.blend seconds. The sway of the
// body and the arms reads the steps (`gait`, `calm`), never the clock.
export const STEP=Object.freeze({at:.028,ahead:.03,seconds:.4,lift:.02,bend:.5,blend:.2,calm:.6,still:.006,home:.004,
 teleport:.11,quick:.18,far:.07});
const THIGH=HIP-KNEE,SHIN=KNEE;          // hip to knee, knee to sole: the rig's own lengths
const DOWN=new T.Vector3(0,-1,0),FORWARD=new T.Vector3(0,0,1);
const M=new T.Matrix4(),MI=new T.Matrix4(),ONE=new T.Quaternion(),QI=new T.Quaternion();
const hip=new T.Vector3(),ankle=new T.Vector3(),knee=new T.Vector3(),dir=new T.Vector3(),pole=new T.Vector3(),
 tmp=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),solved={hipY:0};
const SOLE=new T.Matrix4();
const clamp=T.MathUtils.clamp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const foot=()=>({x:0,z:0,from:0,to:0,fromZ:0,toZ:0,t0:0,on:false,home:false,lift:0,flex:0});
function stateOf(v){
 if(!v.steps)v.steps={feet:[foot(),foot()],clock:0,count:0,gait:0,calm:0,landed:-Infinity,blend:0,dir:0,speed:0,
  takes:STEP.seconds,fresh:true};
 return v.steps;
}
// The body's transform this frame (root, hang, body): the solve needs this frame's drift and sway.
function bodyFrame(v){v.root.updateMatrix();v.hang.updateMatrix();v.body.updateMatrix();
 M.copy(v.root.matrix).multiply(v.hang.matrix).multiply(v.body.matrix);MI.copy(M).invert();}
// Leg j's hip in the house frame.
function hipAt(v,j){hip.set(v.legs[j].position.x,HIP,0).applyMatrix4(M);return hip}
// Two bones (thigh, shin) that reach `ankle` (body space) with the knee in front. The hip's height is what the reach
// needs, and `flex` is the knee's bend, 0 when the leg is straight. Fills q1, q2 and solved.hipY.
function solveLeg(leg,flex){
 const reach=Math.sqrt(THIGH*THIGH+SHIN*SHIN+2*THIGH*SHIN*Math.cos(flex)),dx=ankle.x-leg.position.x;
 const rise=Math.sqrt(Math.max(1e-6,reach*reach-dx*dx-ankle.z*ankle.z));
 hip.set(leg.position.x,ankle.y+rise,0);solved.hipY=hip.y;
 dir.subVectors(ankle,hip);const d=dir.length();dir.divideScalar(d);
 const along=(THIGH*THIGH-SHIN*SHIN+d*d)/(2*d),side=Math.sqrt(Math.max(0,THIGH*THIGH-along*along));
 pole.copy(FORWARD).addScaledVector(dir,-dir.z).normalize();
 knee.copy(hip).addScaledVector(dir,along).addScaledVector(pole,side);
 q1.setFromUnitVectors(DOWN,tmp.subVectors(knee,hip).normalize());
 tmp.subVectors(ankle,knee).normalize().applyQuaternion(QI.copy(q1).invert());
 q2.setFromUnitVectors(DOWN,tmp);
}
// A leg at weight 1 stands on its solve; at 0 it is in its rest pose, straight under the hip.
function pose(leg,weight){
 leg.position.y=HIP+(solved.hipY-HIP)*weight;
 leg.quaternion.copy(ONE).slerp(q1,weight);leg.shin.quaternion.copy(ONE).slerp(q2,weight);
}
// Shin, sock and shoe are one carved piece, so a leaning leg stands on the edge of its sole: the leg is set as high as
// the lowest point of the sole asks for. Nothing is allocated here.
function setDown(leg,height){
 const {foot}=leg,{sole}=foot;leg.updateMatrix();leg.shin.updateMatrix();foot.updateMatrix();sole.updateMatrix();
 SOLE.multiplyMatrices(M,leg.matrix).multiply(leg.shin.matrix).multiply(foot.matrix).multiply(sole.matrix);
 const p=sole.geometry.attributes.position,m=SOLE.elements;let low=Infinity;
 for(let i=0;i<p.count;i++)low=Math.min(low,m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13]);
 leg.position.y+=(height-low)/M.elements[5];
}
function startStep(v,s,j,home){
 const f=s.feet[j];f.from=f.to=f.x;f.fromZ=f.toZ=f.z;f.t0=s.clock;f.on=true;f.home=home;
}
// Where the step is going: the hip now, and a little ahead of it in the direction of travel.
function landing(v,f,s,j){const h=hipAt(v,j).x;
 return h+(f.home?0:s.dir*clamp(s.speed*s.takes*.75,STEP.ahead,STEP.far))}
// She lifts it, carries it over, sets it down: it does not travel while it touches the floor.
const over=u=>smooth((u-.15)/.68);
function advance(v,s,j){
 const f=s.feet[j];if(!f.on)return;
 const u=(s.clock-f.t0)/s.takes;if(u<.6){f.to=landing(v,f,s,j);f.toZ=hip.z}
 if(u>=1){f.x=f.to;f.z=f.toZ;f.on=false;f.lift=0;f.flex=0;s.count++;s.landed=s.clock;return}
 f.x=f.from+(f.to-f.from)*over(u);f.z=f.fromZ+(f.toZ-f.fromZ)*over(u);f.lift=STEP.lift*Math.sin(Math.PI*u);
 f.flex=STEP.bend*Math.sin(Math.PI*u);
}
// One frame: `from` is where the body stood before it, `walking` says the idle walk is on.
export function stepFeet(v,{dt,from,walking=false}){
 const vx=(v.root.position.x-from)/Math.max(dt,.001),floorY=v.root.position.y;
 const s=stateOf(v);bodyFrame(v);
 if(!(dt>0))return;
 s.clock+=dt;
 const moving=walking&&Math.abs(vx)>STEP.still;s.dir=moving?Math.sign(vx):0;s.speed=Math.abs(vx);
 if(!s.feet.some(f=>f.on))s.takes=clamp(.09/Math.max(s.speed,.01),STEP.quick,STEP.seconds);
 s.blend=clamp(s.blend+clamp((walking?1:0)-s.blend,-dt/STEP.blend,dt/STEP.blend),0,1);
 if(s.fresh||s.blend===0){for(let j=0;j<2;j++){const f=s.feet[j];hipAt(v,j);f.x=hip.x;f.z=hip.z;f.on=false;f.lift=0;
   f.flex=0}
  s.fresh=false}
 for(let j=0;j<2;j++){const f=s.feet[j];if(!f.on&&Math.abs(f.x-hipAt(v,j).x)>STEP.teleport){f.x=hip.x;f.z=hip.z}}
 if(!s.feet.some(f=>f.on)&&walking){
  let pick=-1;
  for(let j=0;j<2;j++){const f=s.feet[j],behind=-(f.x-hipAt(v,j).x)*s.dir;
   if(s.dir&&behind>STEP.at&&(pick<0||behind>-(s.feet[pick].x-hipAt(v,pick).x)*s.dir))pick=j}
  if(pick>=0)startStep(v,s,pick,false);
  else if(!s.dir){const j=s.feet.findIndex((f,k)=>Math.abs(f.x-hipAt(v,k).x)>STEP.home);if(j>=0)startStep(v,s,j,true)}
 }
 for(let j=0;j<2;j++)advance(v,s,j);
 s.calm=s.feet.some(f=>f.on)?1:Math.max(0,1-(s.clock-s.landed)/STEP.calm);
 let swing=0;for(const f of s.feet)if(f.on)swing+=smooth((s.clock-f.t0)/s.takes);
 s.gait=(s.count+swing)*Math.PI;
 for(let j=0;j<2;j++){const f=s.feet[j];ankle.set(f.x,floorY+f.lift,f.z).applyMatrix4(MI);
  solveLeg(v.legs[j],f.flex);pose(v.legs[j],s.blend);
  if(s.blend>0)setDown(v.legs[j],floorY+f.lift*s.blend)}
}
// Two things reach into the strip of floor where the dolls stand (whole drifts were swept against every thing in the
// house, 2026-12-28): the sitting room's oval table and the foot of the bed. She goes round them, clear by the reach of
// a skirt, and is back in line beyond. `x` is within the room.
// tests/doll-sweep-2026-12-28.test.mjs holds these numbers to the house.
const REACH=.25,TABLE={x:.15,z:.45,wide:.53,deep:.70},BED={x:-.48,front:.73,half:.93};
export function wayRound(room,x,z){
 if(room==='parlor'){const k=(x-TABLE.x)/(TABLE.wide+REACH);
  return Math.abs(k)>=1?z:Math.max(z,TABLE.z+(TABLE.deep+REACH)*Math.sqrt(1-k*k))}
 if(room!=='bedroom')return z;
 const past=Math.max(0,Math.abs(x-BED.x)-BED.half)/REACH;
 return past>=1?z:Math.max(z,BED.front+REACH*Math.sqrt(1-past*past));
}
