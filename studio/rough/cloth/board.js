// ROUGH, for a test only: the cloths of "The unfinished cloth" seen from near, filling the phone. While one is open it is
// drawn in place of the house (build.mjs, world.js). Every row is sewn by a hand of its own; the mender's leans the other way.
import * as T from 'three';
import {box,cylinder,ring,line,palette} from '../../../src/render/primitives.js';
import {craftMaterial} from '../../../src/render/textiles.js';
import {handmade} from '../../../src/render/surface-noise.js';
import {markShape} from '../../../src/render/sign-props.js';
import {buildItem} from '../../../src/render/mischief-art.js';
export const THREAD={red:0xb5433f,green:0x4d8054,gold:0xd39c2b,blue:0x3f6690,violet:0x7d5f96,black:0x47424a};
export const THINGS=['teaspoon','thimble','blue-button','ribbon','spool','hairpin','bell'];
const HALF=1.05,LINEN=0xe9d9c2,NIGHT=['violet','green','gold','black','blue','red'];
const random=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
// The moon with horns that meet (the cup's own mark is open there, which a pencil line would show).
const crescent=()=>{const s=new T.Shape();s.absarc(0,0,.47,.902,Math.PI*2-.902,false);s.absarc(.2,0,.38,Math.PI*2-1.330,1.330,true);return s};
const shapeOf=id=>id==='moon'?crescent():markShape(id);
const yarn=c=>craftMaterial(c,'yarn');
// A piece of cloth: two faces a hair apart, softly uneven, drawn in a little wherever a needle went through.
function piece(w,h,color,holes=[]){
 const sheet=new T.Group(),wave=(x,y)=>.010*Math.sin(x*4.1+y*2.3)+.007*Math.sin(y*6.7-x*1.9);
 const nx=Math.round(w*60),ny=Math.round(h*60);
 for(const s of [1,-1]){const g=new T.PlaneGeometry(w,h,nx,ny),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i)*s,y=p.getY(i);let z=wave(x,y)*s;
   for(const [a,b] of holes){const d=(a-x)**2+(b-y)**2;if(d<.006)z-=.020*Math.exp(-d/.0011)}
   const edge=.006*Math.sin(y*31+x*7);p.setX(i,p.getX(i)*(1+(Math.abs(x)>w/2-.02?edge:0)));p.setZ(i,z)}
  g.computeVertexNormals();const m=new T.Mesh(g,craftMaterial(s>0?color:new T.Color(color).multiplyScalar(.90).getHex(),'fabric'));
  m.castShadow=m.receiveShadow=true;m.position.z=s*.010;if(s<0)m.rotation.y=Math.PI;sheet.add(m)}
 const hem=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>new T.Vector3(x,y,0));
 for(let i=0;i<4;i++){const a=hem[i],b=hem[(i+1)%4],pts=[];for(let k=0;k<=12;k++){const v=a.clone().lerp(b,k/12);v.z=wave(v.x,v.y);pts.push(v)}
  const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.017,6),craftMaterial(color,'fabric'));o.castShadow=o.receiveShadow=true;sheet.add(o)}
 return sheet}
const sides=sheet=>[1,-1].map(s=>{const g=new T.Group();g.position.z=s*.018;if(s<0)g.rotation.y=Math.PI;sheet.add(g);return [g,s]});
// One stitch: two plies twisted together, out of one hole, over the cloth and into the other.
function stitch(g,x,y,lean,len,color,r=.013){const h=len/2,k=lean*h,m=yarn(color);
 const c=new T.QuadraticBezierCurve3(new T.Vector3(x-k,y-h,-.014),new T.Vector3(x,y,.060),new T.Vector3(x+k,y+h,-.014));
 for(const s of [0,Math.PI]){const pts=[];for(let i=0;i<=16;i++){const t=i/16,p=c.getPoint(t),w=t*Math.PI*3.4+s;p.x+=Math.cos(w)*r*.62;p.z+=Math.sin(w)*r*.62;pts.push(p)}
  const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),22,r,6),m);o.castShadow=o.receiveShadow=true;g.add(o)}
 for(const s of [-1,1]){const o=new T.Mesh(new T.CircleGeometry(.016,10),new T.MeshBasicMaterial({color:0x4b3a3c}));o.position.set(x+s*k*1.03,y+s*h*1.03,.003);g.add(o)}}
function knot(g,x,y,color,turn){const m=yarn(color);const pts=[];for(let i=0;i<=30;i++){const t=i/30*Math.PI*4;pts.push(new T.Vector3(x+Math.cos(t)*.026*(1-.3*i/30),y+Math.sin(t)*.022,.018+.010*Math.sin(t*1.5)+i*.0006))}
 const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),50,.013,6),m);o.castShadow=true;g.add(o);
 const tail=new T.CatmullRomCurve3([[0,0,.03],[turn*.05,-.045,.03],[turn*.045,-.095,.022],[turn*.09,-.135,.018]].map(([a,b,c])=>new T.Vector3(x+a,y+b,c)));
 for(const w of [-.006,.006]){const q=new T.Mesh(new T.TubeGeometry(tail,12,.0075,5),m);q.position.x=w;q.castShadow=true;g.add(q)}}
// How each one sews: how long, how far apart, how steady. All three lean right on the front.
const HAND={red:{n:9,len:.215,lean:.62,shake:.05,seed:11},green:{n:7,len:.265,lean:.70,shake:.10,seed:23},gold:{n:8,len:.225,lean:.58,shake:.17,seed:37},
 blue:{n:11,len:.215,lean:-.64,shake:.05,seed:51}};
function plan(color,y,from,to){const h=HAND[color],rnd=random(h.seed),out=[];
 for(let i=0;i<h.n;i++){const j=()=>(rnd()-.5)*2*h.shake;out.push([from+(to-from)*i/(h.n-1)+j()*.10,y+j()*.10,h.lean*(1+j()*.8),h.len*(1+j()*.7)])}return out}
const holesOf=row=>row.flatMap(([x,y,k,l])=>[[x-k*l/2,y-l/2],[x+k*l/2,y+l/2]]);
function sew(sheet,row,color){for(const [g,s] of sides(sheet)){for(const [x,y,k,l] of row)stitch(g,x*s,y,k*s,l,color);
  if(s<0){for(const i of [0,row.length-1]){const [x,y,k,l]=row[i];knot(g,x*s+k*l/2,y-l/2-.012,color,i?1:-1)}}}}
// A mark filled with thread laid side by side, as in satin stitch.
function satin(id,size,color,tilt=.22,gap=.021){
 const pts=shapeOf(id).getPoints(14).map(p=>[p.x*size,p.y*size]),c=Math.cos(tilt),s=Math.sin(tilt),turned=pts.map(([x,y])=>[x*c+y*s,-x*s+y*c]);
 const ys=turned.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),lines=[];
 for(let y=lo+gap*.6;y<hi-gap*.3;y+=gap){const cut=[];for(let i=0;i<turned.length;i++){const a=turned[i],b=turned[(i+1)%turned.length];
   if((a[1]>y)!==(b[1]>y))cut.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))}cut.sort((a,b)=>a-b);
  for(let i=0;i+1<cut.length;i+=2)if(cut[i+1]-cut[i]>.012)lines.push([cut[i],cut[i+1],y])}
 const g=new T.CylinderGeometry(1,1,1,7).rotateZ(Math.PI/2),m=new T.InstancedMesh(g,yarn(0xffffff),lines.length),d=new T.Object3D(),rnd=random(77);
 m.castShadow=m.receiveShadow=true;m.userData.lines=lines.map(([a,b,y])=>{const x=(a+b)/2;return {x:x*c-y*s,y:x*s+y*c,l:b-a+(rnd()-.5)*.014}});
 m.lay=(i,on=true)=>{const q=m.userData.lines[i];d.position.set(q.x,q.y,.012+rnd()*.004);d.rotation.set(0,0,tilt);d.scale.set(on?q.l:0,on?gap*.60:0,on?gap*.55:0);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.instanceMatrix.needsUpdate=true};
 const tint=new T.Color();m.paint=c=>{const r=random(9);lines.forEach((_,i)=>{tint.set(c).multiplyScalar(.90+.18*r());m.setColorAt(i,tint)});m.instanceColor.needsUpdate=true};
 m.paint(color);lines.forEach((_,i)=>m.lay(i));
 if(id==='button')for(const [x,y] of [[-.13,-.13],[.13,-.13],[-.13,.13],[.13,.13]]){const o=new T.Mesh(new T.CircleGeometry(.062*size,14),new T.MeshBasicMaterial({color:0x4b3a3c}));o.position.set(x*size,y*size,.032);m.add(o)}
 m.frustumCulled=false;return m}
function pencil(g,id,size){const p=shapeOf(id).getPoints(10);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(i%3!==2)line(g,[a.x*size,a.y*size,.012],[b.x*size,b.y*size,.012],.0055,0x8d8390)}}
function spool(color){const g=new T.Group(),t=yarn(THREAD[color]);for(const y of [-.17,.17]){const o=cylinder(g,0,y,0,.125,.045,palette.wood);o.castShadow=true}
 cylinder(g,0,0,0,.085,.30,t);for(let i=0;i<11;i++)ring(g,0,-.135+i*.027,0,.088,.014,t,true);
 line(g,[.08,.10,.05],[.15,-.06,.07],.009,t);line(g,[.15,-.06,.07],[.13,-.24,.03],.009,t);g.rotation.x=.42;return g}
function placeSetting(g,x,y){const flat=new T.Group();flat.position.set(x,y,.03);flat.rotation.x=Math.PI/2;g.add(flat);
 cylinder(flat,0,.01,0,.175,.02,0xf2e6d2);cylinder(flat,0,.09,0,.105,.15,0xf8efdf,.85);cylinder(flat,0,.168,0,.088,.004,0x7a4a35);ring(flat,.135,.09,0,.045,.013,0xf8efdf,true)}
export function createBoard(){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-HALF,HALF,2,-2,.1,20);cam.position.set(0,-.75,6);cam.lookAt(0,0,0);
 scene.add(new T.HemisphereLight(0xfff0de,0x7a5f66,1.55));const sun=new T.DirectionalLight(0xffe2bd,3.1);sun.position.set(-3.4,3.0,2.7);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-1.7,right:1.7,top:2.6,bottom:-2.6,near:.5,far:12});sun.shadow.bias=-.0006;sun.shadow.normalBias=.006;sun.shadow.radius=3;scene.add(sun);
 const wood=new T.Mesh(new T.PlaneGeometry(6,8),craftMaterial(0x9c7462,'wood'));wood.position.z=-.10;wood.receiveShadow=true;scene.add(wood);
 for(const x of [-.72,.02,.74])box(scene,x,0,-.0965,.010,8,.004,0x5f4238);
 const stage=new T.Group();scene.add(stage);let kind='',flips=[],moon=null,spools=[],things=[],chosen='',sewn=0,on=false;
 const V=new T.Vector3(),ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,0,1),0);
 const at=(px,py)=>{V.set(px/innerWidth*2-1,1-py/innerHeight*2,0);ray.setFromCamera(V,cam);const p=new T.Vector3();ray.ray.intersectPlane(flat,p);return p};
 const flip=(id,sheet,y,h,back)=>{sheet.position.y=y;stage.add(sheet);const f={id,sheet,y,h,turn:back?1:0,now:back?1:0};flips.push(f);return f};
 function patch(y){const top=plan('blue',.225,-.76,.76),low=plan('blue',-.225,-.74,.77).map((r,i)=>[r[0],r[1],r[2],r[3]*(i%4?1:.95)]);
  const s=piece(1.86,.98,0x9d8099,[...holesOf(top),...holesOf(low)]);
  for(const [g,k] of sides(s)){const mend=piece(1.80,.45,0xc98a94);mend.position.z=k>0?.010:-.030;mend.scale.z=.6;if(k>0)g.add(mend);
   else{const tear=new T.Shape([[-.62,.02],[-.30,.075],[.05,.05],[.38,.085],[.66,.01],[.30,-.055],[-.05,-.04],[-.36,-.075]].map(p=>new T.Vector2(...p)));
    const o=new T.Mesh(new T.ShapeGeometry(tear),craftMaterial(0xb77c87,'fabric'));o.position.z=.006;g.add(o)}}
  sew(s,top,THREAD.blue);sew(s,low,THREAD.blue);return flip('patch',s,y,.98,true)}
 function sampler(y){const rows=[['red','heart',.36],['green','button',0],['gold','star',-.36]].map(([c,id,v])=>[c,id,v,plan(c,v,-.40,.76)]);
  const s=piece(1.86,1.20,LINEN,rows.flatMap(r=>holesOf(r[3])));
  for(const [c,id,v,row] of rows){sew(s,row,THREAD[c]);for(const [g,k] of sides(s)){const m=satin(id,.27,THREAD[c],.22*k,.017);m.position.set(-.71*k,v,0);if(k<0)m.scale.x=-1;g.add(m)}}
  return flip('sampler',s,y,1.20,false)}
 const CORNER={heart:[-.47,.47],star:[.47,.47],moon:[-.47,-.47],button:[.47,-.47]};
 function supper(y,done){const s=piece(1.90,1.90,LINEN),g=sides(s)[0][0];s.position.y=y;stage.add(s);
  for(const [id,c] of [['heart','green'],['button','red'],['star','blue']]){const m=satin(id,.62,THREAD[c],.2,.024);m.position.set(...CORNER[id],0);g.add(m)}
  for(const [x,v,w,h] of [[0,.88,1.74,.012],[0,-.88,1.74,.012],[.88,0,.012,1.74],[-.88,0,.012,1.74]])box(g,x,v,.006,w,h,.006,0xc98a94);
  const m=satin('moon',.62,THREAD[done||'gold'],.2,.024);m.position.set(...CORNER.moon,0);g.add(m);const o=new T.Group();o.position.set(...CORNER.moon,0);g.add(o);pencil(o,'moon',.62);
  if(!done)m.userData.lines.forEach((_,i)=>m.lay(i,false));
  moon={mesh:m,x:CORNER.moon[0],y:y+CORNER.moon[1],got:new Set(done?m.userData.lines.keys():[])};return g}
 function build(){flips=[];spools=[];things=[];moon=null;stage.clear();
  if(kind==='patch')patch(.10);if(kind==='sampler')sampler(.10);
  if(kind==='both'){patch(.66);sampler(-.62)}
  if(kind==='moon'){supper(.42);NIGHT.forEach((c,i)=>{const s=spool(c),x=-.86+i*.344;s.position.set(x,-1.02,.12);stage.add(s);spools.push({c,s,x})})}
  if(kind==='morning'){const g=supper(.42,'gold');stitch(g,CORNER.moon[0]-.185,CORNER.moon[1]+.01,-.64,.23,THREAD.blue,.017);
   for(const [x,y] of [[0,.60],[.60,0],[0,-.60],[-.60,0]])placeSetting(g,x,y);
   THINGS.forEach((id,i)=>{const o=buildItem(id),b=new T.Box3().setFromObject(o),z=b.getSize(new T.Vector3()),k=.235/Math.max(z.x,z.y,z.z),h=new T.Group();
    h.position.set(-.84+i*.28,-.84,.03);h.rotation.x=.5;o.scale.multiplyScalar(k);o.position.set(-(b.min.x+b.max.x)/2*k,-(b.min.y+b.max.y)/2*k,0);h.add(o);stage.add(h);things.push({h,x:-.84+i*.28,up:0})})}
  handmade(stage)}
 handmade(scene);
 return {get kind(){return kind},get chosen(){return chosen},get open(){return on},get facing(){return Object.fromEntries(flips.map(f=>[f.id,f.turn%2?'back':'front']))},
  show(k){const keep=Object.fromEntries(flips.map(f=>[f.id,f.turn%2]));kind=k;chosen='';sewn=0;build();for(const f of flips)if(f.id in keep)f.turn=f.now=keep[f.id];on=true},hide(){on=false},
  // A short touch: a cloth turns, a spool is taken. Says what was touched.
  tap(px,py){const p=at(px,py);
   for(const o of things)if(Math.abs(p.x-o.x)<.14&&Math.abs(p.y+.84)<.24){for(const q of things)q.up=q===o&&!o.up?1:0;return 'thing'}
   for(const f of flips)if(Math.abs(p.y-f.y)<f.h/2+.05&&Math.abs(p.x)<1){f.turn++;return f.id}
   for(const s of spools)if(Math.abs(p.x-s.x)<.172&&Math.abs(p.y+1.02)<.34){if(sewn&&s.c!==chosen){moon.got.clear();moon.mesh.userData.lines.forEach((_,i)=>moon.mesh.lay(i,false));sewn=0}
    chosen=s.c;moon.mesh.paint(THREAD[s.c]);return 'spool'}return ''},
  // The finger over the moon lays the thread it passes. Returns how much of the moon is sewn, or -1 beside it.
  rub(px,py){if(kind!=='moon'||!chosen)return -1;const p=at(px,py),L=moon.mesh.userData.lines;let hit=false;
   L.forEach((q,i)=>{if(moon.got.has(i))return;if(Math.abs(moon.y+q.y-p.y)<.045&&Math.abs(moon.x+q.x-p.x)<q.l/2+.10){moon.got.add(i);moon.mesh.lay(i);hit=true}});
   if(moon.got.size>L.length*.86)L.forEach((_,i)=>{if(!moon.got.has(i)){moon.got.add(i);moon.mesh.lay(i)}});sewn=moon.got.size/L.length;return hit?sewn:-1},
  spot(id){const p=id==='moon'?[moon.x-.1,moon.y]:id==='thing'?[things[1].x,-.84]:id.startsWith('spool:')?[spools.find(s=>s.c===id.slice(6)).x,-1.02]:[.2,flips.find(f=>f.id===id).y];V.set(p[0],p[1],0).project(cam);return [(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight]},
  draw(w,dt){if(!on)return false;const H=HALF*innerHeight/innerWidth,wide=Math.max(1,1.95/H);cam.left=-HALF*wide;cam.right=HALF*wide;cam.top=H*wide;cam.bottom=-H*wide;cam.updateProjectionMatrix();
   for(const f of flips){f.now+=(f.turn-f.now)*Math.min(1,dt*7);if(Math.abs(f.turn-f.now)<.002)f.now=f.turn;f.sheet.rotation.y=f.now*Math.PI;f.sheet.position.z=Math.abs(Math.sin(f.now*Math.PI))*.96}
   for(const o of things){o.h.position.y+=(-.84+o.up*.10-o.h.position.y)*Math.min(1,dt*9);const k=1+o.up*.35;o.h.scale.setScalar(o.h.scale.x+(k-o.h.scale.x)*Math.min(1,dt*9))}
   for(const s of spools){const k=s.c===chosen?1:0;s.s.scale.setScalar(s.s.scale.x+((k?1.18:1)-s.s.scale.x)*Math.min(1,dt*9));s.s.position.y=-1.02+(s.s.scale.x-1)*.45}
   const r=w.renderer,was=r.getRenderTarget(),clear=r.autoClear,exp=r.toneMappingExposure;r.autoClear=true;r.toneMappingExposure=1.05;r.shadowMap.needsUpdate=true;r.setRenderTarget(null);r.render(scene,cam);r.setRenderTarget(was);r.autoClear=clear;r.toneMappingExposure=exp;return true}};
}
