import * as T from 'three';

// Ambient occlusion (owner, 2026-12-27). At load, once, the fixed house is measured: a small block of cells holds how
// far each place is from the nearest surface. A surface then looks a little way out from itself, at three distances:
// where something is nearer than it should be, the place is closed in and the soft light of the room reaches it less.
// The sun's own shadow is soft-shadow.js; the lamps cast none, so by night this is what sets furniture on the floor.
const STEP=.10,REACH=.72; // the size of a cell, and the furthest distance worth knowing, in house units
export const NEAR=[[.14,.45],[.34,.40],[.70,.30]]; // how far out it looks, and how much each look counts
export const DARK=[.40,.32,.36];                   // light left in a fully closed place, a share: plum, never black
const HOUSE={low:[-5.6,-.85,-2.3],high:[5.6,9.1,3.95]}; // its outermost cells are kept clear
const corner=[new T.Vector3(),new T.Vector3(),new T.Vector3()],inverse=new T.Matrix4(),place=new T.Matrix4();

// Every solid triangle under the roots. A group inside them marked noBatch (moves, or is taken away) is passed over.
function eachTriangle(roots,frame,give){
 if(frame)frame.updateWorldMatrix(true,true);inverse.copy(frame?.matrixWorld??place.identity()).invert();
 const visit=o=>{
  if(o.isMesh&&!o.material.transparent&&o.material.visible){
   const p=o.geometry.attributes.position,index=o.geometry.index,count=index?.count??p.count;
   place.multiplyMatrices(inverse,o.matrixWorld);
   for(let i=0;i<count;i+=3){
    for(let k=0;k<3;k++)corner[k].fromBufferAttribute(p,index?index.getX(i+k):i+k).applyMatrix4(place);give(corner)}}
  for(const c of o.children)if(!c.userData.noBatch)visit(c)};
 for(const root of roots){if(!frame)root.updateWorldMatrix(true,true);visit(root)}
}
// The cells round each point of a surface learn where it is; two sweeps there and back tell all the others.
function nearestPoints({low,size,roots,frame}){
 const [nx,ny,nz]=size,all=nx*ny*nz,at=new Float32Array(all*3),d2=new Float32Array(all).fill(1e9),far=(REACH+STEP)**2;
 const offer=(i,x,y,z,px,py,pz)=>{
  const a=low[0]+(x+.5)*STEP-px,b=low[1]+(y+.5)*STEP-py,c=low[2]+(z+.5)*STEP-pz,d=a*a+b*b+c*c;
  if(d<d2[i]){d2[i]=d;at[i*3]=px;at[i*3+1]=py;at[i*3+2]=pz}};
 const seed=(px,py,pz)=>{
  const x=Math.floor((px-low[0])/STEP-.5),y=Math.floor((py-low[1])/STEP-.5),z=Math.floor((pz-low[2])/STEP-.5);
  for(let k=0;k<8;k++){const a=x+(k&1),b=y+(k>>1&1),c=z+(k>>2);
   if(a>=0&&b>=0&&c>=0&&a<nx&&b<ny&&c<nz)offer(a+nx*(b+ny*c),a,b,c,px,py,pz)}};
 eachTriangle(roots,frame,([p,q,r])=>{
  // points along the two shorter sides, from the corner between them: a long strip is one row, not a hundred
  const pq=p.distanceTo(q),qr=q.distanceTo(r),rp=r.distanceTo(p),long=Math.max(pq,qr,rp);
  const [a,b,c]=long===qr?[p,q,r]:long===rp?[q,r,p]:[r,p,q],n=Math.ceil(a.distanceTo(b)/(STEP*.6));
  if(long<STEP*.6){seed((a.x+b.x+c.x)/3,(a.y+b.y+c.y)/3,(a.z+b.z+c.z)/3);return} // a leaf's or a round corner's
  const wide=a.distanceTo(c)/(STEP*.6);
  for(let i=0;i<=n;i++){const u=i/n,m=Math.ceil(wide*(1-u));
   for(let j=0;j<=m;j++){const v=m?(1-u)*j/m:0,w=1-u-v;
    seed(a.x*w+b.x*u+c.x*v,a.y*w+b.y*u+c.y*v,a.z*w+b.z*u+c.z*v)}}});
 const steps=[1,nx,nx*ny];
 const hear=(i,x,y,z,j)=>{if(d2[j]<far)offer(i,x,y,z,at[j*3],at[j*3+1],at[j*3+2])};
 for(let round=0;round<2;round++){
  for(let z=0,i=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++,i++){
   if(x)hear(i,x,y,z,i-steps[0]);if(y)hear(i,x,y,z,i-steps[1]);if(z)hear(i,x,y,z,i-steps[2])}
  for(let z=nz-1,i=all-1;z>=0;z--)for(let y=ny-1;y>=0;y--)for(let x=nx-1;x>=0;x--,i--){
   if(x<nx-1)hear(i,x,y,z,i+steps[0]);if(y<ny-1)hear(i,x,y,z,i+steps[1]);if(z<nz-1)hear(i,x,y,z,i+steps[2])}
 }
 return d2;
}
export function distanceField(roots,{low,high}=HOUSE,frame=null){
 const size=low.map((v,i)=>Math.ceil((high[i]-v)/STEP)),d2=nearestPoints({low,size,roots,frame});
 const data=Uint8Array.from(d2,d=>Math.round(255*Math.min(1,Math.sqrt(d)/REACH))),[nx,ny,nz]=size;
 for(let z=0,i=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++,i++)
  if(!x||!y||!z||x===nx-1||y===ny-1||z===nz-1)data[i]=255;
 return {data,size,low,step:STEP,reach:REACH};
}
function block(data,[x,y,z]){
 const t=new T.Data3DTexture(data,x,y,z);t.format=T.RedFormat;t.minFilter=t.magFilter=T.LinearFilter;
 t.unpackAlignment=1;t.name='house-distance';t.userData.shared=true;t.needsUpdate=true;return t;
}
// Every dressed surface shares these; until a house is measured, nothing is near anything.
export const SHADE={nzAway:{value:block(new Uint8Array([255]),[1,1,1])},nzLow:{value:new T.Vector3()},
 nzSpan:{value:new T.Vector3(1,1,1)}};
export function shadeFrom(house,courtyard){
 // only what is always there: the sewing chair and the ceiling are hidden while sewing, and would leave shade behind
 const still=[house.staticRoot,courtyard.staticRoot];
 const field=distanceField(still,HOUSE,house.root);
 SHADE.nzAway.value.dispose();SHADE.nzAway.value=block(field.data,field.size);
 SHADE.nzLow.value.set(...field.low).add(house.root.getWorldPosition(new T.Vector3()));
 SHADE.nzSpan.value.set(...field.size.map(n=>1/(n*STEP)));return field;
}
const vec=v=>`vec3(${v.map(n=>n.toFixed(3)).join()})`;
export const SHADE_VERTEX=`vAt=(modelMatrix*vec4(position,1.)).xyz;vOut=mat3(modelMatrix)*(normal/(nzS*nzS));
#ifdef FLIP_SIDED
 vOut=-vOut;
#endif`;
export const SHADE_READ=`varying vec3 vAt;varying vec3 vOut;uniform sampler3D nzAway;uniform vec3 nzLow,nzSpan;
 float nzClosed(){vec3 p=vAt-nzLow,n=normalize(vOut);float c=0.;
#ifdef DOUBLE_SIDED
 if(!gl_FrontFacing)n=-n;
#endif
 ${NEAR.map(([r,w])=>`c+=${w.toFixed(3)}*max(0.,
  1.-texture(nzAway,(p+n*${r.toFixed(3)})*nzSpan).r*${(REACH/r).toFixed(3)});`).join('\n ')}
 return min(1.,c);}`;
// The room's soft light is held back in full. The sun and the lamps lose a part: nothing else stops the lamps.
export const SHADE_LIGHT=`#include <aomap_fragment>
 {vec3 nzShade=mix(vec3(1.),${vec(DARK)},nzClosed());reflectedLight.indirectDiffuse*=nzShade;
 vec3 nzSun=mix(vec3(1.),nzShade,.45);
 reflectedLight.directDiffuse*=nzSun;reflectedLight.directSpecular*=nzSun;}`;
