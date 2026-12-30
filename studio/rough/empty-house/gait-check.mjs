// ROUGH: the walk by itself, without a picture: how far the standing foot slides, straight on, with a start and a stop.
import * as T from 'three';
import {HIP,KNEE,SMALL,LEG_X} from '../../../src/render/doll-measures.js';
import {createGait} from './gait.js';
function doll(){const root=new T.Group();root.scale.setScalar(SMALL);const body=new T.Group();root.add(body);
 const legs=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*LEG_X,HIP,0);l.shin=new T.Group();l.shin.position.y=KNEE-HIP;l.add(l.shin);l.foot=new T.Group();l.shin.add(l.foot);body.add(l);return l});
 return {root,body,legs,arms:[new T.Group(),new T.Group()],room:'kitchen'}}
export function walk({old=false,yaw=Math.PI/2,way=2,speed=.5,dt=1/60}={}){
 globalThis.ownOldGait=old;const v=doll(),said=[],gait=createGait((...a)=>said.push(a)),dir=[Math.sin(yaw),Math.cos(yaw)];v.root.rotation.y=yaw;let gone=0,now=0,t=0,steps=0;
 for(let i=0;i<60*8;i++){t+=dt;const want=gone<way?speed*Math.min(1,(way-gone)/.12+.08):0;now+=(want-now)*Math.min(1,dt*9);const d=gone<way?now*dt:0;gone+=d;v.root.position.x+=dir[0]*d;v.root.position.z+=dir[1]*d;
  v.body.position.set(0,0,0);v.body.rotation.set(0,0,0);
  v.legs.forEach((leg,j)=>{const p=Math.sin(t*3.2+j*Math.PI),k=Math.min(1,d/dt*15);leg.rotation.x=p*.16*k;leg.shin.rotation.x=Math.max(0,p)*.22*k;leg.position.y=HIP+Math.max(0,p)*.022*k});
  if(gait(v,dt,false))steps++}
 return {slide:said[0]?.[2],way:said[0]?.[4],steps}}
if(process.argv[1]?.endsWith('gait-check.mjs')){console.log('old ',walk({old:true}));console.log('new ',walk());console.log('new, slow',walk({speed:.25}));console.log('new, 30 frames',walk({dt:1/30}))}
