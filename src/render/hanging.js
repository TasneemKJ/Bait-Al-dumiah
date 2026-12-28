import {CROWN,WEIGHT,swingStep} from './doll-carry.js';

// What hangs by a nail, a hook or a thread swings as a pendulum of its own length (owner, 2026-12-28: "physics"). It is
// the pendulum of a carried doll (doll-carry.js): the same pull downwards, so a short thing swings quicker.
const pull=length=>WEIGHT*CROWN/length;
export const hangingPeriod=length=>2*Math.PI/Math.sqrt(pull(length));
const REST={angle:.0006,spin:.012};
// `push` starts a swing that reaches about `angle`; pushed again while it swings, it never goes past half as much more.
export function hanging(length){
 const p={x:0,y:0,vx:0,vy:0,angle:0,spin:0},goal={x:0,y:0},feel={weight:pull(length),drag:3},
  rate=Math.sqrt(pull(length));
 return {push(angle){const most=Math.abs(angle)*1.5*rate;p.spin=Math.max(-most,Math.min(most,p.spin+angle*rate))},
  get moving(){return p.angle!==0||p.spin!==0},
  update(dt,still=false){
   if(still||(Math.abs(p.angle)<REST.angle&&Math.abs(p.spin)<REST.spin)){p.angle=p.spin=0;return 0}
   swingStep(p,goal,dt,feel);return p.angle}};
}
