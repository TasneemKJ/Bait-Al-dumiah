import * as T from 'three';
import {palette as P,ball,cylinder,line,ring,mat,batch,repeat} from './primitives.js';

// The small things the midnight visitor borrows, and the places they live, in the house's own primitives
// and glazes. Each thing is a little exaggerated so it reads on a phone, like the dolls' teacups.
const silver=()=>mat(0xd9d3cf,{metalness:.62,roughness:.32});
// Lavender, never red: a red spool on this tray was a second answer to the first story (blind reader, 2026-12-22).
const thread=0x8f7bb0,buttonBlue=0x6f8fb8,ribbonRose=0xd889a0;

function teaspoon(g){
 line(g,[0,.02,0],[0,-.15,0],.011,silver());ball(g,0,-.19,.004,.034,.048,.014,silver());
 ring(g,0,.035,0,.016,.004,P.gold);
}
function strainer(g){
 line(g,[0,.03,0],[0,-.09,0],.010,P.gold);const rim=ring(g,0,-.15,0,.055,.007,P.gold);rim.rotation.x=0;
 const mesh=cylinder(g,0,-.15,-.003,.052,.004,mat(0xe9dcc6,{transparent:true,opacity:.82}));mesh.rotation.x=Math.PI/2;
 for(let i=-1;i<=1;i++)line(g,[i*.025,-.11,.002],[i*.025,-.19,.002],.0018,P.gold);
}
function thimble(g){
 cylinder(g,0,0,0,.036,.052,silver(),1.18);ball(g,0,.026,0,.031,.016,.031,silver());
 cylinder(g,0,-.022,0,.041,.007,P.gold);
 for(let i=0;i<6;i++){const a=i*Math.PI/3;ball(g,Math.cos(a)*.018,.034,Math.sin(a)*.018,.004,.003,.004,P.dark)}
}
function blueButton(g){
 cylinder(g,0,0,0,.042,.013,buttonBlue);cylinder(g,0,.004,0,.033,.008,0x8eaad0);
 for(const [x,z] of [[-.011,-.011],[.011,-.011],[-.011,.011],[.011,.011]])ball(g,x,.007,z,.0055,.003,.0055,P.ink);
}
function spool(g){
 cylinder(g,0,0,0,.026,.058,thread);for(const y of [-.034,.034])cylinder(g,0,y,0,.038,.012,0x8f6c58);
 line(g,[.026,.0,0],[.06,-.03,.02],.003,thread);
}
function ribbon(g){
 for(const s of [-1,1]){const loop=ball(g,s*.05,0,0,.05,.03,.015,ribbonRose);loop.rotation.z=s*.35;
  line(g,[s*.01,-.015,.004],[s*.04,-.13,.008],.007,ribbonRose)}
 ball(g,0,0,.008,.018,.018,.016,0xc77790);ring(g,0,.025,0,.012,.003,P.gold);
}
function hairpin(g){
 line(g,[0,.03,0],[.012,-.13,0],.0045,P.gold);line(g,[.012,.03,0],[.024,-.11,0],.0045,P.gold);
 ball(g,.006,.04,.008,.016,.016,.012,0xf6eee4);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(g,.006+Math.cos(a)*.024,.04+Math.sin(a)*.024,.004,.014,.014,.008,
   0xe2a5b6)}
}
function bell(g){
 ring(g,0,.035,0,.012,.003,P.gold);ball(g,0,-.005,0,.04,.042,.04,P.gold);
 cylinder(g,0,-.03,0,.046,.012,P.gold);ball(g,0,-.048,0,.011,.011,.011,P.dark);
}
export const ITEM_ART={teaspoon,strainer,thimble,'blue-button':blueButton,spool,ribbon,hairpin,bell};
// Things that stand on Sami's tray leave a ring in the dust; things that hang leave their shape on the wall.
export const STANDS=new Set(['thimble','blue-button','spool']);

// Each thing (and all the keeping places together) bakes into one vertex-painted mesh: one draw each, no shadow
// pass. At this size the painted colours carry the brass, silver and glaze.
const PAINT=new T.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.22});
export function bake(root){
 root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert(),meshes=[];
 root.traverse(o=>{if(o.isMesh)meshes.push(o)});
 const position=[],normal=[],color=[],index=[];let offset=0;
 for(const m of meshes){const g=m.geometry.clone().applyMatrix4(inverse.clone().multiply(m.matrixWorld)),
   p=g.attributes.position,n=g.attributes.normal,c=m.material.color;
  for(let i=0;i<p.count;i++){position.push(p.getX(i),p.getY(i),p.getZ(i));normal.push(n.getX(i),n.getY(i),n.getZ(i));
   color.push(c.r,c.g,c.b)}
  const count=g.index?.count??p.count;for(let i=0;i<count;i++)index.push((g.index?g.index.getX(i):i)+offset);
  offset+=p.count;g.dispose();m.removeFromParent()}
 for(const child of [...root.children])if(!child.isMesh&&!child.children.length)child.removeFromParent();
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
 geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));geometry.setIndex(index);
 const mesh=new T.Mesh(geometry,PAINT);mesh.name=root.name+'-baked';root.add(mesh);return mesh;
}
export function buildItem(id){const g=new T.Group();g.name='borrowed-'+id;ITEM_ART[id](g);bake(g);return g}

// The keeping places: Lina's brass hook rail by the stove, Sami's wooden tray on the work table,
// Noor's brass pegs along the top of her headboard. Coordinates are room-local (src/content.js MISCHIEF_ITEMS).
export function keepingPlaces(add){
 const lina=add('kitchen');line(lina,[.82,1.63,-1.43],[1.24,1.63,-1.43],.011,P.gold);
 for(const x of [.82,1.24])ball(lina,x,1.63,-1.43,.019,.019,.019,P.gold);
 for(const x of [.93,1.13]){line(lina,[x,1.63,-1.43],[x,1.58,-1.41],.0055,P.gold);
  line(lina,[x,1.58,-1.41],[x,1.585,-1.38],.0055,P.gold)}
 const sami=add('studio');cylinder(sami,.62,.84,-.62,.19,.026,0x8f6c58);
 ring(sami,.62,.853,-.62,.185,.008,0xb08b6e,true);cylinder(sami,.62,.855,-.62,.17,.003,0xe9d5bd);
 const noor=add('bedroom');line(noor,[-.92,1.64,-1.37],[-.04,1.64,-1.37],.009,P.gold);
 for(const x of [-.78,-.48,-.18]){line(noor,[x,1.64,-1.37],[x,1.62,-1.31],.007,P.gold);
  ball(noor,x,1.62,-1.30,.012,.012,.012,P.gold)}
 return [lina,sami,noor];
}
// A round hatbox with a rose band, left of Noor's bed: one of the visitor's hiding places.
export function hatbox(add){
 const g=add('bedroom');cylinder(g,-1.72,.16,.40,.19,.24,0xd8b3bf);
 cylinder(g,-1.72,.295,.40,.205,.04,P.cream);ring(g,-1.72,.30,.40,.2,.008,P.gold,true);
 ring(g,-1.72,.12,.40,.193,.012,0xb57a8c,true);
 for(const s of [-1,1]){const loop=ball(g,-1.72+s*.05,.33,.40,.05,.022,.02,0xb57a8c);loop.rotation.z=s*.4}
 return g;
}
// Four pairs of small floury footprints crossing the floor of the room the visitor hid in, pale on every rug:
// flat painted discs (a sole and three toes), opaque so the whole trail bakes into one draw.
const DISC=new T.CircleGeometry(1,12).rotateX(-Math.PI/2);
// The first night teaches the trail: it comes in at the left, crosses in front of the table and turns in to the stove,
// where the thing lies (2026-12-24: two of two buyers followed prints that ended by a box). Room-local x, z.
export const FIRST_TRAIL=Object.freeze([[-1.30,1.18],[.55,1.18],[1.05,.86],[1.32,.30],[1.38,-.12]]);
export function trailSteps(points,every=.27){
 const steps=[],legs=points.slice(1).map((p,i)=>[points[i],p,Math.hypot(p[0]-points[i][0],p[1]-points[i][1])]);
 const total=legs.reduce((s,l)=>s+l[2],0),n=Math.floor(total/every);
 for(let i=0;i<=n;i++){let at=total*i/n,leg=legs[0];for(const l of legs){leg=l;if(at<=l[2]+1e-9)break;at-=l[2]}
  const [a,b,d]=leg,k=Math.min(1,at/d);
  steps.push({x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,turn:Math.atan2(b[0]-a[0],b[1]-a[1]),side:i%2?1:-1})}
 return steps;
}
const FLOUR={color:0xfff4dc,emissive:0xfff0d0,emissiveIntensity:.55},FLOUR_EDGE=0x6f5a58;
// A small shoe in flour: a sole and, behind it, a heel, so it reads as a step and says which way it went (toes
// drawn as dots looked like fish from the house's low camera). Each print leans a little toward the eye.
const PRINT_LEAN=.38;
function trail(parent,name,steps){
 const g=new T.Group();g.name=name;parent.add(g);g.visible=false;
 const {color,...glow}=FLOUR,flour=mat(color,glow),edge=mat(FLOUR_EDGE);
 for(const s of steps){const lean=new T.Group(),o=new T.Group();lean.position.set(s.x,.012,s.z);
  lean.rotation.x=PRINT_LEAN;o.rotation.y=s.turn;lean.add(o);g.add(lean);
  const disc=(x,z,rx,rz)=>{for(const [m,grow,y] of [[edge,.012,-.004],[flour,0,0]]){const d=new T.Mesh(DISC,m);
   d.position.set(x,y,z);d.scale.set(rx+grow,1,rz+grow);o.add(d)}};
  disc(s.side*.075,.03,.050,.078);disc(s.side*.075,-.092,.036,.034)}
 batch(g);return g;
}
export const firstTrail=parent=>trail(parent,'visitor-first-trail',trailSteps(FIRST_TRAIL));
// Later nights: the same shoes straight across the front of the floor of the hiding room.
export const footprints=parent=>trail(parent,'visitor-footprints',trailSteps([[0,0],[3.1,0]],.31));

// One small floury handprint, facing the room: a palm and four round fingers, the same flour as the feet.
export function handprint(parent){
 const g=new T.Group();g.name='visitor-handprint';parent.add(g);g.visible=false;
 const m=mat(0xfff4dc,{emissive:0xfff0d0,emissiveIntensity:.35}),disc=new T.CircleGeometry(1,14),edge=mat(0x8f7a72);
 const dab=(x,y,w,h,turn=0)=>{
  // A soft darker edge keeps the flour visible on cream cloth and plaster.
  for(const [material,grow,z] of [[edge,.007,-.004],[m,0,0]]){const o=new T.Mesh(disc,material);
   o.position.set(x,y,z);o.scale.set(w+grow,h+grow,1);o.rotation.z=turn;g.add(o)}};
 dab(0,0,.062,.056);for(const [x,y,turn] of [[-.055,.070,.3],[-.019,.092,.1],[.020,.092,-.1],[.056,.068,-.3]])
  dab(x,y,.0165,.032,turn);
 dab(-.078,.006,.030,.016,.5);repeat(g);g.rotation.z=-.18;return g;
}
// The visitor's slate: a small chalkboard by each keeping place, part of the room by day. At night the visitor leaves
// its mark on it: a ladder of three rungs with a star on one, for a high, a middle or a low hiding place.
export const RUNGS=Object.freeze({high:.085,middle:0,low:-.085});
const BLOCK=new T.BoxGeometry(1,1,1); // every side and board of every slate, stretched to its size
export function slate(parent,[x,y,z]){
 const g=new T.Group();g.name='visitor-slate';g.position.set(x,y,z);parent.add(g);
 const wood=mat(0x8f6c58),chalk=mat(0xf6efe2,{emissive:0xf6efe2,emissiveIntensity:.45});
 const box=(m,bx,by,bz,w,h,d)=>{
  const o=new T.Mesh(BLOCK,m);o.position.set(bx,by,bz);o.scale.set(w,h,d);g.add(o);return o};
 box(mat(0x3f4a48),0,0,0,.27,.35,.012);
 for(const s of [-1,1]){box(wood,s*.145,0,.004,.026,.40,.026);box(wood,0,s*.187,.004,.316,.026,.026)}
 const ladder=new T.Group(),marks={};g.add(ladder);
 const stroke=(from,to,r=.0065)=>line(ladder,[from[0],from[1],.010],[to[0],to[1],.010],r,chalk);
 for(const s of [-1,1])stroke([s*.052-.004*s,.150],[s*.066,-.152]);
 for(const [id,at] of Object.entries(RUNGS)){stroke([-.058,at-.034],[.060,at-.030]);
  marks[id]=star(g,0,at+.012,chalk)}
 repeat(ladder);ladder.visible=false;
 return {root:g,write(mark){ladder.visible=Boolean(mark);
  for(const [id,o] of Object.entries(marks))o.visible=id===mark}};
}
// A five-pointed star, drawn flat like the paper star by the doorstep.
function star(parent,x,y,material){
 const shape=new T.Shape();
 for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.019:.044;
  shape[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
 const o=new T.Mesh(new T.ShapeGeometry(shape),material);o.position.set(x,y,.016);
 o.visible=false;parent.add(o);return o;
}
