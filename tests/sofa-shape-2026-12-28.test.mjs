// The pink sofa is soft, stuffed and not a box (owner, 2026-12-28: "work on the sofa and cushions as they look like
// rectangles and squares"). The test reads the sofa as the built house has it: the vertices in the parlor's place and
// in the sofa's palette, in parlor coordinates (the parlor sits at x 2.4, y .26 in the house root).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import {ROOMS} from '../src/content.js';
const {createHouse}=await import('../src/render/house.js');
const {THINGS}=await import('../src/render/world-dressing.js');

const PAL={base:0xc88fa4,back:0xd5a2b4,seat:0xe4b8c4,pillowA:0xf1dec8,pillowB:0x91b8aa};
const REGION={x:[-.95,1.8],y:[.1,1.25],z:[-1.25,-.2]};
const parlor=ROOMS.find(r=>r.id==='parlor');
const OFFSET=new T.Vector3(parlor.x,parlor.y+.26,0);
const linear=hex=>{const c=new T.Color(hex);return [c.r,c.g,c.b]};
const PAL_LIN=Object.fromEntries(Object.entries(PAL).map(([k,hex])=>[k,linear(hex)]));
const same=(a,b)=>Math.abs(a[0]-b[0])<.002&&Math.abs(a[1]-b[1])<.002&&Math.abs(a[2]-b[2])<.002;
const inside=p=>p.x>=REGION.x[0]&&p.x<=REGION.x[1]&&p.y>=REGION.y[0]&&p.y<=REGION.y[1]&&p.z>=REGION.z[0]&&p.z<=REGION.z[1];

// Every sofa vertex (parlor coordinates, with its part) and every sofa triangle, read from the built scene.
function sofa(t){
 textureCanvas(t);
 const scene=new T.Scene();createHouse(scene);scene.updateMatrixWorld(true);
 const verts=[],tris=[];
 scene.traverse(o=>{
  if(!o.isMesh||!o.geometry?.attributes?.position)return;
  const g=o.geometry,pos=g.attributes.position,col=g.attributes.color,base=o.material?.color;
  const part=[];
  for(let i=0;i<pos.count;i++){
   const c=col?[col.getX(i),col.getY(i),col.getZ(i)]:base?[base.r,base.g,base.b]:null;
   const k=c&&Object.keys(PAL_LIN).find(name=>same(PAL_LIN[name],c));
   const p=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).sub(OFFSET);
   part.push(k&&inside(p)?{p,k}:null);
  }
  const index=g.index?Array.from(g.index.array):Array.from({length:pos.count},(_,i)=>i);
  for(let i=0;i<index.length;i+=3){const a=part[index[i]],b=part[index[i+1]],c=part[index[i+2]];
   if(a&&b&&c)tris.push([a,b,c])}
  for(const v of part)if(v)verts.push(v);
 });
 return {verts,tris,group:scene.getObjectByName('sofa')};
}
const of=(S,k)=>S.verts.filter(v=>v.k===k).map(v=>v.p);
// The top of one part under (x,z): the highest of its triangles that covers the point, read by interpolating the corners.
const surfaceAt=(S,k,x,z)=>{let top=null;
 for(const [a,b,c] of S.tris){if(a.k!==k||b.k!==k||c.k!==k)continue;
  const d=(b.p.z-c.p.z)*(a.p.x-c.p.x)+(c.p.x-b.p.x)*(a.p.z-c.p.z);if(Math.abs(d)<1e-9)continue;
  const l1=((b.p.z-c.p.z)*(x-c.p.x)+(c.p.x-b.p.x)*(z-c.p.z))/d,l2=((c.p.z-a.p.z)*(x-c.p.x)+(a.p.x-c.p.x)*(z-c.p.z))/d,l3=1-l1-l2;
  if(l1<-1e-6||l2<-1e-6||l3<-1e-6)continue;
  const y=l1*a.p.y+l2*b.p.y+l3*c.p.y;if(top===null||y>top)top=y}
 return top};
// The top edge of the back: the highest back vertex at each x where the back has vertices (x rounded to .01).
const topProfile=pts=>{const at=new Map();for(const p of pts){const k=Math.round(p.x*100)/100;at.set(k,Math.max(at.get(k)??-Infinity,p.y))}
 return [...at].filter(([x])=>x>=-.6&&x<=1.4).map(([,y])=>y)};
const spread=(pts,n)=>{const d=pts.map(p=>p.dot(n));return Math.max(...d)-Math.min(...d)};
// Fibonacci directions on the sphere: the smallest spread of a shape is its face normal.
const DIRS=(()=>{const out=[],g=Math.PI*(3-Math.sqrt(5)),N=1500;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),t=g*i;out.push(new T.Vector3(Math.cos(t)*r,y,Math.sin(t)*r))}return out})();

// The thickness of a throw cushion at its middle and at 85% of its half-width along its long axis.
function thickness(pts){
 const c=pts.reduce((s,p)=>s.add(p),new T.Vector3()).multiplyScalar(1/pts.length);
 const q=pts.map(p=>p.clone().sub(c));
 const n=DIRS.reduce((best,d)=>spread(q,d)<spread(q,best)?d:best,DIRS[0]);
 const u=new T.Vector3(...(Math.abs(n.x)<.9?[1,0,0]:[0,1,0])).cross(n).normalize(),w=n.clone().cross(u);
 // the cushion's own axis: the in-plane direction of least spread (a square's diagonal is wider than its sides)
 let major=u,ext=Infinity;for(let i=0;i<180;i++){const a=i*Math.PI/180,e=u.clone().multiplyScalar(Math.cos(a)).add(w.clone().multiplyScalar(Math.sin(a)));
  const s=spread(q,e);if(s<ext){ext=s;major=e}}
 const half=ext/2,along=p=>p.dot(major),thick=at=>{const band=q.filter(p=>Math.abs(along(p)-at)<.025);return band.length?spread(band,n):0};
 return {mid:thick(0),edge:thick(.85*half),bottom:Math.min(...pts.map(p=>p.y))};
}

test('the back of the sofa has a soft top edge: it varies in height by at least .04',t=>{
 const pts=of(sofa(t),'back');assert.ok(pts.length>20,'the back is in the house');
 const ok=topProfile(pts);assert.ok(ok.length>=3,'the back top is read');
 const varies=Math.max(...ok)-Math.min(...ok);assert.ok(varies>=.04,`top edge varies by ${varies.toFixed(3)}`);
});

test('each seat cushion is fuller in the middle: the crown stands at least .04 above its edge',t=>{
 const S=sofa(t);
 for(const X of [-.24,.40,1.04]){
  const mid=surfaceAt(S,'seat',X,-.55),edge=surfaceAt(S,'seat',X+.27,-.55);
  assert.ok(mid!==null&&edge!==null,`seat at ${X} is read`);
  assert.ok(mid-edge>=.04,`seat at ${X}: middle ${mid.toFixed(3)} edge ${edge.toFixed(3)}`);
 }
});

test('each throw cushion is at least 4 times as thick in the middle as near its edges',t=>{
 const S=sofa(t);
 for(const k of ['pillowA','pillowB']){const r=thickness(of(S,k));
  assert.ok(r.edge>0,`${k} edge is read`);
  assert.ok(r.mid>=4*r.edge,`${k}: middle ${r.mid.toFixed(3)} edge ${r.edge.toFixed(3)}`)}
});

test('no arm has a flat top: its highest band is narrow across the arm (roll, not a board)',t=>{
 const pts=of(sofa(t),'base').filter(p=>(p.x<-.6||p.x>1.4)&&p.y>.6);
 for(const [name,side] of [['left arm',p=>p.x<-.6],['right arm',p=>p.x>1.4]]){
  const arm=pts.filter(side);assert.ok(arm.length>20,`${name} is read`);
  const top=Math.max(...arm.map(p=>p.y)),band=arm.filter(p=>p.y>=top-.004);
  const ext=a=>Math.max(...band.map(p=>p[a]))-Math.min(...band.map(p=>p[a]));
  assert.ok(!(ext('x')>=.1&&ext('z')>=.2),`${name} top is flat: x ${ext('x').toFixed(3)} z ${ext('z').toFixed(3)}`);
 }
});

test('the sofa stays under the triangle limit (14,000)',t=>{
 const g=sofa(t).group;assert.ok(g,'the sofa group is in the house');
 const n=g.userData.triangles;assert.ok(n<14000,`${n} triangles in ${g.userData.parts} parts`);
});

test('the things lying on the sofa touch its surface within .02',t=>{
 const S=sofa(t);
 const [make,x,z,y]=THINGS.parlor[0];
 const under=surfaceAt(S,'seat',x,z);
 assert.ok(under!==null,'the surface under the knitting is read');
 assert.ok(Math.abs(under-y)<=.02,`${make.name} rests at ${y.toFixed(3)}, the seat is at ${under.toFixed(3)}`);
 for(const k of ['pillowA','pillowB']){const pts=of(S,k),low=pts.reduce((a,b)=>b.y<a.y?b:a);
  const floor=surfaceAt(S,'seat',low.x,low.z);assert.ok(floor!==null,`${k} foot is read`);
  assert.ok(Math.abs(low.y-floor)<=.02,`${k} lowest point ${low.y.toFixed(3)} against the seat ${floor.toFixed(3)}`)}
});
