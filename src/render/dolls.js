import {gatheredDressGeometry,dollFabric,bodiceGeometry,trouserLegGeometry,shirtFabric} from './doll-couture.js';
import * as T from 'three';
import {createLaceHem,createCollar} from './doll-trimmings.js';
import {createSpectacles} from './doll-spectacles.js';
import {batchDoll} from './doll-rig-batch.js';
import {createArm,levelCup,balanceWalk,gaze,express,carePose,greeting,
  hairFollow,clothFollow,groundWalkingFeet} from './doll-acting.js';
import {turnHead} from './doll-turning.js';
import {playerHand,carryStep,dangle,createContact,layContact} from './doll-carry.js';
import {createApron,createOveralls,createFoot,createSock} from './doll-wardrobe.js';
import {createHair,fabricBow} from './doll-hair.js';
import {createSculptedHead,createPortraitEye,createBrow,closePortraitEye,createPortraitMouth,createNose,
  createEar,bisqueMaterial,createNeckJoint} from './doll-face.js';
import {wishGlowStrength,wishGlowOpacity} from '../wish-glow.js';
import {createTeaSteam,createComfortHearts,createSleepCrescent} from './resident-effects.js';
import {DOLLS,ROOMS} from '../content.js';
import {gatherRoom} from '../simulation.js';
import {palette as P,cylinder,ring,mat,cup,batch} from './primitives.js';
import {softTexture} from './textiles.js';
export function blinkOpen(time,index=0){
 if(!Number.isFinite(time))return 1;const phase=((time+(Number.isFinite(index)?index:0)*1.37)%4.8+4.8)%4.8;
 if(phase<4.48||phase>4.66)return 1;return Math.max(.1,1-.9*Math.sin((phase-4.48)/.18*Math.PI)**2);
}
const porcelainGeometry=new T.SphereGeometry(1,24,16),beadGeometry=new T.SphereGeometry(1,12,8);
function ball(p,x,y,z,rx,ry,rz,color){const mesh=new T.Mesh(Math.max(rx,ry,rz)<.07?
  beadGeometry:porcelainGeometry,typeof color==='number'?
  mat(color):color);mesh.position.set(x,y,z);mesh.scale.set(rx,ry,rz);
  mesh.castShadow=true;mesh.receiveShadow=true;p.add(mesh);return mesh}

function skirt(parent,color){
 const pivot=new T.Group();pivot.name='cloth-skirt-pivot';pivot.userData.noBatch=true;
 pivot.position.y=.75;parent.add(pivot);parent=pivot;
 const mesh=new T.Mesh(gatheredDressGeometry(color),dollFabric(color));mesh.name='gathered-dress';
 mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
 createLaceHem(parent,color);return pivot;
}
const ribbon=fabricBow;
// One articulated leg: sock, knee, ankle band, foot and, for Sami, a tailored trouser leg.
function createLeg(body,def,sign,skin){
 const leg=new T.Group();leg.name='articulated-leg';leg.position.set(sign*.12,.40,0);body.add(leg);
 const hosiery=createSock(leg,skin);leg.sock=hosiery.sock;leg.knee=hosiery.knee;
 ring(leg,0,-.095,0,.063,.008,def.color,true);
 leg.foot=createFoot(leg,def,sign);
 if(def.id==='sami'){const trousers=new T.Mesh(trouserLegGeometry(sign),
   dollFabric(def.id));trousers.name='tailored-trouser-leg';
 trousers.castShadow=trousers.receiveShadow=true;leg.add(trousers);leg.trousers=trousers;}
 const shin=new T.Group();shin.name='articulated-shin';shin.userData.noBatch=true;
 shin.position.y=-.058;leg.add(shin);leg.shin=shin;
 for(const child of [leg.sock,leg.foot]){child.position.y+=.058;shin.add(child)}batch(leg);
 return leg;
}

function makeDoll(def){
 // `hang` turns about the crown when she is carried (doll-carry.js); standing, it does nothing.
 const root=new T.Group(),hang=new T.Group(),body=new T.Group();root.add(hang);hang.add(body);
 const skin=bisqueMaterial();
 const legs=[-1,1].map(sign=>createLeg(body,def,sign,skin));
 const clothSkirt=def.id!=='sami'?skirt(body,def.id):null;
 const torso=new T.Mesh(bodiceGeometry(),shirtFabric(def.id));
 torso.name='tailored-bodice';torso.castShadow=torso.receiveShadow=true;body.add(torso);
 let garments=null;
 if(def.id==='sami')garments=createOveralls(body,def);else{garments=createApron(body,def);
 ribbon(body,0,.74,.153,def.id==='lina'?0xb47787:0xd7be89)}
 if(clothSkirt){garments.root.position.y=-.75;clothSkirt.add(garments.root)}
 // A scalloped collar and tiny seams make the residents feel sewn, not conical.
 createCollar(body);
 cylinder(body,0,.845,0,.066,.085,skin);createNeckJoint(body);
 const arms=[-1,1].map(sign=>createArm(body,sign,def,skin));
 const head=new T.Group();head.name='doll-head';head.position.set(0,1.12,.008);
 head.scale.set(.80,.88,.86);body.add(head);
 const hairStyle=createHair(head,def);
 const faceHull=createSculptedHead(head,skin,def.id);
 const ears=[-1,1].map(sign=>createEar(head,sign,skin,def.id));
 const eyes=[],brows=[];
 for(const sign of [-1,1]){
  const eye=createPortraitEye(head,sign,def.id);eyes.push(eye);
  brows.push(createBrow(head,sign,def.hair,def.id));
 }
 const nose=createNose(head,skin,def.id);
 const mouth=createPortraitMouth(head,def.id);
 const spectacles=def.id==='sami'?createSpectacles(head):null;
 const tea=new T.Group();tea.name='held-tea';tea.position.set(0,-.025,.065);tea.scale.setScalar(.85);
 cup(tea,0,0,0,0xf1d9b5);arms[1].hand.add(tea);tea.visible=false;const steam=createTeaSteam(tea);
 const hit=new T.Mesh(new T.CapsuleGeometry(.38,.74,3,8),new T.MeshBasicMaterial({visible:false}));
 hit.position.y=.72;hit.userData.doll=def.id;root.add(hit);
 const halo=new T.Mesh(new T.RingGeometry(.37,.40,48),
   new T.MeshBasicMaterial({color:0xe5b471,transparent:true,opacity:.8,side:T.DoubleSide,
   depthWrite:false}));halo.rotation.x=-Math.PI/2;halo.position.y=.035;root.add(halo);
 const contact=createContact(root);
 const wishGlow=new T.Mesh(new T.RingGeometry(.43,.66,56),
   new T.MeshBasicMaterial({color:0xe8b25a,transparent:true,opacity:0,side:T.DoubleSide,
   depthWrite:false}));wishGlow.name='wish-glow';wishGlow.rotation.x=-Math.PI/2;wishGlow.scale.y=.78;
   wishGlow.position.y=.03;wishGlow.visible=false;root.add(wishGlow);
 const comfortHearts=createComfortHearts(root),sleepCrescent=createSleepCrescent(root);
 const sparkles=new T.Group();sparkles.position.y=1.65;root.add(sparkles);
 for(let i=0;i<3;i++){const s=new T.Mesh(new T.OctahedronGeometry(.037),mat(0xf0cc8b,{emissive:0xf0cc8b,
   emissiveIntensity:.5}));s.position.set((i-1)*.18,Math.sin(i)*.13,0);sparkles.add(s)}
 const staticBody=new T.Group();
 for(const o of [...body.children])if(o.isMesh)staticBody.add(o);body.add(staticBody);batch(staticBody);
 const doll=batchDoll({root,hang,body,contact,carry:null,torso,head,spectacles,skirt:clothSkirt,garments,hairStyle,
   faceHull,brows,mouth,nose,ears,arms,legs,eyes,hit,halo,tea,
   steam,wishGlow,comfortHearts,sleepCrescent,sparkles,room:null,id:def.id});
 // The fringe would shade the beads: they keep the daylight, and with it the one small glint that makes them eyes.
 for(const eye of eyes)eye.iris.receiveShadow=false;return doll;
}
// While the player looks close at a thing, a doll standing before it steps out of the picture, to the nearer free side.
export const STEP_CLEAR=.76,ROOM_REACH=1.72;
export function stepAside(x,at){
 if(!at)return x;const need=at.half+STEP_CLEAR;if(Math.abs(x-at.x)>=need)return x;
 const sides=[at.x-need,at.x+need].filter(v=>Math.abs(v)<=ROOM_REACH).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x));
 return sides[0]??(at.x>0?-ROOM_REACH:ROOM_REACH);
}
function stepLegs(v,walks,beat){
 v.legs.forEach((leg,j)=>{const phase=Math.sin(beat+j*Math.PI),strength=walks?Math.min(1,v.walkSpeed*15):0;
  leg.rotation.x=phase*.16*strength;leg.shin.rotation.x=Math.max(0,phase)*.22*strength;
  leg.position.y=.40+Math.max(0,phase)*.022*strength});
}
const WALK=.5; // how fast a doll makes room for another, in house units a second
export function createDolls(parent){
 const dolls=DOLLS.map((def,i)=>{const v=makeDoll(def);parent.add(v.root);
 const r=ROOMS.find(x=>x.id===def.room);v.root.position.set(r.x+.85,r.y+.12,.88);v.breathAt=i*2.2;return v});
 let previousSelection=null,visit=null,lookedAt=null,paused=false;
 // Where a doll is drawn: together in the liwan on the rain night, or on a short idle visit; her room is unchanged.
 const shownRoom=(state,d)=>gatherRoom(state)??(visit?.id===d.id?visit.room:d.room);
 return {dolls,targets:dolls.map(v=>v.hit),
  setLookedAt(value){lookedAt=value},
  setVisit(value){visit=value?{id:value.id,room:value.room}:null},
  ...playerHand(dolls,id=>{if(paused)return false;if(visit?.id===id)visit=null;return true}),
  greet(id){const v=dolls.find(x=>x.id===id);if(v)v.greetNow=true},greetAll(times){dolls.forEach((v,
   i)=>{if(Number.isFinite(times[i]))v.greetedAt=times[i]})},update(state,dt,selected,viewerYaw=0,viewerPitch=0){
  dolls.forEach(v=>{v.halo.visible=selected===v.id&&!v.carry});paused=state.paused;if(paused)return;
  const motion=!state.settings.reducedMotion&&!state.paused,t=state.elapsed;
  if(previousSelection!==null&&previousSelection!==selected){const doll=dolls.find(v=>v.id===selected);
  if(doll)doll.greetedAt=motion?t:-Infinity}previousSelection=selected;
  for(const v of dolls)if(v.greetNow){v.greetNow=false;v.greetedAt=motion?t:-Infinity}
  dolls.forEach((v,i)=>{
   const d=state.dolls.find(x=>x.id===v.id),at=shownRoom(state,d),r=ROOMS.find(x=>x.id===at),
     mates=state.dolls.filter(x=>shownRoom(state,x)===at),order=mates.indexOf(d);
   const base=mates.length>1?(order-(mates.length-1)/2)*1.08:(i===1?1.35:.80);
   const others=dolls.filter(o=>o!==v&&!o.carry&&o.room===at);
   if(v.room!==at&&!v.carry)v.root.position.set(r.x+base,r.y+.12,.88);v.room=at;
   const walk=motion&&d.action==='idle'?(mates.length>1?Math.sin(t*.13)*.10:Math.sin(t*.13+i*2)*.26):0;
   const previousX=v.root.position.x,near=lookedAt?.room===at?lookedAt:null,stand=stepAside(base+(near?0:walk),near);
   if(v.carry)carryStep(v,{room:r,x:r.x+base,still:!motion,dt,
     free:others.every(o=>Math.abs(o.root.position.x-r.x-base)>=.85)});
   else if(!motion)v.root.position.x=r.x+stand;
   else{const x=T.MathUtils.damp(previousX,r.x+stand,near?7:3,dt),step=near?Infinity:WALK*dt;
    v.root.position.x=T.MathUtils.clamp(x,previousX-step,previousX+step)}
   layContact(v);v.walkSpeed=v.carry?0:Math.abs(v.root.position.x-previousX)/Math.max(dt,.001);
   stepLegs(v,motion&&d.action==='idle',t*3.2+i);
   const k=wishGlowStrength(state,d.id);v.wishGlow.visible=k>0&&!v.carry;
   v.wishGlow.material.opacity=wishGlowOpacity(k,t,!motion);
   v.halo.visible=selected===d.id&&!v.carry;v.tea.visible=d.action==='tea';v.steam.update(t,d.action==='tea',!motion);
   v.comfortHearts.update(t,d.action==='soothe',!motion,d.lastCare);
   v.sleepCrescent.update(t,d.action==='rest',!motion);v.sparkles.visible=d.action==='play';
   v.sparkles.rotation.y=motion?t*.7:0;
   v.body.position.y=motion?(d.action==='play'?Math.abs(Math.sin(t*4.6))*.065:0):0;
   v.body.rotation.z=motion&&d.action==='play'?Math.sin(t*3.6)*.05:0;
   v.head.rotation.z=d.action==='rest'?.16:motion?Math.sin(t*.6+i)*.04:0;
   v.baseHeadYaw=motion?T.MathUtils.damp(v.baseHeadYaw||0,selected===d.id?
     T.MathUtils.clamp(Number.isFinite(viewerYaw)?viewerYaw:0,-.25,
     .25):Math.sin(t*.36+i)*.06,5,dt):0;v.head.rotation.y=v.baseHeadYaw;v.head.rotation.x=d.action==='rest'?.23:0;
   const openness=d.action==='rest'?.12:motion?blinkOpen(t,i):1;
   v.eyes.forEach(e=>closePortraitEye(e,openness));
   v.arms.forEach((a,j)=>{const sign=j===0?-1:1;a.rotation.y=0;
   a.rotation.z=sign*(d.action==='play'?.55+(motion?
     Math.sin(t*4)*.18:0):d.action==='soothe'?.50:d.action==='rest'?.46:.19);
   a.rotation.x=d.action==='tea'&&j===1?-1.2:d.action==='rest'?(j===0?-.88:-.68):0});
   // The hand carries the cup; wrist pitching must not spill its surface or tilt steam sideways.
   balanceWalk(v,d,t,i,motion);groundWalkingFeet(v,d,motion);
   gaze(v,selected,viewerYaw,motion,dt,d);express(v,d,!motion,dt);carePose(v,d,t,!motion);
   greeting(v,d,t,!motion);
   turnHead(v,d,state,{index:i,mates:mates.map(m=>dolls.find(o=>o.id===m.id)).filter(o=>!o.carry),selected,
     yaw:viewerYaw,pitch:viewerPitch,still:!motion,dt});
   dangle(v);hairFollow(v,t,!motion,dt);clothFollow(v,d,t,!motion,dt);levelCup(v);
  });
 },position(id){return dolls.find(v=>v.id===id)?.root.position.clone()}};
}
export function createGhost(parent){
 const root=new T.Group();parent.add(root);
 const material=new T.MeshStandardMaterial({color:0xf1e8e7,roughness:.64,transparent:true,opacity:.94,
   emissive:0xa39dc1,emissiveIntensity:.24,side:T.DoubleSide});
 const profile=[new T.Vector2(0,.79),new T.Vector2(.12,.77),new T.Vector2(.22,.67),new T.Vector2(.26,
   .51),new T.Vector2(.27,.28),new T.Vector2(.33,.07),new T.Vector2(.37,0)];
 const geo=new T.LatheGeometry(profile,48),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i),a=Math.atan2(z,x);
 pos.setY(i,y+(1-y/.79)*Math.sin(a*7)*.038)}geo.computeVertexNormals();
 root.add(new T.Mesh(geo,material));
 for(const sign of [-1,1]){ball(root,sign*.093,.49,.247,.035,.055,.018,P.ink);
 ball(root,sign*.15,.414,.232,.038,.019,.01,0xcca5b9);ball(root,sign*.091-.009,.51,.267,.009,.012,.004,P.cream)}
 const mouth=ball(root,0,.37,.277,.020,.028,.010,0x9a7e97);
 const smile=new T.Mesh(new T.TorusGeometry(.033,.004,4,16,Math.PI*.78),mat(0x9a7e97));
 smile.name='visitor-smile';smile.position.set(.015,.368,.284);
 smile.rotation.z=Math.PI*1.1;smile.visible=false;root.add(smile);
 const halo=new T.Sprite(new T.SpriteMaterial({map:softTexture(),color:0xb8b1f2,
   opacity:.16,transparent:true,depthWrite:false,
   blending:T.AdditiveBlending}));halo.scale.set(1.45,1.65,1);halo.position.y=.36;root.add(halo);
 const hit=new T.Mesh(new T.SphereGeometry(.58,8,6),new T.MeshBasicMaterial({visible:false}));
 hit.position.y=.35;hit.userData.ghost=true;root.add(hit);
 root.position.set(3.36,5.38,.95);root.visible=false;
 let greetedAt=-Infinity,known=0;
 return {root,hit,update(t,night,reduced,discoveries=0){
  const count=Number.isFinite(discoveries)?Math.max(0,discoveries):0;
  if(count>known)greetedAt=t;known=count;const greeted=count>0;
  root.userData.greeted=greeted;smile.visible=greeted;mouth.visible=!greeted;
  halo.material.color.set(greeted?0xedd4b3:0xb8b1f2);root.visible=night;
  const nod=!reduced&&t-greetedAt<2?Math.sin(Math.max(0,t-greetedAt)/2*Math.PI)*.06:0;
  root.position.y=5.38+(reduced?0:Math.sin(t*1.25)*.10)-nod;
  root.rotation.z=reduced?0:Math.sin(t*.7)*.045;root.rotation.y=reduced?0:Math.sin(t*.45)*.14;
 }};
}
