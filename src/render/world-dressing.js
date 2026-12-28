import * as T from 'three';
import {box,ball,cylinder,ring} from './primitives.js';

// World dressing (owner, 2026-12-27: "world dressing"): what somebody put down a moment ago and will come back for.
// Every thing belongs to the doll of its room and says what they were doing. They keep out of the way: off the lane the
// dolls walk, off the places where the player's own things go, clear of all that can be touched. They are painted like
// the house, so they join its one batch.
export const LANE={x:[-1.45,1.75],z:[.55,1.25]}; // dolls.js
const LINEN=0xefe3cf,ROSE=0xc98a98,MINT=0x93ae9c,STRAW=0xc9a76f,STRAW_DARK=0xa98552,LEMON=0xe6bf4f,LEAF=0x6f8f62;
const BLUE=0x8398ad,WOOD=0x9a6a48,IRON=0x6b6266,PLUM=0x8d6a86,PAPER=0xb9cbd6;
// A thin rod from a to b, six-sided: a stem, a needle, a stitch of straw.
function rod(g,a,b,r,color,end=r){
 const from=new T.Vector3(...a),to=new T.Vector3(...b),o=cylinder(g,
   ...from.clone().add(to).multiplyScalar(.5).toArray(),1,1,color);
 o.geometry=new T.CylinderGeometry(end,r,from.distanceTo(to),6);o.scale.set(1,1,1);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to.sub(from).normalize());return o;
}
// Lina went to pick lemons: a round straw basket, its handle, five fruit and a linen cloth hanging over the rim.
function lemons(g,x,z){
 for(let i=0;i<4;i++)ring(g,x,.035+i*.045,z,.150+i*.012,.026,i%2?STRAW:STRAW_DARK,true);
 cylinder(g,x,.012,z,.150,.024,STRAW_DARK);
 const handle=new T.TorusGeometry(.185,.016,6,18,Math.PI),h=ball(g,x,.17,z,1,1,1,STRAW);h.geometry=handle;
   h.rotation.y=.5;
 for(const [a,r,y] of [[.4,.085,.19],[1.9,.080,.195],[3.3,.085,.185],[4.8,.075,.20],[0,.0,.235]]){
  const o=ball(g,x+Math.cos(a)*r,y,z+Math.sin(a)*r,.072,.056,.056,LEMON);o.rotation.set(0,a*1.7,.25)}
 const leaf=ball(g,x+.05,.285,z+.05,.055,.010,.026,LEAF);leaf.rotation.set(.2,.6,.3);
 const cloth=box(g,x+.165,.135,z+.075,.012,.17,.17,LINEN,true);cloth.rotation.set(0,-.42,.10);
}
// A scarf left half knitted on the sofa: a ball of mint wool with two needles in it, the finished part over the edge.
function knitting(g,x,z){
 ball(g,x,.112,z,.115,.112,.115,MINT);
 for(const [turn,tilt] of [[.3,.2],[1.4,-.5],[2.4,.9]]){const o=ring(g,x,.112,z,.112,.011,0xb4cab8);
   o.rotation.set(tilt,turn,0)}
 for(const s of [-1,1]){rod(g,[x-.05*s,.06,z-.06],[x+.15*s,.33,z+.06],.010,WOOD);
   ball(g,x+.15*s,.335,z+.06,.021,.021,.021,LINEN)}
 const stripe=k=>k%3===1?LINEN:MINT;
 for(let k=0;k<4;k++)box(g,x+.21,.016,z-.02+k*.062,.19,.030,.068,stripe(k),true);
 for(let k=0;k<5;k++)box(g,x+.21,-.012-k*.058,z+.232,.19,.064,.030,stripe(k+1),true);
}
// Sami's three rolls of cloth, leaning in the corner behind the wool.
function rolls(g,x,z){
 [[0,0,1.02,ROSE],[.17,.05,.86,LINEN],[.07,.20,.74,BLUE]].forEach(([dx,dz,h,c],i)=>{
  const a=[x+dx,.005,z+dz],b=[x+dx-.07,h,z+dz-.16-.02*i],o=rod(g,a,b,.068,c);
   o.geometry=new T.CylinderGeometry(.068,.068,h,14);
  const core=rod(g,b,[b[0]-.0021,b[1]+.03,b[2]-.0048],.024,WOOD);core.name='roll-core';
  const flap=box(g,a[0]+.055,h*.5,a[2]-.04,.012,h*.86,.06,c);flap.quaternion.copy(o.quaternion)});
}
// The cloth he folded for tomorrow, the shears lying on it and the tape measure hanging down the front.
function folded(g,x,z){
 [[.38,.080,.28,BLUE,.10],[.36,.065,.27,LINEN,-.06],[.33,.075,.25,ROSE,.05]].reduce((y,[w,h,d,c,turn])=>{
  for(const k of [0,1])box(g,x,y+h*(.25+k*.5),z,w-k*.012,h*.5-.003,d,c,true).rotation.y=turn;
  return y+h},0);
 const top=.234;
 for(const s of [-1,1]){rod(g,[x-.02,top,z+.03],[x+.14,top,z+.03+s*.030],.014,IRON,.004);
  ring(g,x-.095,top,z+.03+s*.044,.038,.011,WOOD,true);rod(g,[x-.065,top,z+.03+s*.028],[x-.015,top,z+.03],.011,IRON)}
 box(g,x+.10,top-.010,z+.09,.036,.007,.11,LEMON);box(g,x+.10,top-.115,z+.150,.036,.21,.007,LEMON);
}
// The picture book Noor stood up half open, at the foot of the bed, so as not to lose the page.
function story(g,x,z){
 for(const s of [-1,1]){const half=new T.Group();half.position.set(x,0,z);half.rotation.y=s*.62;g.add(half);
  box(half,s*.125,.17,0,.25,.34,.014,PLUM);box(half,s*.116,.17,-.018,.225,.315,.020,LINEN);
  if(s>0){ball(half,.125,.20,.009,.060,.060,.004,LEMON);box(half,.125,.085,.009,.13,.014,.004,LINEN)}}
}
// The boat she folded from a sheet of letter paper, under her lamp.
function boat(g,x,z){
 const hull=new T.Shape();hull.moveTo(-.085,0);hull.lineTo(.085,0);hull.lineTo(.145,.075);hull.lineTo(-.145,.075);
   hull.closePath();
 const sail=new T.Shape();sail.moveTo(-.075,.06);sail.lineTo(.075,.06);sail.lineTo(0,.19);sail.closePath();
 for(const [shape,deep] of [[hull,.075],[sail,.02]]){const o=box(g,x,0,z,1,1,1,PAPER);
  o.geometry=new T.ExtrudeGeometry(shape,{depth:deep,bevelEnabled:false}).translate(0,0,-deep/2);o.scale.set(1,1,1);
  o.rotation.y=.30}
}
// Where each was put down: x, z and the height of what it stands on (the floor .102, a rug .112, the sofa, the
// quilt, the night table).
export const THINGS={
 kitchen:[[lemons,-2.05,.30,.102]],
 parlor:[[knitting,-.36,-.45,.672]],
 studio:[[rolls,-2.05,-1.12,.102],[folded,-2.04,.28,.102]],
 bedroom:[[story,.17,.34,.853],[boat,1.49,-.74,.687]],
};
export function dressWorld(parent,room){
 for(const [make,x,z,y] of THINGS[room.id]??[]){
  const g=new T.Group();g.name='left-here:'+make.name;g.position.y=y;parent.add(g);make(g,x,z);
 }
}
