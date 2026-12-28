// Proof 2, scratch only: the same sofa, shaped as cushions. The middle of every part stands where its box's face stood,
// so nothing that lies on it moves; the edges fall away and carry a sewn cord.
import * as T from 'three';
import {finished} from '/Users/tasnimkhaled/Projects/tas-games-studio/games/Bait-Al-dumiah/src/render/primitives.js';
const PIPE=0xa9687f;
function weld(g){const p=g.attributes.position,sum=new Map(),n=new T.Vector3(),k=i=>[0,1,2].map(a=>Math.round(p.getComponent(i,a)*2e4)).join();
 g.computeVertexNormals();const q=g.attributes.normal;
 for(let i=0;i<p.count;i++){const v=sum.get(k(i))??new T.Vector3();v.add(n.fromBufferAttribute(q,i));sum.set(k(i),v)}
 for(let i=0;i<p.count;i++){n.copy(sum.get(k(i))).normalize();q.setXYZ(i,n.x,n.y,n.z)}return g}
function put(p,g,x,y,z,c){const o=new T.Mesh(weld(g),finished(c,'velvet'));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const soft=t=>1-Math.pow(Math.abs(t),3);
// w,h,d as the box had them · r the round of its edges · f how far the edges fall · press(u,v) what a button or a seam pulls in, on the face `axis`
function padded(w,h,d,r,f,axis,press){
 const g=new T.BoxGeometry(2,2,2,axis===2?36:14,axis===1?6:12,axis===1?14:6),a=g.attributes.position,v=new T.Vector3(),H=new T.Vector3(w/2,h/2,d/2),i2=new T.Vector3();
 for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const u=v.clone();
  v.multiply(H);i2.set(...[0,1,2].map(k=>Math.max(-(H.getComponent(k)-r),Math.min(H.getComponent(k)-r,v.getComponent(k)))));
  v.sub(i2);if(v.lengthSq()>0)v.normalize().multiplyScalar(r);v.add(i2);
  for(const k of [0,1,2]){const [m,n]=[0,1,2].filter(x=>x!==k),s=Math.sign(u.getComponent(k));if(Math.abs(u.getComponent(k))<.999)continue;
   v.setComponent(k,v.getComponent(k)-s*(k===axis?f:f*.5)*(1-soft(u.getComponent(m))*soft(u.getComponent(n))));
   if(k===axis&&s>0&&press)v.setComponent(k,v.getComponent(k)-press(u.getComponent(m),u.getComponent(n)))}
  a.setXYZ(i,v.x,v.y,v.z)}
 return g}
function cord(p,points,c=PIPE,r=.0125){const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)),true,'catmullrom',.15);
 const g=new T.TubeGeometry(curve,64,r,6,true),o=new T.Mesh(g,finished(c,'velvet'));o.castShadow=o.receiveShadow=true;p.add(o);return o}
const loop=(w,d,r,at)=>{const out=[];for(const [sx,sz,a0] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=3;i++){const a=(a0+i/3)*Math.PI/2;out.push(at(sx*(w/2-r)+Math.cos(a)*r,sz*(d/2-r)+Math.sin(a)*r))}return out};
function pillow(p,x,y,z,s,t,c,rot,pipe){
 const g=new T.BoxGeometry(2,2,2,14,14,1),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const u=a.getX(i),v=a.getY(i),k=Math.sign(a.getZ(i)),b=Math.sqrt(Math.max(0,(1-u*u*u*u)*(1-v*v*v*v)));
  a.setXYZ(i,s/2*u*(1-.07*(1-v*v)),s/2*v*(1-.07*(1-u*u)),k*(t*Math.pow(b,.8)+.002))}
 const o=put(p,g,x,y,z,c);o.rotation.z=rot;
 const pts=[];for(const [f] of [[u=>[u,-1]],[u=>[1,u]],[u=>[-u,1]],[u=>[-1,-u]]])for(let i=0;i<8;i++){const [u,v]=f(-1+i/4);pts.push([s/2*u*(1-.07*(1-v*v)),s/2*v*(1-.07*(1-u*u)),0])}
 const e=cord(p,pts,pipe,.011);e.position.set(x,y,z);e.rotation.z=rot}
export function sofa(p){
 put(p,padded(2.45,.39,.91,.05,.02,2),.42,.36,-.63,0xc88fa4);
 const gap=(a,b)=>Math.exp(-((a-b)**2));
 // the back: three pads, a seam between them, a button that pulls folds to it
 put(p,padded(2.45,.79,.22,.07,.03,2,(u,v)=>{const x=u*1.225+.42,y=v*.395+.78;let q=0;
  for(const s of [.07,.73])q+=.035*gap(x/.035,s/.035);
  for(let i=0;i<3;i++){const dx=x-(-.26+i*.66),dy=y-.92,r=Math.hypot(dx,dy),folds=.5+.5*Math.cos(4*Math.atan2(dy,dx));q+=.028*Math.exp(-r*r/.0032)+.016*folds*Math.exp(-r*r/.03)}
  return q}),.42,.78,-1.04,0xd5a2b4);
 cord(p,loop(2.41,.75,.07,(a,b)=>[.42+a,.78+b,-.965]));
 for(const x of [-.70,1.54]){put(p,padded(.25,.61,1.02,.08,.02,1),x,.6,-.55,0xc88fa4);
  cord(p,loop(.215,.57,.07,(a,b)=>[x+a,.6+b,-.068]))}
 for(let i=0;i<3;i++){const x=-.24+i*.64;put(p,padded(.625,.16,.65,.045,.028,1),x,.59,-.55,0xe4b8c4);
  cord(p,loop(.61,.635,.05,(a,b)=>[x+a,.638,-.55+b]),0xb77c92,.0115)}
 pillow(p,-.34,.85,-.77,.43,.062,0xf1dec8,.2,0xc9a27e);pillow(p,1.17,.85,-.75,.43,.062,0x91b8aa,-.2,0x5f8a7b);
}
