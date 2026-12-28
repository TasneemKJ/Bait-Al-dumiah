import * as T from 'three';
import {ROOMS} from '../content.js';
import {windowsInWorld,windowLight,WINDOWS,DAY_GAIN} from './window-light.js';

// Light that bounces (owner, 2026-12-27: "global illumination"). At load, once, the fixed house is measured on a coarse
// block of cells: a cell that holds surface knows its paint, its size, the way it faces and how much light falls on it,
// from the studio lamp (if the way there is free) and the windows by day, from the room lamps by night. Each lit cell
// throws its colour on the air round it, in its own room only: none goes through a wall. What is kept is how the air's
// colour differs from the room's own mean, and a little of the level, so a room is as bright and as warm as before.
// The day set and the night set lie one behind the other in one 3D texture; a surface reads it a little way out.
export const BOUNCE={step:.2,far:1.2,level:.12,out:.16,most:.045,day:26,night:16};
const ROOM={half:2.36,high:3.2,z0:-1.675,z1:1.7}; // a room's inside in the house's frame (window-light.js BOX)
const v=new T.Vector3(),w=new T.Vector3();
const SKY=[1,.77,.55]; // the window's light as it bounces: paler than where it falls, or the wall round it goes orange

// The painted map read small, once per map (its canvas, 8 by 8). Where no canvas exists (node tests) it is null.
const means=new WeakMap();
export function mapMean(map){
 if(!map)return null;if(means.has(map))return means.get(map);
 let out=null;
 try{const c=globalThis.document?.createElement?.('canvas');
  if(c&&map.image?.width){c.width=c.height=8;const g=c.getContext('2d');g.drawImage(map.image,0,0,8,8);
   const d=g.getImageData(0,0,8,8).data;let r=0,s=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];s+=d[i+1];b+=d[i+2]}
   const n=64*255;out=new T.Color().setRGB(r/n,s/n,b/n,T.SRGBColorSpace)}
 }catch{out=null}
 means.set(map,out);return out;
}
const corner=[0,1,2].map(()=>new T.Vector3()),tint=[0,1,2].map(()=>new T.Vector3(1,1,1));
// Every solid face under the roots, in the frame's own space: its three corners, the vertex colours, the paint.
function eachFace(roots,frame,give){
 if(frame)frame.updateWorldMatrix(true,true);
 const inverse=new T.Matrix4().copy(frame?.matrixWorld??new T.Matrix4()).invert(),place=new T.Matrix4();
 const visit=o=>{
  if(o.isMesh&&!Array.isArray(o.material)&&!o.material.transparent&&o.material.visible){
   const g=o.geometry,p=g.attributes.position,col=g.attributes.color,index=g.index,count=index?.count??p.count;
   place.multiplyMatrices(inverse,o.matrixWorld);
   // a rug hides the floor it lies on, though both are in one cell
   if(!col)for(const q of tint)q.set(1,1,1);
   const over=(o.material.map?.userData.pattern??'').startsWith('stepped')?8:1,base=o.material.color.clone();
   const m=mapMean(o.material.map);if(m)base.multiply(m);
   for(let i=0;i<count;i+=3){
    for(let k=0;k<3;k++){const id=index?index.getX(i+k):i+k;corner[k].fromBufferAttribute(p,id).applyMatrix4(place);
     if(col)tint[k].fromBufferAttribute(col,id)}
    give(corner,tint,base,over)}}
  for(const c of o.children)if(!c.userData.noBatch)visit(c)};
 for(const root of roots){if(!frame)root.updateWorldMatrix(true,true);visit(root)}
}
// The bake for one house. roots and frame as in surface-shade.js; key and lamps are in the house's frame, windows in
// the world (window-light.js) and `offset` is where the house's frame sits in the world.
export function bakeBounce({roots,frame,low,high,key,lamps=[],rooms=ROOMS,offset=[0,0,0]}){
 const {step}=BOUNCE,size=low.map((o,i)=>Math.ceil((high[i]-o)/step)),[nx,ny,nz]=size,all=nx*ny*nz;
 const solid=new Uint8Array(all),alb=new Float32Array(all*3),nrm=new Float32Array(all*3),pos=new Float32Array(all*3),
  area=new Float32Array(all);
 const cell=(x,y,z)=>{const i=Math.floor((x-low[0])/step),j=Math.floor((y-low[1])/step),k=Math.floor((z-low[2])/step);
  return i<0||j<0||k<0||i>=nx||j>=ny||k>=nz?-1:i+nx*(j+ny*k)};
 const N=new T.Vector3(),P=new T.Vector3(),vc=new T.Vector3(),H=step*.5;
 eachFace(roots,frame,([a,b,c],cols,base,over)=>{
  N.crossVectors(w.subVectors(b,a),v.subVectors(c,a)).normalize();
  const whole=w.subVectors(b,a).cross(v.subVectors(c,a)).length()/2;
  if(!(whole>0))return;
  const n=Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/H));
  const share=over*whole*2/((n+1)*(n+2));
  for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,q=j/n,s=1-u-q;
   P.set(a.x*s+b.x*u+c.x*q,a.y*s+b.y*u+c.y*q,a.z*s+b.z*u+c.z*q);
   vc.copy(cols[0]).multiplyScalar(s).addScaledVector(cols[1],u).addScaledVector(cols[2],q);
   const k=cell(P.x,P.y,P.z);if(k<0)continue;
   solid[k]=1;area[k]+=share;
   alb[k*3]+=base.r*vc.x*share;alb[k*3+1]+=base.g*vc.y*share;alb[k*3+2]+=base.b*vc.z*share;
   nrm[k*3]+=N.x*share;nrm[k*3+1]+=N.y*share;nrm[k*3+2]+=N.z*share;
   pos[k*3]+=P.x*share;pos[k*3+1]+=P.y*share;pos[k*3+2]+=P.z*share}});
 for(let i=0;i<all;i++)if(solid[i]){
  for(let k=0;k<3;k++){alb[i*3+k]/=area[i];pos[i*3+k]/=area[i]}
  const l=Math.hypot(nrm[i*3],nrm[i*3+1],nrm[i*3+2])||1;for(let k=0;k<3;k++)nrm[i*3+k]/=l}
 // the way from a point to a light is free when no solid cell lies on it (steps of half a cell; outside is open)
 const clear=(p,to)=>{const dx=to.x-p[0],dy=to.y-p[1],dz=to.z-p[2],m=Math.ceil(Math.hypot(dx,dy,dz)/(step*.5));
  for(let s=1;s<m;s++){const i=cell(p[0]+dx*s/m,p[1]+dy*s/m,p[2]+dz*s/m);if(i>=0&&solid[i])return false}return true};
 const day=new Float32Array(all*3),night=new Float32Array(all*3);
 const at=key.at.clone().sub(new T.Vector3(...offset)),from=key.from.clone().sub(new T.Vector3(...offset));
 const aim=new T.Vector3().subVectors(at,from).normalize(),kc=new T.Color(key.colour);
 const outer=Math.cos(key.cone),wins=windowsInWorld().map(q=>({...q,corners:q.corners.map((x,k)=>x-offset[k%3]),
   lo:q.lo.map((x,k)=>x-offset[k]),hi:q.hi.map((x,k)=>x-offset[k])}));
 for(let i=0;i<all;i++){if(!solid[i])continue;
  const p=[pos[i*3],pos[i*3+1],pos[i*3+2]],n=[nrm[i*3],nrm[i*3+1],nrm[i*3+2]],out=p.map((x,k)=>x+n[k]*step*.7);
  v.set(from.x-p[0],from.y-p[1],from.z-p[2]).normalize();
  const cn=n[0]*v.x+n[1]*v.y+n[2]*v.z,t=Math.min(1,Math.max(0,(-(v.x*aim.x+v.y*aim.y+v.z*aim.z)-outer)/(1-outer)));
  if(cn>0&&t>0&&clear(out,from))for(let c=0;c<3;c++)day[i*3+c]+=[kc.r,kc.g,kc.b][c]*key.intensity*cn*t*t*(3-2*t);
  wins.forEach((q,k)=>{const f=windowLight(p,n,q)*DAY_GAIN*WINDOWS[k].day;
   if(f>0)for(let c=0;c<3;c++)day[i*3+c]+=SKY[c]*f});
  for(const L of lamps){const d=Math.hypot(L.pos.x-p[0],L.pos.y-p[1],L.pos.z-p[2]);if(d>=L.distance)continue;
   v.set(L.pos.x-p[0],L.pos.y-p[1],L.pos.z-p[2]).divideScalar(d);const c2=n[0]*v.x+n[1]*v.y+n[2]*v.z;
   if(c2<=0||!clear(out,L.pos))continue;
   const fall=(1-(d/L.distance)**4)**2/(d*d),cc=new T.Color(L.colour);
   for(let c=0;c<3;c++)night[i*3+c]+=[cc.r,cc.g,cc.b][c]*L.intensity*c2*fall}
 }
 const data=new Uint16Array(all*2*4),block={size,low,rooms,solid,alb,nrm,pos,area};
 [day,night].forEach((light,s)=>{const D=thrown(light,block);
  for(let i=0;i<all;i++)for(let c=0;c<3;c++)data[(s*all+i)*4+c]=T.DataUtils.toHalfFloat(D[i*3+c])});
 return {data,size,dims:[nx,ny,2*nz],low,step};
}
// What each air cell gets from the lit surfaces of its room, as the difference from that room's mean.
function thrown(light,{size:[nx,ny,nz],low,rooms,solid,alb,nrm,pos,area}){
 const {step,far,level,most}=BOUNCE,all=nx*ny*nz,out=new Float32Array(all*3),reach=Math.ceil(far/step),mid=[0,0,0];
 const cells=(r,wide,give)=>{
  const {half,high,z0,z1}={...ROOM,...r.inside};
  const lo=[r.x-half-wide,r.y-wide,z0-wide],hi=[r.x+half+wide,r.y+high,z1];
  const a=lo.map((o,k)=>Math.max(0,Math.ceil((o-low[k])/step-.5))),b=hi.map((o,k)=>Math.floor((o-low[k])/step-.5));
  for(let z=a[2];z<=Math.min(nz-1,b[2]);z++)for(let y=a[1];y<=Math.min(ny-1,b[1]);y++)
   for(let x=a[0];x<=Math.min(nx-1,b[0]);x++)give(x+nx*(y+ny*z),x,y,z)};
 for(const r of rooms){const inside=[],mine=new Uint8Array(all),sum=[0,0,0];cells(r,0,i=>{inside.push(i);mine[i]=1});
  cells(r,step*.5,(i,x,y,z)=>{if(!solid[i]||!(light[i*3]+light[i*3+1]+light[i*3+2]))return;
   const give=[0,1,2].map(k=>alb[i*3+k]*light[i*3+k]*Math.min(area[i],step*step*1.5)/Math.PI);
   for(let c=-reach;c<=reach;c++)for(let b=-reach;b<=reach;b++)for(let a=-reach;a<=reach;a++){
    const q=x+a,s=y+b,u=z+c,j=q+nx*(s+ny*u);if(q<0||s<0||u<0||q>=nx||s>=ny||u>=nz||!mine[j])continue;
    const dx=low[0]+(q+.5)*step-pos[i*3],dy=low[1]+(s+.5)*step-pos[i*3+1],dz=low[2]+(u+.5)*step-pos[i*3+2];
    const d2=dx*dx+dy*dy+dz*dz;if(d2>far*far)continue;const d=Math.sqrt(d2)||1;
    // a cell beside a thing sees it from the side too: a third of its light goes out all round
    const face=.33+.67*Math.max(0,(dx*nrm[i*3]+dy*nrm[i*3+1]+dz*nrm[i*3+2])/d),f=face*(1-d/far)/(d2+.03);
    for(let k=0;k<3;k++)out[j*3+k]+=give[k]*f}});
  for(const i of inside)for(let k=0;k<3;k++)sum[k]+=out[i*3+k];
  for(let k=0;k<3;k++)mid[k]=sum[k]/(inside.length||1);const own=(mid[0]+mid[1]+mid[2])/3||1;
  for(const i of inside){const g=(out[i*3]+out[i*3+1]+out[i*3+2])/3;
   const d=[0,1,2].map(k=>out[i*3+k]-g*mid[k]/own+level*(g-own)*mid[k]/own);
   const calm=1+Math.max(...d.map(Math.abs))/most; // the strongest spots are held back, or one chest shines
   for(let k=0;k<3;k++)out[i*3+k]=d[k]/calm}}
 return out;
}
// The colour difference a point sees, read back the way the shader reads it (for the tests and the look checks).
export function sampleBounce(f,p,set='day'){
 const [nx,ny,nz]=f.size,[i,j,k]=p.map((x,q)=>Math.floor((x-f.low[q])/f.step));
 const all=nx*ny*nz,at=(set==='night'?all:0)+i+nx*(j+ny*k),u=c=>T.DataUtils.fromHalfFloat(f.data[at*4+c]);
 return {r:u(0),g:u(1),b:u(2)};
}

// Every dressed surface shares these; until a house is measured, the air has no colour of its own.
function block(data,[x,y,z]){
 const q=new T.Data3DTexture(data,x,y,z);q.format=T.RGBAFormat;q.type=T.HalfFloatType;
 q.minFilter=q.magFilter=T.LinearFilter;q.name='house-bounce';q.userData.shared=true;q.needsUpdate=true;return q;
}
export const BOUNCED={nbAir:{value:block(new Uint16Array(4),[1,1,1])},nbLow:{value:new T.Vector3()},
 nbSpan:{value:new T.Vector3(1,1,1)},nbDay:{value:0},nbNight:{value:0}};
export function bounceFrom({house,courtyard,key,low,high}){
 const offset=house.root.getWorldPosition(new T.Vector3()).toArray();
 const lamps=ROOMS.map(r=>({pos:new T.Vector3(r.x,r.y+2,-.3),colour:0xffd4a0,intensity:2.7,distance:5}));
 const f=bakeBounce({roots:[house.staticRoot,courtyard.staticRoot],frame:house.root,low,high,lamps,offset,
  key:{from:key.position,at:key.target.position,cone:key.angle,intensity:key.intensity,colour:key.color}});
 BOUNCED.nbAir.value.dispose();BOUNCED.nbAir.value=block(f.data,f.dims);
 BOUNCED.nbLow.value.set(...f.low).add(new T.Vector3(...offset));
 BOUNCED.nbSpan.value.set(...f.size.map(n=>1/(n*f.step)));return f;
}
// How much of each set is on: the blend between day and night; "Gentle on battery" does without.
export function bounceNow(nightMix,on=true){
 BOUNCED.nbDay.value=on?BOUNCE.day*(1-nightMix):0;BOUNCED.nbNight.value=on?BOUNCE.night*nightMix:0;
}
export const BOUNCE_READ=`uniform sampler3D nbAir;uniform vec3 nbLow,nbSpan;uniform float nbDay,nbNight;
 vec3 nbThrown(){if(nbDay+nbNight<=0.)return vec3(0.);vec3 n=normalize(vOut);
#ifdef DOUBLE_SIDED
 if(!gl_FrontFacing)n=-n;
#endif
 vec3 p=(vAt-nbLow+n*${BOUNCE.out.toFixed(3)})*nbSpan;
 if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return vec3(0.);
 float half_=.5/float(textureSize(nbAir,0).z);p.z=clamp(p.z*.5,half_,.5-half_);
 return nbDay*texture(nbAir,p).rgb+nbNight*texture(nbAir,p+vec3(0.,0.,.5)).rgb;}`;
// Laid on after the closed corners are shaded: colour thrown into a corner stays there.
export const BOUNCE_LIGHT=`reflectedLight.indirectDiffuse=max(vec3(0.),
  reflectedLight.indirectDiffuse+nbThrown()*material.diffuseColor*RECIPROCAL_PI);`;
