import * as T from 'three';
import {mat,ball} from './primitives.js';

// Soft things made of rings: an upholstered arm, a scarf hanging over an edge, a wool thread, the hairs of wool.
// rings: lists of [x,y,z], all as long, each closed on itself; ends: a middle point for either end, or nothing.
export function loft(rings,ends=[]){
 const n=rings[0].length,at=rings.flat(2),index=[];
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,a=j*n+i,b=j*n+k,c=a+n,d=b+n;index.push(a,b,c,
   b,d,c)}
 ends.forEach((middle,e)=>{if(!middle)return;const m=at.length/3,from=e?(rings.length-1)*n:0;at.push(...middle);
  for(let i=0;i<n;i++){const a=from+i,b=from+(i+1)%n;index.push(...(e?[a,b,m]:[b,a,m]))}});
 return shape(at,index);
}
function shape(at,index){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(at.length/3*2),2));
 g.setIndex(index);g.computeVertexNormals();return g}
// A strip of cloth lying along a path of [y,z], x its middle: thick, its two edges rolled, never quite even.
export function strip(path,{x,wide,thick}){
 return loft(path.map(([y,z,turn=0],j)=>{const ring=[],w=wide*(.5+.018*Math.sin(j*2.1)),s=Math.sin(turn),
   c=Math.cos(turn);
  for(let i=0;i<14;i++){const top=i<7,u=top?1-i/3:-1+(i-7)/3,o=thick*(top?.5:-.5)*Math.max(.28,1-Math.abs(u)**5);
   ring.push([x+u*w,y+o*c,z+o*s])}
  return ring}),[[x,...path[0]],[x,...path.at(-1)]].map(p=>p.slice(0,3)));
}
// Loose hairs: from each root a thin blade along its direction, seen from both sides.
export function hairs(list,{long,wide,seed=5}){
 let s=seed;const next=()=>(s=s*16807%2147483647)/2147483647,at=[],index=[],way=new T.Vector3(),side=new T.Vector3();
 for(const [root,out] of list){way.set(...out).normalize();
  way.add(side.set(next()-.5,next()-.5,next()-.5).multiplyScalar(1.1)).normalize();
  side.set(next()-.5,next()-.5,next()-.5).cross(way).normalize().multiplyScalar(wide/2);
  const m=at.length/3,l=long*(.45+.55*next());
  at.push(root[0]-side.x,root[1]-side.y,root[2]-side.z,root[0]+side.x,root[1]+side.y,root[2]+side.z,
   root[0]+way.x*l,root[1]+way.y*l,root[2]+way.z*l);index.push(m,m+1,m+2,m+1,m,m+2)}
 const g=shape(at,index),normal=g.attributes.normal; // both faces share the light of what they grow from
 list.forEach(([,out],i)=>{way.set(...out).normalize();for(let k=0;k<3;k++)normal.setXYZ(i*3+k,way.x,way.y,way.z)});
 return g;
}
// A ball of wool, wound four ways round its middle, its hairs standing out from it.
export function woolBall(p,x,y,z,r,color,{small=false}={}){
 const pale='#'+new T.Color(color).lerp(new T.Color(0xfff4e4),.22).getHexString(),shade=new T.Color(pale).getHex(),
   middle=new T.Vector3(x,y,z);
 ball(p,x,y,z,r*.9,r*.9,r*.9,new T.Color(color).multiplyScalar(.7).getHex());
 [[.2,.3,0],[1.25,.2,.9],[.5,1.4,.2],[2.2,.8,1.7]].slice(small?1:0).forEach((turn,k)=>{for(let i=-2;i<=2;i++){
  const d=i*r*.19,o=new T.Mesh(new T.TorusGeometry(Math.sqrt((r*.95)**2-d*d)+k*.0015,r*.105,small?3:4,small?14:20),
    mat((i+k)%2?color:shade));
  o.rotation.set(...turn);o.position.copy(middle).add(new T.Vector3(0,0,d).applyEuler(o.rotation));
  o.castShadow=o.receiveShadow=true;p.add(o)}});
 const roots=[],n=small?70:150;for(let i=0;i<n;i++){const up=1-2*(i+.5)/n,s=Math.sqrt(1-up*up),a=i*2.39996,
   out=[Math.cos(a)*s,up,Math.sin(a)*s];
  roots.push([out.map((v,j)=>middle.getComponent(j)+v*r),out])}
 wool(p,roots,shade);
}
export function wool(p,roots,color){const o=new T.Mesh(hairs(roots,{long:.032,wide:.0045}),mat(color));
  o.name='wool-hairs';o.castShadow=o.receiveShadow=true;p.add(o)}
// The threads at the end of a rug: side is -1 or 1, x where the rug ends; they lie on the floor, not quite combed.
export function fringe(side,{x,from,to,y}){
 const at=[],index=[],n=Math.round((to-from)/.046);
 for(let i=0;i<=n;i++){const z=from+(to-from)*i/n,l=.10+.018*Math.sin(i*2.3),lean=.016*Math.sin(i*1.7),m=at.length/3;
  at.push(side*x,y,z-.013,side*x,y,z+.013,side*(x+l),y-.012,z-.006+lean,side*(x+l),y-.012,z+.006+lean);
  index.push(...(side>0?[m,m+1,m+2,m+1,m+3,m+2]:[m,m+2,m+1,m+1,m+2,m+3]))}
 return shape(at,index);
}
