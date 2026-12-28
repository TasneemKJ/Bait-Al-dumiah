import {MathUtils} from 'three';

// Cloth and plaits that follow (owner, 2026-12-28: "secondary motion"). Each is a light thing on a spring: the body's
// lean sets where it wants to be, a change of speed and a landing foot push it, and it comes to rest in about a second.
// Nothing here reads the clock, so a doll who stands still is still.
export const SKIRT_LIMIT=.04,PLAIT_LIMIT=.075;
const STIFF=81,DAMP=8,STEPS=240,DRAG_BACK=.35,LANDING=.20,HARDEST=4;
const clamp=MathUtils.clamp;
export function createSpring(limit=SKIRT_LIMIT){
 let x=0,v=0;
 return {kick(k){v+=k},rest(){x=v=0;return 0},
  update(dt,push=0){const n=Math.max(1,Math.ceil(dt*STEPS)),h=dt/n;
   for(let i=0;i<n;i++){v+=(push-STIFF*x-DAMP*v)*h;x+=v*h;if(Math.abs(x)>limit){x=Math.sign(x)*limit;v=0}}
   return x}};
}
// One frame of what the body does to all that hangs on it: `push` from its change of speed, `landed` when a
// foot is down.
function pushOf(v,dt){
 const s=v.sway??={vx:0,steps:0,push:0,landed:0,skirt:[createSpring(),createSpring()],plaits:new Map()};
 const vx=clamp(v.walkSpeed?(v.root.position.x-(s.x??v.root.position.x))/Math.max(dt,.001):0,-1,1);
 s.push=clamp((s.vx-vx)/Math.max(dt,.001),-HARDEST,HARDEST)*DRAG_BACK;s.vx=vx;s.x=v.root.position.x;
 const steps=v.steps?.count??0;s.landed=steps>s.steps?-(v.steps.dir||1)*LANDING:0;s.steps=steps;
 return s;
}
function swaySkirt(v,still,dt){
 if(!v.skirt)return;const s=v.sway,[across,along]=s.skirt;
 if(still){v.skirt.rotation.z=across.rest();v.skirt.rotation.x=along.rest();return}
 const lean=clamp(-v.body.rotation.z*.7-(v.carry?.spin??0)*.012,-SKIRT_LIMIT,SKIRT_LIMIT);
 if(s.landed){across.kick(s.landed);along.kick(Math.abs(s.landed)*.5)}
 v.skirt.rotation.z=across.update(dt,STIFF*lean+s.push);v.skirt.rotation.x=along.update(dt);
}
function swayPlaits(v,still,dt){
 const s=v.sway,turn=still?0:clamp(-v.head.rotation.z*.60,-PLAIT_LIMIT,PLAIT_LIMIT),
  back=still?0:clamp(-v.head.rotation.y*.13,-.055,.055);
 for(const tail of v.hairStyle.tails){
  let own=s.plaits.get(tail);if(!own)s.plaits.set(tail,own=[createSpring(PLAIT_LIMIT),createSpring(PLAIT_LIMIT)]);
  if(still){tail.rotation.z=own[0].rest();tail.rotation.x=own[1].rest();continue}
  if(s.landed)own[0].kick(s.landed*.6);
  tail.rotation.z=own[0].update(dt,STIFF*turn+s.push*.5);tail.rotation.x=own[1].update(dt,STIFF*back);
 }
}
export function sway(v,still,dt){pushOf(v,dt);swayPlaits(v,still,dt);swaySkirt(v,still,dt)}
