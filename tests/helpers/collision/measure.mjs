// Collision measure: real world-space triangles. Shortlist by AABB, then Moller triangle-triangle (used by tests/collisions-2026-12-28.test.mjs).
import * as T from 'three';
const GENERIC=/^(Group|Mesh|Object3D|Sprite|LineSegments|Line|)$/;
export function shown(o){for(let n=o;n;n=n.parent)if(!n.visible)return false;return true}
export function isSolid(m){const ms=[m.material].flat();
 return ms.every(x=>x&&x.visible!==false&&!x.transparent&&x.depthWrite!==false&&x.opacity>=1)}
// the nearest named ancestor: the object a part belongs to
export function ownerOf(m){for(let n=m;n&&!n.isScene;n=n.parent)if(n.userData?.owner)return n.userData.owner;for(let n=m;n&&!n.isScene;n=n.parent){if(n.userData?.object)return n.userData.object;if(n.name&&!GENERIC.test(n.name)){const f=/^foliage-[a-z]+-([a-z]+)$/.exec(n.name);return f?"foliage-"+f[1]:n.name}}
 return 'anon:'+(m.parent?.uuid??m.uuid)}
// all visible solid triangles of a mesh, in world space; instanced meshes expand per instance
export function meshTris(m){
 const g=m.geometry;if(!g?.attributes?.position)return null;
 const pos=g.attributes.position.array,idx=g.index?g.index.array:null;const nT=(idx?idx.length:pos.length/3)/3;
 const mats=m.isInstancedMesh?[]:[m.matrixWorld.elements];
 if(m.isInstancedMesh){const a=new Float64Array(16),ins=m.instanceMatrix.array;
  for(let i=0;i<m.count;i++){const off=i*16;const e=new Float64Array(16);
   const w=m.matrixWorld.elements,s=ins;for(let r=0;r<4;r++)for(let c=0;c<4;c++){let v=0;for(let k=0;k<4;k++)v+=w[k*4+r]*s[off+c*4+k];e[c*4+r]=v}
   mats.push(e)}}
 const out=[];
 for(const e of mats){
  const tri=new Float64Array(nT*9);
  for(let t=0;t<nT;t++)for(let k=0;k<3;k++){const vi=idx?idx[t*3+k]:t*3+k;const x=pos[vi*3],y=pos[vi*3+1],z=pos[vi*3+2];
   tri[t*9+k*3]=e[0]*x+e[4]*y+e[8]*z+e[12];tri[t*9+k*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];tri[t*9+k*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}
  out.push(tri)}
 return out;
}
export function boxOf(tri){let a=[Infinity,Infinity,Infinity],b=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<tri.length;i+=3){for(let k=0;k<3;k++){if(tri[i+k]<a[k])a[k]=tri[i+k];if(tri[i+k]>b[k])b[k]=tri[i+k]}}return {a,b}}
// Moller triangle-triangle. P,Q: 9 numbers at offsets po,qo. returns 0 none, 1 crosses, 2 coplanar
const EPS=1e-12;
function sub(a,ao,b,bo){return [a[ao]-b[bo],a[ao+1]-b[bo+1],a[ao+2]-b[bo+2]]}
function cross(u,v){return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]}
function dot(u,v){return u[0]*v[0]+u[1]*v[1]+u[2]*v[2]}
function interval(vp,dv){let lo=Infinity,hi=-Infinity;
 const add=x=>{if(x<lo)lo=x;if(x>hi)hi=x};
 for(let i=0;i<3;i++){const j=(i+1)%3;
  if(dv[i]===0)add(vp[i]);
  else if(dv[j]!==0&&(dv[i]>0)!==(dv[j]>0))add(vp[i]+(vp[j]-vp[i])*dv[i]/(dv[i]-dv[j]))}
 return lo===Infinity?null:[lo,hi]}
export function triTri(P,po,Q,qo){
 const q0=[Q[qo],Q[qo+1],Q[qo+2]],n2=cross(sub(Q,qo+3,Q,qo),sub(Q,qo+6,Q,qo)),d2=-dot(n2,q0);
 const du=[0,1,2].map(i=>dot(n2,[P[po+i*3],P[po+i*3+1],P[po+i*3+2]])+d2);
 for(let i=0;i<3;i++)if(Math.abs(du[i])<EPS)du[i]=0;
 if(du[0]*du[1]>0&&du[0]*du[2]>0)return 0;
 const p0=[P[po],P[po+1],P[po+2]],n1=cross(sub(P,po+3,P,po),sub(P,po+6,P,po)),d1=-dot(n1,p0);
 const dv=[0,1,2].map(i=>dot(n1,[Q[qo+i*3],Q[qo+i*3+1],Q[qo+i*3+2]])+d1);
 for(let i=0;i<3;i++)if(Math.abs(dv[i])<EPS)dv[i]=0;
 if(dv[0]*dv[1]>0&&dv[0]*dv[2]>0)return 0;
 if(du.every(x=>x===0))return 2;
 const D=cross(n1,n2);const ax=Math.abs(D[0])>=Math.abs(D[1])?(Math.abs(D[0])>=Math.abs(D[2])?0:2):(Math.abs(D[1])>=Math.abs(D[2])?1:2);
 const vp=[0,1,2].map(i=>P[po+i*3+ax]),vq=[0,1,2].map(i=>Q[qo+i*3+ax]);
 const I1=interval(vp,du),I2=interval(vq,dv);
 if(!I1||!I2)return 0;
 return (Math.max(I1[0],I2[0])<=Math.min(I1[1],I2[1])+1e-9)?1:0;
}
// depth proxy of a crossing pair: how far each triangle's corners stand past the other's plane (the thinner side)
export function crossDepth(P,po,Q,qo){
 const n2=cross(sub(Q,qo+3,Q,qo),sub(Q,qo+6,Q,qo)),d2=-dot(n2,[Q[qo],Q[qo+1],Q[qo+2]]);
 const n1=cross(sub(P,po+3,P,po),sub(P,po+6,P,po)),d1=-dot(n1,[P[po],P[po+1],P[po+2]]);
 const l2=Math.hypot(...n2)||1,l1=Math.hypot(...n1)||1;let mp=0,mq=0;
 for(let i=0;i<3;i++){mp=Math.max(mp,Math.abs(dot(n2,[P[po+i*3],P[po+i*3+1],P[po+i*3+2]])+d2)/l2);
  mq=Math.max(mq,Math.abs(dot(n1,[Q[qo+i*3],Q[qo+i*3+1],Q[qo+i*3+2]])+d1)/l1)}
 return Math.min(mp,mq);
}
export function overlapBoxes(A,B,eps=0){return A.a[0]<=B.b[0]+eps&&B.a[0]<=A.b[0]+eps&&A.a[1]<=B.b[1]+eps&&B.a[1]<=A.b[1]+eps&&A.a[2]<=B.b[2]+eps&&B.a[2]<=A.b[2]+eps}
export function chainOf(m){const out=[];for(let n=m.parent;n&&!n.isScene&&out.length<5;n=n.parent)out.push((n.name||n.type)+(n.userData?.owner?'*':''));return out.join(' < ')}
// collect the solids shown now
export function collectSolids(scene){
 const items=[];scene.updateMatrixWorld(true);
 scene.traverse(m=>{if(!m.isMesh&&!m.isInstancedMesh)return;if(!shown(m))return;if(!isSolid(m))return;
  const parts=meshTris(m);if(!parts)return;
  parts.forEach((tri,k)=>{if(!tri.length)return;items.push({mesh:m,name:m.name||m.type,owner:ownerOf(m),tri,box:boxOf(tri),part:k,chain:chainOf(m)})})});
 return items;
}
// triangle crossing between two mesh items, through a grid over B's triangles (cells of CELL units)
const CELL=.08,BIG=600;
export const STEP=99.9/2**24; // one depth step of a 24-bit buffer, orthographic near .1 far 100
export const NEAR=1e-4;
export function pairCrossings(A,B){
 let n=0,depth=0,at=null;const fights=[];let fightAt=null;const ta=A.tri,tb=B.tri;const na=ta.length/9,nb=tb.length/9;
 const inside=(t,o,box)=>{if(Math.max(t[o],t[o+3],t[o+6])<box.a[0]||Math.min(t[o],t[o+3],t[o+6])>box.b[0])return false;
  if(Math.max(t[o+1],t[o+4],t[o+7])<box.a[1]||Math.min(t[o+1],t[o+4],t[o+7])>box.b[1])return false;
  return !(Math.max(t[o+2],t[o+5],t[o+8])<box.a[2]||Math.min(t[o+2],t[o+5],t[o+8])>box.b[2])};
 const ia=[];for(let i=0;i<na;i++)if(inside(ta,i*9,B.box))ia.push(i*9);
 const ib=[];for(let i=0;i<nb;i++)if(inside(tb,i*9,A.box))ib.push(i*9);
 if(!ia.length||!ib.length)return {n,depth,at,fights,fightAt};
 const grid=new Map(),big=[];const key=(x,y,z)=>x+','+y+','+z;
 const span=(t,o)=>[Math.min(t[o],t[o+3],t[o+6]),Math.min(t[o+1],t[o+4],t[o+7]),Math.min(t[o+2],t[o+5],t[o+8]),
  Math.max(t[o],t[o+3],t[o+6]),Math.max(t[o+1],t[o+4],t[o+7]),Math.max(t[o+2],t[o+5],t[o+8])];
 for(const o of ib){const [x0,y0,z0,x1,y1,z1]=span(tb,o);
  const cx0=Math.floor(x0/CELL),cx1=Math.floor(x1/CELL),cy0=Math.floor(y0/CELL),cy1=Math.floor(y1/CELL),cz0=Math.floor(z0/CELL),cz1=Math.floor(z1/CELL);
  if((cx1-cx0+1)*(cy1-cy0+1)*(cz1-cz0+1)>BIG){big.push(o);continue}
  for(let x=cx0;x<=cx1;x++)for(let y=cy0;y<=cy1;y++)for(let z=cz0;z<=cz1;z++){const k=key(x,y,z);let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(o)}}
 const stamp=new Map();let sid=0;
 for(const p of ia){const [x0,y0,z0,x1,y1,z1]=span(ta,p);
  const cx0=Math.floor(x0/CELL),cx1=Math.floor(x1/CELL),cy0=Math.floor(y0/CELL),cy1=Math.floor(y1/CELL),cz0=Math.floor(z0/CELL),cz1=Math.floor(z1/CELL);
  const cand=[];sid++;const seen=(q)=>{if(stamp.get(q)===sid)return false;stamp.set(q,sid);return true};
  for(let x=cx0;x<=cx1;x++)for(let y=cy0;y<=cy1;y++)for(let z=cz0;z<=cz1;z++){const l=grid.get(key(x,y,z));
   if(l)for(const q of l)if(seen(q))cand.push(q)}
  for(const q of big)if(seen(q))cand.push(q);
  for(const q of cand){
   const r=triTri(ta,p,tb,q);
   if(r===1){n++;const d=crossDepth(ta,p,tb,q);if(d>depth)depth=d;
    if(!at)at=[(ta[p]+ta[p+3]+ta[p+6])/3,(ta[p+1]+ta[p+4]+ta[p+7])/3,(ta[p+2]+ta[p+5]+ta[p+8])/3]}
   else if(r===2||r===0){const g=r===2?0:planeGap(ta,p,tb,q);
    if(g!==null&&g<NEAR&&coplanarOverlap(ta,p,tb,q)){fights.push(g);if(!fightAt)fightAt=[(ta[p]+ta[p+3]+ta[p+6])/3,(ta[p+1]+ta[p+4]+ta[p+7])/3,(ta[p+2]+ta[p+5]+ta[p+8])/3];}}
  }
 }
 return {n,depth,at,fights,fightAt};
}

// 2D overlap of two coplanar triangles (separating axis test), projected on the dominant normal axis
export function coplanarOverlap(P,po,Q,qo){
 const n=cross(sub(P,po+3,P,po),sub(P,po+6,P,po));const k=Math.abs(n[0])>=Math.abs(n[1])&&Math.abs(n[0])>=Math.abs(n[2])?0:Math.abs(n[1])>=Math.abs(n[2])?1:2;
 const u=(k+1)%3,v=(k+2)%3;
 const pa=[0,1,2].map(i=>[P[po+i*3+u],P[po+i*3+v]]),qa=[0,1,2].map(i=>[Q[qo+i*3+u],Q[qo+i*3+v]]);
 const area=t=>(t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[2][0]-t[0][0])*(t[1][1]-t[0][1]);
 if(Math.abs(area(pa))<1e-12||Math.abs(area(qa))<1e-12)return false;
 for(const tri of [pa,qa])for(let i=0;i<3;i++){const a=tri[i],b=tri[(i+1)%3];const ax=[-(b[1]-a[1]),b[0]-a[0]];
  const proj=t=>{let lo=Infinity,hi=-Infinity;for(const p of t){const d=p[0]*ax[0]+p[1]*ax[1];if(d<lo)lo=d;if(d>hi)hi=d}return [lo,hi]};
  const x=proj(pa),y=proj(qa);if(x[1]<=y[0]+1e-9||y[1]<=x[0]+1e-9)return false}
 return true;
}
// near-coplanar: both triangles' planes parallel, every corner of each within `tol` of the other's plane
export function planeGap(P,po,Q,qo){
 const n1=cross(sub(P,po+3,P,po),sub(P,po+6,P,po)),n2=cross(sub(Q,qo+3,Q,qo),sub(Q,qo+6,Q,qo));
 const l1=Math.hypot(...n1),l2=Math.hypot(...n2);if(l1<1e-14||l2<1e-14)return null;
 const c=dot(n1,n2)/(l1*l2);if(Math.abs(c)<.99999)return null;
 let g=0;for(let i=0;i<3;i++){g=Math.max(g,Math.abs(dot(n1,[Q[qo+i*3],Q[qo+i*3+1],Q[qo+i*3+2]])-dot(n1,[P[po],P[po+1],P[po+2]]))/l1);
  g=Math.max(g,Math.abs(dot(n2,[P[po+i*3],P[po+i*3+1],P[po+i*3+2]])-dot(n2,[Q[qo],Q[qo+1],Q[qo+2]]))/l2)}
 return g;
}
// one ray from point p toward the camera: is anything solid in between (not counting the two items)? 
export function occluded(p,eye,items,skip,eps=.01){
 const d=[eye[0]-p[0],eye[1]-p[1],eye[2]-p[2]];const L=Math.hypot(...d);const u=d.map(v=>v/L);
 for(const it of items){if(it===skip[0]||it===skip[1])continue;const b=it.box;
  // slab test of the segment p->eye against the item box
  let t0=eps,t1=L;let miss=false;
  for(let k=0;k<3&&!miss;k++){if(Math.abs(u[k])<1e-12){if(p[k]<b.a[k]||p[k]>b.b[k])miss=true}else{let a=(b.a[k]-p[k])/u[k],c=(b.b[k]-p[k])/u[k];if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1)miss=true}}
  if(miss)continue;
  for(const tri of it.tri_list??[]){}
  for(let i=0;i<it.tri.length;i+=9){if(rayTri(p,u,it.tri,i,t0,t1))return true}
 }
 return false;
}
function rayTri(o,d,t,i,tmin,tmax){
 const e1=[t[i+3]-t[i],t[i+4]-t[i+1],t[i+5]-t[i+2]],e2=[t[i+6]-t[i],t[i+7]-t[i+1],t[i+8]-t[i+2]];
 const h=cross(d,e2),a=dot(e1,h);if(Math.abs(a)<1e-12)return false;const f=1/a;
 const s=[o[0]-t[i],o[1]-t[i+1],o[2]-t[i+2]],uu=f*dot(s,h);if(uu<0||uu>1)return false;
 const q=cross(s,e1),vv=f*dot(d,q);if(vv<0||uu+vv>1)return false;const tt=f*dot(e2,q);return tt>tmin&&tt<tmax;
}
