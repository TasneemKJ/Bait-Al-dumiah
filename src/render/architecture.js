import * as T from 'three';
import {seeded} from './foliage.js';

// Procedural architecture (owner, 2026-12-27: "procedural architecture"): the roof and the stone posts are laid
// by rules
// with a seed, as a roofer and a mason would, not stamped piece by piece. Same outline, place and colours as
// before; the
// same seed lays the same house every time.
export const ROOF={seed:1227,courses:13,across:8,step:.40,wide:.525,from:-2.135,slope:.355,lap:.10};
const CLAY=[0xa8755d,0x9c644e,0xb18064];
// The tiles of one slope. Every course overlaps the one below it, its joints fall on the middle of that one's
// tiles, and
// each tile lies, tilts and was fired a little differently: about one in nine is clearly darker or paler.
export function roofTiles(sign){
 const rnd=seeded(ROOF.seed+(sign>0?1:0)),out=[],{courses,across,step,wide,from,slope,lap}=ROOF;
 const end=from+wide*(across-1)+wide/2;
 const off=q=>(rnd()-.5)*2*q;
 for(let c=0;c<courses;c++)for(let i=0;i<across;i++){
  const start=c%2?0:-wide/2; // every other course begins with half a tile
  const a=Math.max(from,from+start+i*wide),b=Math.min(end,from+start+(i+1)*wide);
  if(b-a<.08)continue;
  const fired=rnd()<.11?(rnd()<.6?.76:1.17):1+off(.10),x=.20+c*step+off(.012);
  out.push({at:[sign*x,8.425-x*.3707+off(.006),(a+b)/2],size:[step+.10,.060*(c===courses-1?1.35:1),b-a-.022],
   turn:[off(.012),off(.022),-sign*(slope-lap+off(.022))],color:CLAY[Math.floor(rnd()*3)],fired});
 }
 return out;
}
// Half-round caps ride the ridge from back to front, each one lapping over the last.
export function ridgeCaps(){
 const rnd=seeded(ROOF.seed+7),out=[],n=8,long=(ROOF.wide*(ROOF.across-1)+.30)/n;
 for(let i=0;i<n;i++)out.push({at:[0,8.395+(rnd()-.5)*.012,ROOF.from-.06+long*(i+.5)],long:long+.07,
  color:CLAY[Math.floor(rnd()*3)],fired:.90+rnd()*.16});
 return out;
}
// A post of dressed stone: twenty courses of uneven height from the same foot to the same top, every third one dark.
export function pierCourses(seed,count=20){
 const rnd=seeded(seed),raw=Array.from({length:count},()=>.72+rnd()*.62),foot=.0325,top=6.1225,joint=.012;
 const k=(top-foot-joint*(count-1))/raw.reduce((a,b)=>a+b,0);let y=foot;
 return raw.map((r,i)=>{const h=r*k,out={y:y+h/2,h,dx:(rnd()-.5)*.018,dz:rnd()*.014,dark:i%3===0,tone:.90+rnd()*.17};
  y+=h+joint;return out});
}
const tint=(color,k)=>new T.Color(color).multiplyScalar(k).getHex();
// `box` and `cylinder` are the house's own: rounded edges, its paint, one shared material a colour, batched with
// the rest.
export function layRoof(root,sign,box){
 for(const t of roofTiles(sign)){const o=box(root,...t.at,...t.size,tint(t.color,Math.round(t.fired*12)/12),true);
  o.rotation.set(...t.turn);o.name='roof-tile'}
}
export function layRidge(root,paint){
 for(const c of ridgeCaps()){
  const g=new T.CylinderGeometry(.150,.168,c.long,10,1,true,Math.PI/2,Math.PI);
  const o=new T.Mesh(g,paint(tint(c.color,Math.round(c.fired*12)/12)));
  o.rotation.set(Math.PI/2-.05,0,0);o.position.set(...c.at);o.castShadow=o.receiveShadow=true;
  o.name='roof-ridge';root.add(o)}
}
// An arch between two posts: wedge stones, pale and dark in turn, each cut square to the curve with an open joint and
// its own depth and shade. Until 29 December 2026 it was one bent band whose stripes ran into each other. The outline,
// foot to foot, is the band's own; the middle stone stands a little proud.
export const ARCH={seed:1229,stones:17,joint:.010,depth:.15,foot:2.44,rise:3.62,top:2.61,crown:3.77,half:2.24};
const PALE=0xe4ceb0,DARK=0x857666;
export function archStones(){
 const {seed,stones,joint,depth,foot,rise,top,crown,half}=ARCH,rnd=seeded(seed);
 const at=[],normal=[],uv=[],color=[],c=new T.Color();
 const low=t=>[-half+2*half*t,(1-t)**2*foot+2*t*(1-t)*rise+t*t*foot];
 const high=t=>[-half+2*half*t,(1-t)**2*top+2*t*(1-t)*crown+t*t*top];
 for(let i=0;i<stones;i++){
  const key=i===(stones-1)/2,gap=joint/(4*half),a=i/stones+gap,b=(i+1)/stones-gap,m=(a+b)/2;
  // the upper edge leans outward, so the joints point to the middle of the curve
  const lean=t=>t+(t-.5)*.012,shape=new T.Shape(),lift=key?.022:0;
  const under=[a,m,b].map(low),over=[b,m,a].map(t=>{const p=high(lean(t));return [p[0],p[1]+lift]});
  [...under,...over].forEach(([x,y],k)=>shape[k?'lineTo':'moveTo'](x,y));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:depth+(key?.018:0)-.012,bevelEnabled:true,bevelSize:.007,bevelOffset:-.007,
   bevelThickness:.007,bevelSegments:1,steps:1}).translate(0,0,-.022+rnd()*.010);
  c.setHex(i%2?DARK:PALE).multiplyScalar(.90+rnd()*.17);
  at.push(...g.attributes.position.array);normal.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array);
  for(let k=0;k<g.attributes.position.count;k++)color.push(c.r,c.g,c.b);g.dispose();
 }
 const out=new T.BufferGeometry(),set=(n,a,k)=>out.setAttribute(n,new T.Float32BufferAttribute(a,k));
 set('position',at,3);set('normal',normal,3);set('uv',uv,2);set('color',color,3);return out;
}
