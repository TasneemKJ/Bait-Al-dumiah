// The pink sofa and its cushions (owner, 2026-12-28: "work on the sofa and cushions as they look like rectangles and
// squares"). Soft, stuffed parts in parlor coordinates: a base with a cord, three back pads, two rolled arms with a
// corded front, three seat cushions with crowns and piping, two throw cushions leaning back. Every part is its own
// mesh with its
// own geometry and material from cloth(colour, kind), so a finish can be given per part later.
import * as T from 'three';
import {mat,finished} from './primitives.js';
import {loft} from './soft-shapes.js';

// The cloth of one part. Kinds: 'velvet' (sofa and mint cushion), 'linen' (cream cushion), 'cord' (piping: plain).
export const cloth=(color,kind)=>kind==='cord'?mat(color):finished(color,kind);

const BASE=0xc88fa4,BACK=0xd5a2b4,SEAT=0xe4b8c4,CREAM=0xf1dec8,MINT=0x91b8aa,PIPE=0xa9687f,
 PIPE_CREAM=0xc9a27e,PIPE_MINT=0x5f8a7b;
const SEAT_X=[-.24,.40,1.04],SEAT_Y=.595,SEAT_Z=-.525,SEAT_W=.625,SEAT_T=.15,SEAT_D=.70,CROWN=.055;
const BACK_X=[-.41,.41,1.23],BACK_Z=-1.04,BACK_D=.22;
const LEAN=.29;
const soft=t=>Math.max(0,1-Math.abs(t)**3);
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

function put(parent,geo,color,kind,name){const o=new T.Mesh(geo,cloth(color,kind));o.name=name;
 o.castShadow=o.receiveShadow=true;parent.add(o);return o}

// A stuffed block: a box whose edges and corners are rounded by r. shape(p,u) then moves each vertex (u in -1..1).
function stuffed(w,h,d,r,seg,shape=()=>{}){
 const g=new T.BoxGeometry(2,2,2,...seg),a=g.attributes.position,H=new T.Vector3(w/2,h/2,d/2),p=new T.Vector3(),
  c=new T.Vector3(),u=new T.Vector3();
 for(let i=0;i<a.count;i++){
  u.fromBufferAttribute(a,i);p.copy(u).multiply(H);
  c.set(...[0,1,2].map(k=>Math.max(-(H.getComponent(k)-r),Math.min(H.getComponent(k)-r,p.getComponent(k)))));
  p.sub(c);if(p.lengthSq()>0)p.normalize().multiplyScalar(r);p.add(c);
  shape(p,u);a.setXYZ(i,p.x,p.y,p.z)}
 return g.computeVertexNormals(),g}

// A seat cushion: a crown of .055 with the middle a little lower than its ring, the front bulging .04 past the base.
const seatShape=(p,u)=>{const top=Math.max(0,u.y),front=Math.max(0,u.z);
 p.y+=CROWN*soft(u.x)*soft(u.z)*top-.012*Math.exp(-3*(u.x*u.x+u.z*u.z))*top;
 p.z+=.04*soft(u.x)*front*(1+u.y)/2};
let SEAT_GEO=null;
const seatGeometry=()=>SEAT_GEO??=(SEAT_GEO=stuffed(SEAT_W,SEAT_T,SEAT_D,SEAT_T/2,[10,4,10],seatShape));

// A back pad: its own domed top, rounded over to the rear.
// The button in its middle pulls it in, and four soft folds run to it.
const padShape=(p,u)=>{const top=Math.max(0,u.y),front=Math.max(0,u.z);p.y+=.05*soft(u.x)*top;
 const r=Math.hypot(p.x,p.y-.16),fold=.5+.5*Math.cos(4*Math.atan2(p.y-.16,p.x));
 p.z+=front*(.035*soft(u.x)*soft(u.y)-.034*Math.exp(-r*r/.0040)-.014*fold*Math.exp(-r*r/.030))};

// An arm in one piece: its outline is a side that runs up into a roll hanging outwards, drawn out along z and turned
// over
// softly at the front, where a panel is set in with a cord round it. x runs outwards; out is -1 on the left, 1 on
// the right.
const ROLL=[.03,.735,.142],ARM_BACK=-1.12,ARM_FRONT=-.095;
function armOutline(inset){const [cx,cy,r]=ROLL,pts=[],R=r-inset,low=.17+inset,side=.08-inset,inner=-.11+inset;
 const from=-Math.acos((side-cx)/R),to=Math.PI*2-Math.acos((inner-cx)/R);
 for(let i=0;i<=20;i++){const a=from+(to-from)*i/20;pts.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R])}
 const left=pts.at(-1)[1],right=pts[0][1];
 for(const t of [.33,.66,1])pts.push([inner-.006*Math.sin(t*3),left+(low-left)*t]);
 pts.push([(inner+side)/2,low-.004]);for(const t of [0,.33,.66])pts.push([side+.008*Math.sin(t*3),low+(right-low)*t]);
 return pts}
const placed=(inset,z,out,dip=0)=>{const ring=armOutline(inset).map(([x,y])=>[x*out,y-dip*Math.max(0,(y-.70)/.17),z]);
 return out>0?ring:ring.reverse()};
function arm(out){const rings=[];
 for(const [z,inset] of [[ARM_BACK,.02],[ARM_BACK+.03,0],[-.85,0],[-.60,0],[-.35,0],[-.17,0],[-.125,.006],[-.102,
   .022],[ARM_FRONT,.036]])
  rings.push(placed(inset,z,out,.016*Math.max(0,1-((z+.60)/.45)**2)));
 return loft(rings,[null,[0,.60,ARM_FRONT+.012]])}

// A throw cushion, feather filled: its top edge dented as by the side of a hand, two ears, sides drawn in, the
// bottom wider
// and sagging; full in the middle and thin at the seam, with a crease under the dent and two soft folds from each
// corner.
function cushionAt(W,H,TH,u,v,w){const a=W/2,b=H/2,t=(v+1)/2,s=Math.abs(u);
 const round=1-.10*s**8*(2*t-1)**8,hw=a*(1.03-.05*t)*(1-.035*(1-(2*t-1)**2))*round,x=u*hw;
 const top=(b-.030*Math.exp(-((s/.40)**2))+.006*s**4)*round,bottom=(-b-.014*(1-s*s))*round,y=bottom+(top-bottom)*t;
 let z=w*TH/2*(1-smooth(.06,.97,s))*(1-smooth(.06,.97,Math.abs(v)));
 if(w>0){z-=.020*Math.exp(-((u/.13)**2))*smooth(-.1,.75,v)*(1-smooth(.75,1,v));
  for(const [sx,sy] of [[1,1],[-1,1],[-1,-1],[1,-1]])for(const f of [-.26,.22]){const d=Math.atan2(-sy,-sx)+f,
   rx=x-sx*a,ry=y-sy*b,along=rx*Math.cos(d)+ry*Math.sin(d),off=-rx*Math.sin(d)+ry*Math.cos(d);
   if(along>0&&along<.24)z-=.011*Math.exp(-((off/.020)**2))*Math.sin(along/.24*Math.PI)}}
 return [x,y,z]}
function cushion(W,H,TH){const g=new T.BoxGeometry(2,2,2,16,16,1),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const [x,y,z]=cushionAt(W,H,TH,a.getX(i),a.getY(i),a.getZ(i));a.setXYZ(i,x,y,z)}
 return g.computeVertexNormals(),g}
// The seam of a throw cushion: its outline on the face edge, n points.
function outline(W,H,TH,n){const pts=[],edge=[s=>[-1,-1+2*s],s=>[-1+2*s,1],s=>[1,1-2*s],s=>[1-2*s,-1]];
 for(let k=0;k<4;k++)for(let i=0;i<n/4;i++){const [u,v]=edge[k](i/(n/4));pts.push(cushionAt(W,H,TH,u,v,0))}
 return pts}

// A closed loop round a rectangle with rounded corners, at height y.
function loop(hx,hz,rad,y,cx,cz,n=32){const pts=[],c=[[hx-rad,hz-rad],[-(hx-rad),hz-rad],[-(hx-rad),-(hz-rad)],
  [hx-rad,-(hz-rad)]];
 c.forEach(([x,z],k)=>{for(let i=0;i<n/4;i++){const a=(k+i/(n/4))*Math.PI/2;pts.push([cx+x+Math.cos(a)*rad,y,
   cz+z+Math.sin(a)*rad])}});
 return pts}
function cord(parent,pts,color,r,name,fine=2){const curve=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)),
  true,'centripetal');
 return put(parent,new T.TubeGeometry(curve,pts.length*fine,r,4,true),color,'cord',name)}

// The seat's triangles in parlor coordinates, and the height of its top under a point (the highest covering
// triangle).
let SEAT_TRIS=null;
const triangles=(g,ox,oy,oz)=>{const a=g.attributes.position,idx=g.index?g.index.array:Array.from({length:a.count},
  (_,i)=>i),
 P=i=>[a.getX(i)+ox,a.getY(i)+oy,a.getZ(i)+oz],out=[];
 for(let i=0;i<idx.length;i+=3)out.push([P(idx[i]),P(idx[i+1]),P(idx[i+2])]);return out};
export function seatHeight(x,z){
 SEAT_TRIS??=SEAT_X.flatMap(cx=>triangles(seatGeometry(),cx,SEAT_Y,SEAT_Z));
 let top=null;
 for(const tri of SEAT_TRIS){const [a,b,c]=tri,d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);
  if(Math.abs(d)<1e-9)continue;
  const l1=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,l2=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d,l3=1-l1-l2;
  if(l1<-1e-6||l2<-1e-6||l3<-1e-6)continue;
  const y=l1*a[1]+l2*b[1]+l3*c[1];if(top===null||y>top)top=y}
 return top??.67}

// Lays a throw cushion on the seat under its lowest point: the point sinks .004 into the cushion.
function lift(c){c.updateMatrix();let low=null;
 c.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;
  for(let i=0;i<a.count;i++){const v=new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(c.matrix);
    if(!low||v.y<low.y)low=v}});
 c.position.y+=seatHeight(low.x,low.z)-low.y-.004;c.updateMatrix()}

export function sofa(p){
 const g=new T.Group();g.name='sofa';p.add(g);
 put(g,stuffed(2.45,.39,.91,.10,[12,3,8]),BASE,'velvet','base').position.set(.42,.36,-.63);
 cord(g,loop(1.191,.421,.05,.19,.42,-.63),PIPE,.011,'base-cord');
 // The right arm stays clear of the cabinet beside it.
 for(const [x,out] of [[-.70,-1],[1.505,1]]){put(g,arm(out),BASE,'velvet','arm').position.x=x;
  cord(g,placed(.030,ARM_FRONT+.004,out).map(([px,y,z])=>[px+x,y,z]),PIPE,.011,'arm-cord',1);
  put(g,new T.SphereGeometry(.024,8,6).scale(1,1,.5),PIPE,'cord','arm-button').position.set(x+out*ROLL[0],ROLL[1],
    ARM_FRONT+.010)}
 for(const x of SEAT_X){put(g,seatGeometry(),SEAT,'velvet','seat').position.set(x,SEAT_Y,SEAT_Z);
  // the seam's cord goes out with the front of the cushion
  cord(g,loop(SEAT_W/2-.012,SEAT_D/2-.012,.075,SEAT_Y+.042,x,SEAT_Z,40).map(([px,y,z])=>
   [px,y,z+(z>SEAT_Z+.2?.034*soft((px-x)/(SEAT_W/2)):0)]),PIPE,.012,'seat-cord',1)}
 BACK_X.forEach((x,i)=>{const top=i===1?1.17:1.11,h=top-.40;
  put(g,stuffed(.78,h,BACK_D,.07,[16,12,2],padShape),BACK,'velvet','back-pad').position.set(x,.40+h/2,BACK_Z);
  put(g,new T.SphereGeometry(.028,8,6).scale(1,1,.6),CREAM,'velvet','back-stud').position.set(x,.40+h/2+.16,-.930)});
 for(const [x,z,yaw,color,kind,pipe] of [[-.34,-.77,.14,CREAM,'linen',PIPE_CREAM],[1.17,-.75,-.25,MINT,'velvet',
   PIPE_MINT]]){
  const c=new T.Group();c.position.set(x,0,z);c.rotation.set(-LEAN,yaw,yaw*.5,'YXZ');g.add(c);
  put(c,cushion(0.43,0.43,.19),color,kind,'throw');
  cord(c,outline(0.43,0.43,.19,64),pipe,.012,'throw-cord');
  lift(c)}
 let parts=0,tris=0;
 g.traverse(o=>{if(!o.isMesh)return;parts++;
   tris+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3});
 g.userData.parts=parts;g.userData.triangles=tris;return g}

// The way a cloth takes over a seat: along its top from z to the front, over the rounded edge and down to y = low.
export function overSeat(x,from,low){const lie=.012,path=[],edge=SEAT_Z+SEAT_D/2;
 for(let z=from;z<edge-.085;z+=.055)path.push([seatHeight(x,z)+lie,z]);
 const top=seatHeight(x,edge-.085)+lie;
 path.push([top-.004,edge-.075,.10],[top-.020,edge-.030,.45],[top-.050,edge+.015,.95],[top-.095,edge+.050,1.35],
   [top-.15,edge+.068,1.55]);
 for(let y=top-.21;y>low;y-=.06)path.push([y,edge+.072+.006*Math.sin(y*40),1.571]);
 path.push([low,edge+.074,1.571]);return path}

// A pillow for a bed: full in its middle, thin where it is sewn, a little dented where a head was.
export function pillow(p,x,y,z,w,h,d,color){const o=put(p,stuffed(w,h,d,h*.46,[16,4,10],(q,u)=>
  {const full=soft(u.x)*soft(u.z);
 q.y=q.y*(.45+.75*full)-.018*Math.max(0,u.y)*Math.exp(-6*(u.x*u.x+u.z*u.z));q.x*=1-.04*(1-u.z*u.z);
   q.z*=1-.05*(1-u.x*u.x)}),
 color,'linen','pillow');o.position.set(x,y,z);return o}
