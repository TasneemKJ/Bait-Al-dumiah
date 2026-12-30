// ROUGH: how Lina walks. The way she covers turns the step, not the clock: a foot on the floor stays where it is while the
// body goes over it, the other swings past; the body is highest over the standing foot and lowest between two steps.
import {HIP,KNEE,SMALL,LEG_X} from '../../../src/render/doll-measures.js';
import * as T from 'three';
const LEG=HIP*SMALL,FULL=.125,ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
export function createGait(note){
 const foot=new T.Vector3(),last=[null,null];let far=0,slip=0,was=null,quiet=0,side=0,front=1;const told=()=>{note('gait','the standing foot slides',(slip/far).toFixed(2),'of a way of',far.toFixed(2));far=slip=0;last[0]=last[1]=null};
 return (v,dt,still)=>{
  const p=v.root.position,gone=was&&was.room===v.room?Math.hypot(p.x-was.x,p.z-was.z):0,way=gone<.2?gone:0;if(way!==gone||!was||was.room!==v.room)last[0]=last[1]=null;const yaw=v.root.rotation.y;if(way>1e-5){const dx=(p.x-was.x)/way,dz=(p.z-was.z)/way;side=dx*Math.cos(yaw)-dz*Math.sin(yaw);front=dx*Math.sin(yaw)+dz*Math.cos(yaw)}was={x:p.x,z:p.z,room:v.room};
  if(way<=1e-5){if(quiet++>12&&far>.25)told()}else quiet=0;
  if(still||dt<=0||globalThis.ownOldGait){measure(v,way);return false}
  const speed=way/Math.max(dt,.001),goes=speed>.06;v.ownStride=(v.ownStride??0)+((goes?1:0)-(v.ownStride??0))*(1-Math.exp(-dt*(goes?14:7)));
  const k=v.ownStride;if(k<.02){v.legs.forEach(leg=>{leg.rotation.z=0});v.ownPhase=.25;last[0]=last[1]=null;return false}
  const reach=FULL*Math.min(1,Math.max(.45,speed/.42)),before=v.ownPhase??.25,now=before+way/(4*reach);v.ownPhase=now%1;
  let stand=0;v.legs.forEach((leg,j)=>{const q=(v.ownPhase+j*.5)%1,on=q<.5,s=on?0:(q-.5)*2,z=(on?reach*(1-4*q):reach*(-1+2*ease(s)))*k,lift=on?0:Math.pow(Math.sin(Math.PI*s),.55)*k;
   const a=-Math.asin(Math.max(-.6,Math.min(.6,z*front/LEG))),c=Math.asin(Math.max(-.4,Math.min(.4,z*side/LEG)));leg.rotation.x=a-.10*lift*front;leg.rotation.z=c;leg.shin.rotation.x=.42*lift*(1-s*.6);leg.position.y=HIP+.030*lift;if(on)stand=Math.cos(a)*Math.cos(c)});
  v.body.position.y+=HIP*(stand-1);v.body.position.x+=Math.cos(v.ownPhase*Math.PI*2)*.010*k;const roll=Math.cos(v.ownPhase*Math.PI*2)*.022*k;v.body.rotation.z+=roll;v.legs.forEach((leg,j)=>{leg.position.x=(j?LEG_X:-LEG_X)-v.body.position.x;leg.rotation.z-=roll});
  const push=((v.ownWas??speed)-speed);v.ownWas=(v.ownWas??speed)+(speed-(v.ownWas??speed))*(1-Math.exp(-dt*5));v.ownLean=(v.ownLean??0)+((.045*Math.min(1,speed/.42)-Math.max(-.08,Math.min(.08,push*.22)))-(v.ownLean??0))*(1-Math.exp(-dt*9));v.body.rotation.x=v.ownLean*k;
  v.arms.forEach((a,j)=>{a.rotation.x=.34*k*Math.sin((v.ownPhase+j*.5+.25)*Math.PI*2)});
  measure(v,way);return Math.floor(now*2)!==Math.floor(before*2);
 };
 // How far the standing foot moves over the floor against the way she covers. It is the same for the old steps and for these.
 function measure(v,way){if(way<=0)return;v.root.updateMatrixWorld(true);far+=way;const at=v.legs.map(leg=>{foot.set(0,-KNEE,0);leg.foot.localToWorld(foot);return [foot.x,foot.y,foot.z]}),j=at[0][1]<=at[1][1]?0:1;
  if(last[j])slip+=Math.hypot(at[j][0]-last[j][0],at[j][2]-last[j][2]);last[0]=at[0];last[1]=at[1]}
}
