import {SMALL,LEG_X} from './doll-measures.js';
import * as T from 'three';
import {ROOMS} from '../content.js';
import {wayRound} from './doll-steps.js';

// A doll in the player's hand (owner, 2026-12-27). She is held by the crown of her head, comes forward out of the
// open front, and hangs: a damped pendulum whose pivot is the hand, so her feet lag, swing past and settle. Let go, she
// glides before her place, goes in through the opening and is set down. She never passes a wall, a floor or a doll.
const HANG=1.34;                 // where she is held, above her soles, in her own size
export const CROWN=HANG*SMALL;   // and in the house's
export const CLEAR=2.16;  // from here on her skirt is before the pillars and she may leave her room
export const MOST=.6;     // the widest swing, in radians
const BACK=.88,FRONT=2.5,LIFT=.16,HOVER=.14,FASTEST=18;
export const WEIGHT=54.6;
const DRAG=2.2,PULL=.55; // a swing takes .85 s and is at rest in three
const clamp=T.MathUtils.clamp,damp=T.MathUtils.damp;

// `p` is the pivot and the swing. The hand pulls the pivot by a spring, so a jerky finger gives a smooth acceleration.
export function swingStep(p,goal,dt,{hold=18,drag=DRAG,weight=WEIGHT,still=false}={}){
 const n=Math.max(1,Math.round(dt*240)),h=dt/n;
 for(let i=0;i<n;i++){
  const vx=p.vx,vy=p.vy;
  p.vx+=(hold*hold*(goal.x-p.x)-2*hold*p.vx)*h;p.vy+=(hold*hold*(goal.y-p.y)-2*hold*p.vy)*h;
  const fast=Math.hypot(p.vx,p.vy);if(fast>FASTEST){p.vx*=FASTEST/fast;p.vy*=FASTEST/fast}
  p.x+=p.vx*h;p.y+=p.vy*h;if(still){p.angle=p.spin=0;continue}
  const ax=(p.vx-vx)/h,ay=(p.vy-vy)/h,heavy=clamp(1+ay*PULL/weight,.3,2);
  p.spin+=(-weight*heavy*Math.sin(p.angle)-PULL*ax*Math.cos(p.angle)-drag*p.spin)*h;p.angle+=p.spin*h;
  if(Math.abs(p.angle)>MOST){p.angle=Math.sign(p.angle)*MOST;p.spin*=-.2}
 }
}
// Where the ray from the finger crosses the depth at which she hangs.
const under=(ray,z)=>{const k=(z-ray.origin.z)/ray.direction.z;
 return {x:ray.origin.x+ray.direction.x*k,y:ray.origin.y+ray.direction.y*k}};
function lift(v,ray){
 const at=v.root.position,room=ROOMS.find(r=>r.id===v.room);
 const c=v.carry??={x:at.x,y:at.y+CROWN,z:at.z,vx:0,vy:0,angle:0,spin:0,room};
 const hand=under(ray,c.z);Object.assign(c,{held:true,inside:false,waited:0,ray,grip:{x:c.x-hand.x,y:c.y-hand.y}});
}
// What world-pointers.js calls, with a ray in the house's own space. One doll at a time, and only when `may` says so.
export const playerHand=(dolls,may)=>({
 grab(id,ray){const v=dolls.find(x=>x.id===id);if(!v||dolls.some(x=>x.carry?.held)||!may(id))return false;
  lift(v,ray);return true},
 carryTo(ray){for(const v of dolls)if(v.carry?.held)v.carry.ray=ray},
 release(){for(const v of dolls)if(v.carry)v.carry.held=false},
});
// Behind the front she keeps to the opening of the room she is in; before it, near the house.
function within(goal,c){const r=c.z<CLEAR?c.room:null;
 return r?{x:clamp(goal.x,r.x-1.75,r.x+1.75),y:clamp(goal.y,r.y+.12+CROWN,r.y+1.5+CROWN)}:
  {x:clamp(goal.x,-5.2,5.2),y:clamp(goal.y,.15+CROWN,8)}}
// One frame in the hand or on the way back. `free` says that nobody stands in her place.
export function carryStep(v,{room,x,free,still,dt}){
 const c=v.carry,floor=room.y+.12,back=wayRound(room.id,x-room.x,BACK);let goal,feel;
 if(c.held){
  c.z=still?FRONT:damp(c.z,FRONT,7,dt);const hand=under(c.ray,c.z);
  goal={x:hand.x+c.grip.x,y:hand.y+c.grip.y+LIFT};feel={still};
 }else{
  if(still)return setDown(v,x,floor,back);
  c.waited+=dt;if(c.room!==room)c.inside=false; // sent elsewhere on her way in: out again first
  const before=floor+CROWN+HOVER;
  const there=Math.abs(c.x-x)<.2&&Math.abs(c.y-before)<.12&&Math.abs(c.angle)<.25&&(c.z>=CLEAR||c.room===room);
  if(!c.inside&&there&&(free||c.waited>4)){c.inside=true;c.room=room}
  if(c.inside)c.z=damp(c.z,back,5,dt);else if(c.z>=CLEAR||c.room!==room)c.z=damp(c.z,FRONT,10,dt);
  const down=c.inside&&c.z-back<.04;goal={x,y:floor+CROWN+(down?0:HOVER)};feel={hold:down?9:6,drag:6};
  if(down&&c.z-back<.01&&Math.abs(c.y-floor-CROWN)<.004&&Math.abs(c.angle)<.012&&Math.abs(c.spin)<.06&&
    Math.abs(c.x-x)<.03)return setDown(v,c.x,floor,back);
 }
 swingStep(c,within(goal,c),dt,feel);
 v.root.position.set(c.x,c.y-CROWN,c.z);v.hang.rotation.z=c.angle;
 v.hang.position.set(HANG*Math.sin(c.angle),HANG*(1-Math.cos(c.angle)),0);
}
// `thud`: what hangs in the room feels it (house-things.js).
function setDown(v,x,y,z){
 v.carry=null;v.thud=true;v.root.position.set(x,y,z);v.hang.rotation.z=0;v.hang.position.set(0,0,0)}
// Strung limbs hang a little behind the swing; the head stays nearer upright.
export function dangle(v){
 const c=v.carry;if(!c)return;
 const late=clamp(-c.spin*.09,-.3,.3);v.legs.forEach(leg=>{leg.rotation.z=late});
 v.arms.forEach(arm=>{arm.rotation.z+=late});v.head.rotation.z-=c.angle*.4;
}

// The contact shadow: dark and close under each shoe, inside a wide faint one. x across, z towards the viewer.
const soft=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function footShade(x,z){
 const wide=.35*soft(1-Math.hypot(x/.45,z/.33)),foot=.9*soft((1-Math.hypot((Math.abs(x)-LEG_X)/.13,(z-.05)/.21))/.6);
 return 1-(1-wide)*(1-foot);
}
// As much as a chair leg takes away (CONTACT.dark): a sunlit floor is far brighter than white, and with less it
// stays white.
export const SHADE=.94;
let shade=null;
export function createContact(root){
 if(!shade){const image=document.createElement('canvas'),w=image.width=128,h=image.height=96,c=image.getContext('2d');
  const px=c.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;px.data.fill(255,k,k+3);
   px.data[k+3]=Math.round(255*footShade(((i+.5)/w-.5)*.9,((j+.5)/h-.5)*.66))}
  c.putImageData(px,0,0);shade=new T.CanvasTexture(image);shade.userData.shared=true}
 const mesh=new T.Mesh(new T.PlaneGeometry(.90,.66),new T.MeshBasicMaterial({map:shade,color:0x453041,transparent:true,
  opacity:SHADE,depthWrite:false}));
 mesh.name='contact-shadow';mesh.rotation.x=-Math.PI/2;mesh.position.y=.012;root.add(mesh);return mesh;
}
// It stays on the floor when she leaves it, wider and fainter, and is gone once she is before the house.
export function layContact(v){
 const c=v.carry,up=c?Math.max(0,c.y-CROWN-c.room.y-.12):0,out=c?clamp((c.z-BACK)/(CLEAR-BACK),0,1):0;
 v.contact.position.y=.012-up;v.contact.scale.setScalar(1+Math.min(up,.6)+out*.3);
 v.contact.material.opacity=SHADE*Math.max(0,1-up/.5)*(1-out);
}
