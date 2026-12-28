import * as T from 'three';
import {isNight} from '../simulation.js';

// Where a doll's head goes by itself (owner, 2026-12-27). By day two in a room look at each other: one first, the other
// a moment later, now and then not at all. After dusk each, at her own time and very slowly, looks towards the house's
// one closed door, and sometimes comes round to whoever is watching. Only the head moves; between turns it is still.
// Radians, and radians a second. Any further and the hair and the far eye show how they are made.
// A look aside, longer and farther than the looks of the day: she was asked something.
export const GLANCE=Object.freeze({yaw:.95,seconds:3.2});
export const DAY_LOOK=.6,NIGHT_LOOK=.62,NIGHT_SPEED=.2;
export const DOOR=Object.freeze([0,1.2,-1.36]);         // closed-walnut-door, levantine-setting.js
const DAY_TURN=15,NIGHT_TURN=30;                        // seconds that hold one look each
const clamp=T.MathUtils.clamp,chance=(n,k)=>{const x=Math.sin(n*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};

// Towards a goal without a jump in place or speed, never faster than `most`: eased at both ends.
function ease(s,key,goal,time,most,dt){
 const o=2/time,x=o*dt,e=1/(1+x+.48*x*x+.235*x*x*x),far=clamp(s[key]-goal,-most*time,most*time);
 const k=(s.speed[key]+o*far)*dt,aim=s[key]-far;s.speed[key]=(s.speed[key]-o*k)*e;s[key]=aim+(far+k)*e;
}
// By day: which way to look now, or 0. `mates` are the dolls standing in the room, in order.
export function dayLook(v,mates,t){
 if(mates.length<2)return 0;
 const n=Math.floor(t/DAY_TURN),at=t-n*DAY_TURN,first=n%(mates.length-1),pair=mates.slice(first,first+2);
 if(!pair.includes(v))return 0;
 const leads=v===pair[chance(n,1)>.5?1:0],from=1+chance(n,2)*6,until=from+3.5+chance(n,3)*2;
 if(!leads&&chance(n,4)<.3)return 0;
 const late=leads?0:.5+chance(n,5)*.5,other=pair[pair[0]===v?1:0];
 return at>=from+late&&at<until+late*.6?Math.sign(other.root.position.x-v.root.position.x)*DAY_LOOK:0;
}
// After dusk: 'door', 'watcher' or '' (ahead).
export function nightLook(index,t){
 const n=Math.floor((t+index*11.3)/NIGHT_TURN),at=t+index*11.3-n*NIGHT_TURN,k=n*3+index;
 const from=1+chance(k,6)*4,round=from+8.5+chance(k,7)*3,until=chance(k,8)<.4?round+8+chance(k,9)*3:round;
 return at<from||at>=until?'':at<round?'door':'watcher';
}
export function turnHead(v,d,state,{index,mates,selected,yaw,pitch,still,dt}){
 const s=v.turn??={yaw:0,pitch:0,quiet:0,speed:{yaw:0,pitch:0,quiet:0}};v.sharedMoment=false;v.curiosity=0;
 if(still){Object.assign(s,{yaw:0,pitch:0,quiet:0,speed:{yaw:0,pitch:0,quiet:0}});return}
 const free=d.action==='idle'&&!v.greeting&&!v.carry&&selected!==v.id,night=isNight(state);
 // Looking for her lost thing (mischief.js) turns her head too: this takes over from where that left it.
 if(v.seekYaw!==undefined){s.yaw=v.seekYaw;s.speed.yaw=0}
 let y=0,x=0,quiet=0;
 const aside=v.glance&&state.elapsed-v.glance.from<GLANCE.seconds&&d.action==='idle'&&!v.carry?v.glance.side:0;
 if(!aside)v.glance=null;
 if(aside){y=aside*GLANCE.yaw;quiet=1}
 else if(free&&night){
  const at=v.root.position,to=nightLook(index,state.elapsed);quiet=1;
  if(to==='door'){const dx=DOOR[0]-at.x,dz=DOOR[2]-at.z;y=clamp(Math.atan2(dx,dz),-NIGHT_LOOK,NIGHT_LOOK);
   x=clamp(Math.atan2(at.y+1.1-DOOR[1],Math.hypot(dx,dz)),0,.2)}
  else if(to==='watcher'){y=clamp(yaw,-.5,.5);x=-clamp(pitch,0,.16)}
 }else if(free){y=dayLook(v,mates,state.elapsed);quiet=y?1:0;v.sharedMoment=Boolean(y)}
 const time=free&&night?.9:.32,most=free&&night?NIGHT_SPEED:1.5;
 ease(s,'yaw',y,time,most,dt);ease(s,'pitch',x,time,most*.4,dt);ease(s,'quiet',quiet,time,2,dt);
 const h=v.head.rotation;h.y=h.y*(1-s.quiet)+s.yaw;h.x+=s.pitch;
 if(d.action==='idle')h.z*=1-s.quiet;
 if(night)v.curiosity=Math.abs(s.yaw);
}
