import * as T from 'three';
import {pleatedShade,eaveScallop} from './fabric-shapes.js';
import {ROOMS} from '../content.js';
import {palette as P,box,ball,cylinder,ring,line,arch,living,batch,repeat,finished} from './primitives.js';
import {overSeat,pillow} from './sofa.js';
import {strip,woolBall} from './soft-shapes.js';
import {craftMaterial,softTexture} from './textiles.js';
import {lanternGlow} from './visual-policy.js';
import {thing} from './house-things.js';
import {foliage,seeded,LEAF_GREENS} from './foliage.js';

function rose(p,x,y,z,scale=1){
 const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);p.add(g);
 for(let j=0;j<5;j++){const a=j*1.257;
  ball(g,Math.cos(a)*.038,Math.sin(a)*.038,0,.045,.046,.025,living(0xd5a0a1,'petal'))}
 ball(g,0,0,.021,.029,.029,.016,0xb77a88);return g;
}
function rosette(p,x,y,z,r=.1){
 ring(p,x,y,z,r,.009,P.gold);
 for(let k=0;k<5;k++){const a=k*1.257;ball(p,x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,z,.022,.035,.016,P.cream)}
 ball(p,x,y,z+.01,.016,.016,.012,P.gold);
}
function vase(p,x,y,z,color){
 const g=new T.Group();g.position.set(x,y,z);p.add(g);
 ball(g,0,.16,0,.12,.16,.12,color);cylinder(g,0,.30,0,.06,.14,color);ring(g,0,.38,0,.062,.014,P.gold,true);
 for(let i=0;i<4;i++){const a=i*2.3;
 line(g,[0,.37,0],[Math.sin(a)*.17,.67+i*.035,Math.cos(a)*.10],.008,0x6e8967);
 rose(g,Math.sin(a)*.17,.67+i*.035,Math.cos(a)*.10,.75)}
}
function borderShade(p){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const c=canvas.getContext('2d');
 for(const [x1,y1,x2,y2] of [[0,0,28,0],[128,0,100,0],[0,0,0,24],[0,128,0,
   100]]){const g=c.createLinearGradient(x1,y1,x2,y2);
 g.addColorStop(0,'rgba(45,26,39,.28)');g.addColorStop(1,'rgba(45,26,39,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const o=new T.Mesh(new T.PlaneGeometry(4.68,2.93),new T.MeshBasicMaterial({map:texture,transparent:true,
   depthWrite:false}));o.position.set(0,1.61,-1.485);o.renderOrder=-1; // under the sheer curtains
 o.userData.noBatch=true;p.add(o);
}
function dressKitchen(g,room,halo){
  vase(g,.56,1.04,-1.19,0xc48488);
  box(g,.60,1.93,-1.44,.48,.57,.04,P.gold);box(g,.60,1.93,-1.40,.39,.48,.02,0xebe1c7);
  rose(g,.60,1.96,-1.38,1.4);line(g,[.60,1.78,-1.38],[.60,1.94,-1.38],.012,0x7a956f);
  for(let i=0;i<5;i++){const x=1.13+i*.12;line(g,[x,2.9,-1.41],[x,2.71,-1.40],.007,P.gold);
  for(let j=0;j<4;j++)ball(g,x+Math.sin(j)*.035,2.67-j*.04,-1.38,.055,.045,.025,0x749277)}
  const runner=craftMaterial(0x9bac99);box(g,-.53,.7665,.13,.38,.01,.69,runner);
  for(let i=0;i<9;i++)line(g,[-.69+i*.04,.759,.48],[-.69+i*.04,.69,.48],.005,P.cream);
  cylinder(g,2.03,.23,-.05,.23,.37,0xb29570,.85);for(let i=0;i<6;i++){const a=i*1.04;
  ball(g,2.03+Math.cos(a)*.13,.43,-.05+Math.sin(a)*.11,.075,.07,.07,i%2?0xd3a44d:0x99865c)}
}

function dressParlor(g,room,halo,bulb){
  const x=-1.32;
  box(g,x,.62,-1.33,.91,1.12,.28,0xf0d5b6,true);arch(g,x,.15,-1.16,.61,.86,0x493d48,.02);
  box(g,x,1.22,-1.30,1.05,.12,.4,P.cream,true);
  for(let i=0;i<3;i++)line(g,[x-.23,.23+i*.07,-1.1],[x+.23,.25+i*.05,-1.1],.028,0x79624d);
  halo(room.x+x,.44,-.96,1.1,.19);
  ring(g,x,1.93,-1.43,.31,.048,P.gold);
  const mirror=cylinder(g,x,1.93,-1.45,.285,.016,0xa9b4b2);mirror.rotation.x=Math.PI/2;
  vase(g,x+.26,1.29,-1.26,0x9eaba1);cylinder(g,x+.46,1.40,-1.29,.048,.27,0xf3d9b6);
  ball(g,x+.46,1.58,-1.29,.023,.051,.023,bulb);
  // The knitted throw follows the seat it lies on and hangs over its front, with a fringe of the same wool.
  const wool=finished(0x78998c,'knit'),blanket=new T.Mesh(strip(overSeat(1.12,-.60,.31),{x:1.12,wide:.44,
    thick:.034}),wool);
  blanket.castShadow=blanket.receiveShadow=true;blanket.name='knitted-throw';g.add(blanket);
  for(let i=0;i<13;i++)line(g,[.915+i*.034,.315,-.095],[.915+i*.034+(i%3-1)*.007,.235-(i%2)*.012,-.093],.010,
    i%4?0x78998c:0xe2d2b3);
  for(const x of [-.41,.41,1.23])for(const s of [-1,1])for(const y of [.80,1.02])ball(g,x+s*.25,y,-.915,.018,.018,
    .015,P.gold);
}

function dressStudio(g,room,halo){
  for(let i=0;i<7;i++){const x=-.35+i*.22;line(g,[x,2.78,-1.47],[x,2.70-Math.sin(i)*.07,-1.45],.006,P.gold);
  const flag=box(g,x,2.57-Math.sin(i)*.07,-1.42,.15,.23,.018,[0xc894a6,0x94b0a4,
    0xd6bb8f][i%3]);flag.rotation.z=(i-3)*.03}
  box(g,-1.62,.29,-.37,.50,.40,.40,0xb59a81,true);ring(g,-1.62,.5,-.37,.2,.023,P.cream,true);
  for(let i=0;i<3;i++){const x=-1.74+i*.12;thing(g,'yarn-basket',[x,.49,-.37],p=>
   woolBall(p,x,.53,-.37,.092,[0xbd829e,0xa2b7ad,0xe2c392][i],{small:true}))}
  thing(g,'studio-flowers',[1.54,.75,-.40],p=>vase(p,1.54,.75,-.40,0xc391a8));
  for(let i=0;i<6;i++)box(g,-.96+i*.06,.833,-.48,.044,.008,.10,[0xc48b9c,0xc49b76,0x859f97][i%3]);
}

function dressBedroom(g,room,halo){
  const quilt=finished(0xa17f9e,'knit');box(g,-.48,.865,-.04,1.72,.032,1.09,quilt,true);
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){const x=-1.17+i*.275,z=-.44+j*.27;ball(g,x,.889,z,.017,.009,.017,P.cream);}
  for(const x of [-1.43,.47]){cylinder(g,x,.95,.67,.035,1.48,P.wood);
  ball(g,x,1.71,.67,.082,.10,.082,P.gold);rose(g,x,1.56,.70,1)}
  for(let i=0;i<6;i++)rose(g,-1.12+i*.26,1.28+Math.sin(i*.6)*.16,-1.30,.75);
  pillow(g,-.86,.96,-1.06,.60,.20,.40,0xe9c9bb).rotation.z=.08;
  for(const x of [-.96,-.72])ball(g,x,.945,-.897,.015,.015,.015,P.gold);
}

const ROOM_DRESSING={kitchen:dressKitchen,parlor:dressParlor,studio:dressStudio,bedroom:dressBedroom};

const green=rnd=>LEAF_GREENS[Math.floor(rnd()*LEAF_GREENS.length)];
// Winding jasmine and roses follow the two outer posts, not the room centres: at each joint a leaf outwards,
// between two
// joints a smaller one inwards, and here and there one towards the viewer. Instances (foliage.js).
function vineOnPosts(root){
 const vine=foliage(),rnd=seeded(7),at=i=>[5.03+Math.sin(i*.53)*.10,.22+i*.175,1.70+Math.cos(i*.53)*.08];
 for(const sign of [-1,1])for(let i=0;i<34;i++){
  const side=([x,y,z])=>[sign*x,y,z],p=side(at(i)),q=side(at(i+.5)),face=()=>[(rnd()-.5)*.8,.15+rnd()*.5,1];
  if(i)vine.stem(side(at(i-1)),p,.015);
  const out=.45+rnd()*.55,inn=.55+rnd()*.5;
  vine.leaf(p,[sign*Math.cos(out),Math.sin(out),.1],face(),.23+.07*rnd(),green(rnd));
  if(i<33)vine.leaf([q[0],q[1],Math.max(q[2],1.80)],[-sign*Math.cos(inn),Math.sin(inn),.3],face(),.15+.06*rnd(),
   green(rnd));
  if(i%3===1)vine.leaf([p[0],p[1]-.05,p[2]+.03],[sign*(rnd()-.2),-.3-rnd()*.5,.5],face(),.17+.05*rnd(),green(rnd));
  if(i%4===0)vine.rose(p[0],p[1],p[2]+.09,1.1);
 }
 vine.build(root,'vine');
}
export function createCraftDetails(parent){
 const root=new T.Group();parent.add(root);const halos=[];const glow=softTexture();
 const bulb=new T.MeshStandardMaterial({color:0xffebbf,emissive:0xffbd67,emissiveIntensity:1.5,roughness:.2});
 function halo(x,y,z,size,opacity=.24){const m=new T.SpriteMaterial({map:glow,
   color:0xffcb88,transparent:true,opacity,depthWrite:false,
   blending:T.AdditiveBlending});const s=new T.Sprite(m);s.position.set(x,y,z);
   s.scale.set(size,size,1);parent.add(s);halos.push({s,opacity});}
 function sconce(p,x,y,z,room){
  ball(p,x,y,z,.10,.20,.055,P.gold);line(p,[x,y-.06,z],[x,y-.10,z+.23],.025,P.gold);
  cylinder(p,x,y-.10,z+.23,.085,.04,P.gold);ball(p,x,y+.045,z+.23,.085,.14,.085,bulb);
  pleatedShade(p,x,y+.075,z+.23,.24,.22);ring(p,x,y-.04,z+.23,.24,.018,P.gold,true);
  halo(room.x+x,room.y+y+.07,z+.32,1.5,.25);
 }
 for(const room of ROOMS){
  const g=new T.Group();g.position.set(room.x,room.y,0);root.add(g);borderShade(g);
  // Recessed wainscoting, miniature moulding and nail-head trim.
  for(let i=0;i<6;i++){const x=-1.94+i*.77;
  for(const side of [-1,1])box(g,x+side*.30,.472,-1.555,.02,.55,.024,P.cream);
  for(const y of [.20,.75])box(g,x,y,-1.555,.62,.018,.024,P.cream)}
  box(g,0,1.01,-1.54,4.68,.023,.025,P.gold);box(g,0,3.00,-1.48,4.60,.04,.10,P.gold);
  for(const x of [-2.296,2.296]){box(g,x,1.57,-1.54,.10,2.95,.12,P.cream);rosette(g,x,2.83,-1.468,.065)}
  sconce(g,room.id==='parlor'?-1.82:1.94,2.35,-1.43,room);
  // Contact shadows remain available even in battery-friendly shadowless mode.
  const shadow=new T.Mesh(new T.PlaneGeometry(3.7,2.75),new T.MeshBasicMaterial({map:glow,
    color:0x422535,transparent:true,opacity:.17,
    depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.118,-.10);
    shadow.userData.noBatch=true;g.add(shadow);
  ROOM_DRESSING[room.id]?.(g,room,halo,bulb);
 }
 // The gold nails of the floor edges are one group: the open front takes them away with the edge they sit in.
 const nails=new T.Group();nails.name='front-nails';nails.userData.noBatch=true;root.add(nails);
 for(const room of ROOMS)for(let j=0;j<12;j++)
  ball(nails,room.x-2.19+j*.4,room.y-.017,1.845,.025,.025,.018,P.gold);
 repeat(nails);
 // Carved scalloped eaves and corbels: the silhouette reads as a handmade miniature.
 for(const sign of [-1,1]){
  for(let i=0;i<17;i++){const x=sign*(.23+i*.29),y=8.14-Math.abs(x)*.367;eaveScallop(root,x,y-.04,1.975,-sign*.35)}
  for(const y of [.19,3.39,6.54])for(const x of [0,sign*4.84]){const support=box(root,x,y-.18,1.62,.25,
    .35,.27,P.cream,true);support.rotation.z=sign*.10;rosette(root,x,y-.13,1.80,.074)}
 }
 // Attic dial and a strand of steady fairy lights (no strobing), its ends behind the eaves, never through the roof.
 const dial=cylinder(root,0,7.15,-1.52,.45,.05,0xf1ddbd);dial.rotation.x=Math.PI/2;
 ring(root,0,7.15,-1.47,.47,.037,P.gold);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;
 ball(root,Math.sin(a)*.36,7.15+Math.cos(a)*.36,-1.425,.018,.018,.012,0x795b63)}
 line(root,[0,7.15,-1.41],[.16,7.37,-1.41],.015,P.dark);line(root,[0,7.15,-1.41],[-.20,7.09,-1.41],.012,P.dark);
 for(let i=2;i<17;i++){const x=-4.46+i*.495,y=6.72-.18*Math.cos(x*.66);
 if(i>2)line(root,[x-.495,6.72-.18*Math.cos((x-.495)*.66),1.84],[x,y,1.84],.01,P.gold);
 ball(root,x,y-.06,1.84,.035,.058,.035,bulb);if(i%3===0)halo(x,y-.06,1.87,.66,.15)}
 vineOnPosts(root);
 batch(root);
 return {update(mix){bulb.emissiveIntensity=1.2+mix*2.1;
 for(const h of halos){h.s.material.opacity=h.opacity*(.3+mix*.7)}},root};
}

// A garden lantern: a brass post, four corner bars round one pane of glass, a small roof. It is the house's
// lamp, so it is the thing to touch when the evening or the morning is let in.
function lantern(g,x,z,glass,halos){
 line(g,[x,-.15,z],[x,1.14,z],.034,P.gold);cylinder(g,x,-.12,z,.10,.05,P.gold);
 box(g,x,1.16,z,.34,.05,.34,P.gold,true);box(g,x,1.364,z,.23,.35,.23,glass,true);
 for(const dx of [-.14,.14])for(const dz of [-.14,.14])line(g,[x+dx,1.17,z+dz],[x+dx,1.56,z+dz],.014,P.gold);
 box(g,x,1.57,z,.41,.05,.41,P.dark,true);box(g,x,1.62,z,.25,.06,.25,P.dark,true);ball(g,x,1.69,z,.045,.06,.045,
   P.gold);
 const halo=new T.Sprite(new T.SpriteMaterial({map:softTexture(),color:0xffc27d,transparent:true,opacity:0,
  depthWrite:false,blending:T.AdditiveBlending}));halo.position.set(x,1.36,z+.2);halo.scale.set(1.7,1.7,1);
 halo.visible=false;g.add(halo);halos.push(halo);
 const hit=new T.Mesh(new T.BoxGeometry(1.1,2.1,.7),new T.MeshBasicMaterial({visible:false}));
 hit.name='garden-lantern-touch';hit.position.set(x,.95,z);hit.userData={lampTap:true};g.add(hit);return hit;
}

// A pot with its soil and rim, as plant() draws it; its stems and leaves are instances, seven fanned out, two
// leaves each.
function pottedPlant(p,gf,rnd,x,y,z,s){
 const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);cylinder(g,0,.17,0,.19,.34,0xba827b,.72);
 ring(g,0,.34,0,.19,.025,P.cream,true);cylinder(g,0,.34,0,.155,.015,0x68534d);
 for(let i=0;i<7;i++){const a=i*2.4,h=.65+(i%3)*.13,c=Math.cos(a),n=Math.sin(a);
  const base=[x,y+.32*s,z],tip=[x+c*.22*s,y+h*s,z+n*.22*s];gf.stem(base,tip,.012*s);
  for(const f of [.55,1])gf.leaf(base.map((v,k)=>v+(tip[k]-v)*f),[c,.55-f*.3,n],[-c*.5,1,.8],(.42+.14*rnd())*s,
   green(rnd))}
}
// A mound of moss with felt leaves lying over it like shingles, the lower ones flatter.
function shrub(gf,rnd,x,z){for(let k=0;k<18;
   k++){const a=k*2.4+rnd()*.5,r=Math.sqrt((k+.5)/18),c=Math.cos(a),n=Math.sin(a);
 gf.leaf([x+c*r*.24,.075-r*r*.05,z+n*r*.2],[c,.95-r*.6,n],[c*.4,1,.6+n*.3],.17+.07*rnd(),green(rnd))}}
// A tuft: a few narrow blades from one root.
function tuft(gf,rnd,x,z,h){for(let b=0;b<5;b++)gf.leaf([x+(rnd()-.5)*.07,-.12,z+(rnd()-.5)*.05],
 [(b-2)*.28+(rnd()-.5)*.2,1,(rnd()-.3)*.5],[0,.2,1],h*(.75+.5*rnd()),green(rnd),h*.2)}
export function createGarden(parent){
 const g=new T.Group();parent.add(g);const targets=[],halos=[],rnd=seeded(11);
 // the lanterns' posts stay clear of every leaf
 const gf=foliage(([x,,z])=>Math.hypot(Math.abs(x)-5.62,z-1.22)<.42);
 const glass=new T.MeshStandardMaterial({color:0xd9b76b,emissive:0xffb55c,emissiveIntensity:0,roughness:.45});
 // A dark walnut plinth with a moss-and-stone garden, instead of a floating slab.
 const wood=craftMaterial(0x745343,'wood');box(g,0,-.49,.08,12.8,.42,5.0,wood,true);
 box(g,0,-.27,.08,12.82,.05,5.03,P.gold,true);box(g,0,-.20,.08,12.75,.11,4.94,0x849081,true);
 for(let i=0;i<18;i++){const x=-5.95+i*.70;
 box(g,x,-.123,2.18,.62,.055,.51,[0xcab7a1,0xe0cbb0,0xbba68f][i%3],true).rotation.y=Math.sin(i)*.08}
 for(const x of [-6.0,6.0])for(let i=0;i<5;i++)box(g,x,-.12,-1.78+i*.77,.54,.06,.65,0xd5c3a6,true);
 for(let sign of [-1,1]){
  for(let i=0;i<9;i++){const x=sign*(5.17+(i%3)*.36),z=-1.55+Math.floor(i/3)*1.13;
  ball(g,x,-.035,z,.34,.13,.28,i%2?0x7b977a:0x9ba782);
  if(i%2===0)pottedPlant(g,gf,rnd,x,.02,z,.50);else shrub(gf,rnd,x,z)}
  for(let i=0;i<20;i++){const x=sign*(5.10+(i%4)*.27),z=-1.65+Math.floor(i/4)*.68;gf.rose(x,.16+(i%3)*.04,z,.7);
   if(Math.hypot(Math.abs(x)-5.62,z-1.22)>.3)gf.stem([x,-.15,z-.02],[x,.16+(i%3)*.04,z-.015],.008);
   if(i%2)tuft(gf,rnd,x+.13,z+.2,.16)}
  targets.push(lantern(g,sign*5.62,1.22,glass,halos));
 }
 // Low tufts in some of the joints between the front stones.
 for(let i=0;i<17;i++)if(i%3!==1)tuft(gf,rnd,-5.6+i*.70,2.16+(rnd()-.5)*.3,.11);
 gf.build(g,'garden');
 // Front feet and miniature brass corner plates anchor the whole toy in space.
 for(const x of [-5.6,5.6])for(const z of [-1.75,1.9])ball(g,x,-.73,z,.19,.22,.18,wood);
 for(const x of [-5.5,5.5]){box(g,x,-.48,2.60,.58,.20,.025,P.gold,true);
 for(const dx of [-.2,.2])ball(g,x+dx,-.48,2.62,.025,.025,.01,P.dark)}
 batch(g);return {root:g,targets,update(mix,waits,reduced){
  const level=lanternGlow(mix,waits,performance.now()/1000,reduced);glass.emissiveIntensity=level;
  for(const h of halos){h.visible=level>.02;h.material.opacity=Math.min(.6,level*.26)}}};
}
