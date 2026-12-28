// Reflection probes (owner, 2026-12-27: "reflection probe"). The shiny things of a room (brass, glaze, glass eyes,
// window glass, waxed wood) reflect that room, not the one warm studio painted for every room. One picture per room,
// by day and by night, taken from the real house; box projection puts the reflected walls where the walls are.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
const R=await import('../src/render/reflection-room.js');
const {ROOMS}=await import('../src/content.js');

test('each room takes its own picture; the rooms share a wall with no gap and no overlap',()=>{
 ROOMS.forEach((r,i)=>{const w=R.roomWeights(r.x,r.y+R.HOUSE_LIFT+1.2);assert.ok(Math.abs(w[i]-1)<1e-9,r.id)});
 for(const [x,y] of [[0,0],[-.2,3.4],[.3,3.6],[-3,.5],[9,9],[0,3.46]]){
  const w=R.roomWeights(x,y);assert.ok(Math.abs(w.reduce((a,b)=>a+b,0)-1)<1e-9,`${x},${y}`);
  assert.ok(w.every(v=>v>=0&&v<=1));
 }
 const wall=R.roomWeights(0,0);assert.ok(Math.abs(wall[0]-wall[1])<1e-9&&wall[0]>.4&&wall[0]<.6,'the pillar line splits evenly');
});
test('a shiny surface takes its room; a rough one keeps the studio light it has always had',()=>{
 assert.equal(R.shineWeight(.25),1);assert.equal(R.shineWeight(.34),1);assert.equal(R.shineWeight(.96),0);
 let last=2;for(let r=.1;r<=1;r+=.05){const s=R.shineWeight(r);assert.ok(s<=last+1e-12,`falls with roughness at ${r}`);last=s}
});
test('box projection meets the room walls: a ray leaves the room at the wall it hits, the open front stays open',()=>{
 ROOMS.forEach((r,i)=>{
  const {min,max,at}=R.roomBox(i);
  for(let k=0;k<3;k++)assert.ok(min[k]<at[k]&&at[k]<max[k],`${r.id} centre is inside on axis ${k}`);
  const side=R.boxDirection(at,[1,0,0],min,max,at);
  assert.ok(Math.abs(side[0]-(max[0]-at[0]))<1e-9&&Math.abs(side[1])<1e-4,r.id);
  const front=R.boxDirection(at,[0,0,1],min,max,at);assert.ok(Math.abs(front[2]-(max[2]-at[2]))<1e-9,'the front is the box edge');
  const d=R.boxDirection(at,[.6,.8,0],min,max,at);const p=d.map((v,k)=>at[k]+v);
  assert.ok(p.some((v,k)=>Math.abs(v-min[k])<1e-9||Math.abs(v-max[k])<1e-9),'the hit lies on a face');
 });
});
test('the picture is one octahedral tile per room and per light, read back exactly',()=>{
 for(let k=0;k<200;k++){
  const v=[0,0,0].map(()=>Math.random()*2-1),n=Math.hypot(...v)||1,d=v.map(c=>c/n);
  const e=R.octEncode(d);assert.ok(e.every(c=>c>=0&&c<=1));
  const back=R.octDecode(e);assert.ok(d.reduce((s,c,i)=>s+c*back[i],0)>.999999,'round trip');
 }
 for(const [room,night] of [[0,0],[3,1],[2,0]]){
  const [u0,v0,u1,v1]=R.tileRect(room,night);
  assert.ok(Math.abs(u0-room/4)<1e-9&&Math.abs(u1-(room+1)/4)<1e-9&&Math.abs(v0-night/2)<1e-9&&Math.abs(v1-(night+1)/2)<1e-9);
 }
});
test('the patch goes into a shiny material once, and a basic material is left alone',()=>{
 const m=new T.MeshPhysicalMaterial({roughness:.3,metalness:1});
 assert.equal(R.reflectRooms(m),m);R.reflectRooms(m);
 const s={uniforms:{},vertexShader:'#include <common>\n#include <worldpos_vertex>\nvoid main(){}',
  fragmentShader:'#include <common>\n#include <envmap_physical_pars_fragment>\n#include <lights_fragment_maps>\nvoid main(){}'};
 m.onBeforeCompile(s,{});
 assert.match(s.fragmentShader,/uniform sampler2D uRoomAtlas/);assert.match(s.fragmentShader,/getStudioRadiance\(/);
 assert.match(s.vertexShader,/vRoomP=/);assert.ok(s.uniforms.uRoomAtlas&&s.uniforms.uRoomOn);
 assert.equal(s.fragmentShader.split('vec3 getIBLRadiance(').length-1,1,'one radiance function, the room one');
 assert.match(m.customProgramCacheKey(),/rooms/);
 const basic=new T.MeshBasicMaterial();assert.equal(R.reflectRooms(basic),basic);assert.equal(basic.onBeforeCompile.length,0);
});
test('a portrait is drawn with the studio alone, and the rooms come back after it',()=>{
 R.ROOM_UNIFORMS.uRoomOn.value=1;
 let inside=null;const out=R.withoutRooms(()=>{inside=R.ROOM_UNIFORMS.uRoomOn.value;return 'drawn'});
 assert.equal(inside,0);assert.equal(out,'drawn');assert.equal(R.ROOM_UNIFORMS.uRoomOn.value,1);
});
test('a doll walking from one room to the next takes the picture in small steps: nothing jumps',()=>{
 const worst=(pts)=>{let prev=R.roomWeights(...pts[0]),m=0;for(const p of pts.slice(1)){const w=R.roomWeights(...p);
  m=Math.max(m,...w.map((v,i)=>Math.abs(v-prev[i])));prev=w}return m};
 const walks=[],across=(y)=>{const s=[];for(let x=-3;x<=3;x+=.01)s.push([x,y]);return s};
 walks.push(across(1.46),across(4.66));
 const up=[];for(let y=0;y<=6;y+=.01)up.push([-2.4,y]);walks.push(up);
 for(const [i,s] of walks.entries())assert.ok(worst(s)<.05,`walk ${i}: ${worst(s)}`);
});
