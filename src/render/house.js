import {rugRelief} from './displacement.js';
import {sofa,pillow} from './sofa.js';
import {CLOTH,isCloth} from './textile.js';
import {fringe} from './soft-shapes.js';
import {dressWorld} from './world-dressing.js';
import {layRoof,layRidge} from './architecture.js';
import * as T from 'three';
import {crescentGeometry} from './resident-effects.js';
import {hangingMoon,ceilingMoons} from './hanging-moon.js';
import {createLampPool} from './lamp-pool.js';
import {buildPortrait} from './sign-props.js';
import {drapedCurtain,valance,doily} from './fabric-shapes.js';
import {craftMaterial} from './textiles.js';
import {thing} from './house-things.js';
import {ROOMS} from '../content.js';
import {palette as P,box,ball,cylinder,ring,line,arch,mat,glaze,texture,texturedPlane,plant,
  lamp,cup,books,batch,finished,finishPaint} from './primitives.js';
const originalTeaPaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
const housePaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});housePaint.name='house-painted-matte';
function unifyPaintedColors(root){
 root.traverse(o=>{
  if(!o.isMesh)return;for(let n=o;n&&n!==root;n=n.parent)if(n.userData.noBatch)return;
  const m=o.material,finish=m?.vertexColors?null:m?.userData.finish;
  // Only the primitive factory's ordinary opaque matte finish is equivalent, or a named finish (finishPaint keeps
  // its colour on the vertices). Textiles, porcelain, brass, window emissives and moving roots stay intact.
  if(!finish&&(!m?.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.vertexColors||m.map||
    m.bumpMap||m.normalMap||m.roughnessMap||m.metalnessMap||m.alphaMap||
    m.aoMap||m.lightMap||m.displacementMap||m.envMap||m.metalness!==0||m.roughness!==.82||
      m.transparent||m.opacity!==1||m.side!==T.FrontSide||m.userData.through||
    m.emissive.getHex()!==0||m.flatShading||m.alphaTest||m.wireframe))return;
  const g=o.geometry.clone(),count=g.attributes.position.count,c=m.color,data=new Float32Array(count*3);
  for(let i=0;i<count;i++)data.set([c.r,c.g,c.b],i*3);
  g.setAttribute('color',new T.BufferAttribute(data,3));o.geometry=g;
  if(isCloth(finish))g.setAttribute('uv',new T.BufferAttribute(
   new Float32Array(count*2).fill(CLOTH[finish]),2)); // all cloths in one batch
  o.material=finish?finishPaint(isCloth(finish)?'textile':finish):housePaint;
 });
}
function window(p,x,y,theme,lights){
 valance(p,x,y+1.57,-1.18);
 arch(p,x,y,-1.655,1.05,1.65,P.cream,.10);
 const glass=mat(0xb9cacc,{emissive:0xc3bcbb,emissiveIntensity:.15});
 arch(p,x,y+.085,-1.53,.87,1.47,glass,.025);lights.push(glass);
 box(p,x,y+.75,-1.47,.05,1.35,.05,P.cream);box(p,x,y+.66,-1.47,.9,.045,.05,P.cream);
 box(p,x,y-.025,-1.48,1.3,.09,.4,P.cream,true);
 for(const side of [-1,1]){box(p,x+side*.72,y+.73,-1.53,.28,1.5,.08,theme);
 for(let j=0;j<7;j++)box(p,x+side*.72,y+.13+j*.18,-1.465,.23,.05,.08,P.cream);
 drapedCurtain(p,x+side*.53,y+.76,-1.28,side);ring(p,x+side*.5,y+.79,-1.3,.09,.02,P.gold,true)}
 line(p,[x-.75,y+1.67,-1.28],[x+.75,y+1.67,-1.28],.025,P.gold);
}
function chair(p,x,z,color,rot=0){const g=new T.Group();g.position.set(x,0,z);
g.rotation.y=rot;p.add(g);box(g,0,.51,0,.48,.11,.48,color,true);
box(g,0,.88,-.21,.45,.68,.07,color,true);
for(const a of [-1,1])for(const b of [-1,1])box(g,a*.17,.24,b*.16,.045,.5,.045,P.wood);
for(let i=0;i<3;i++)box(g,-.12+i*.12,.9,-.162,.025,.4,.03,P.cream);return g}
function kitchen(p){
 for(let i=0;i<3;i++){const x=-1.45+i*.83;box(p,x,.48,-1.1,.81,.92,.71,0x8bac9d,true);
 box(p,x,.5,-.722,.68,.71,.04,0xa7c5b2,true);ball(p,x+.20,.58,-.682,.035,.035,.025,P.gold)}
 box(p,-.60,.98,-1.08,2.66,.10,.82,P.cream,true);
 const sink=cylinder(p,-1.27,1.038,-1.06,.24,.025,0x6e8c89);sink.scale.z*=.68;
 ring(p,-1.27,1.055,-1.06,.24,.016,0xe2cfb6,true).scale.y*=.68;
 line(p,[-1.27,1.04,-1.26],[-1.27,1.32,-1.26],.02,P.gold);
 line(p,[-1.27,1.32,-1.26],[-1.27,1.32,-1.08],.02,P.gold);
 line(p,[-1.27,1.32,-1.08],[-1.27,1.24,-1.08],.02,P.gold);
 box(p,1.25,.47,-1.1,.86,.94,.78,0xe9d9c0,true);
 box(p,1.25,.44,-.692,.62,.50,.04,0x594e59,true);box(p,1.25,.98,-1.1,.89,.06,.81,P.cream);
 for(const x of [1.02,1.48])for(const z of [-1.32,-.91])ring(p,x,1.03,z,.12,.025,0x6a6368,true);
 const steamAnchor=new T.Group();steamAnchor.name='kettle-steam-anchor';
 steamAnchor.position.set(1.02,1.435,-.91);steamAnchor.userData.noBatch=true;
 p.add(steamAnchor);ball(p,1.02,1.235,-.91,.17,.18,.17,0xbc969f);
 cylinder(p,1.02,1.405,-.91,.13,.035,P.gold);ring(p,1.02,1.395,-.91,.14,.02,P.gold);
 line(p,[.87,1.225,-.91],[.73,1.375,-.91],.036,0xbc969f);
 box(p,.24,2.26,-1.35,1.65,.085,.50,P.wood);
 for(let i=0;i<4;i++){cylinder(p,-.34+i*.36,2.44,-1.32,.12,.3,[0xe2baa5,0xb09cbd,0xe3d6af,0x9db9ad][i]);
 cylinder(p,-.34+i*.36,2.60,-1.32,.13,.04,P.wood)}
 box(p,-.53,.70,.1,1.12,.10,.75,P.wood,true);
 for(const x of [-.94,-.12])for(const z of [-.15,.36])box(p,x,.34,z,.06,.70,.06,P.wood);
 box(p,-.53,.758,.1,.34,.014,.73,0xe3b6bc);
 const teaSet=new T.Group();teaSet.name='kitchen-original-tea-set';p.add(teaSet);
 cup(teaSet,-.73,.77,.1);cup(teaSet,-.30,.77,.13,0xa3c3b0);
 cylinder(teaSet,-.49,.775,.13,.12,.015,P.cream);ball(teaSet,-.49,.807,.13,.06,.026,.06,0xb98d65);
 // Preserve the two porcelain glazes; painted tea/snack/plate share one batch.
 teaSet.traverse(o=>{if(!o.isMesh||o.material.isMeshPhysicalMaterial)return;
 const g=o.geometry.clone(),count=g.attributes.position.count,c=o.material.color,data=new Float32Array(count*3);
 for(let i=0;i<count;i++)data.set([c.r,c.g,c.b],i*3);
 g.setAttribute('color',new T.BufferAttribute(data,3));o.geometry=g;o.material=originalTeaPaint});
 batch(teaSet);doily(teaSet,-.52,.773,.1,.69);teaSet.userData.noBatch=true; // the cloth leaves with its cups
 chair(p,-1.50,.08,0xc1d1b4,Math.PI/2);chair(p,.4,.15,0xc1d1b4,-Math.PI/2);
 window(p,-1.45,1.15,0x8caf9d,[]);
 return teaSet;
}
function parlor(p){
 doily(p,.15,.511,.45,.66);
 sofa(p);
 for(const x of [-.64,1.5])for(const z of [-.88,-.24])cylinder(p,x,.12,z,.045,.24,P.gold);
 const table=cylinder(p,.15,.47,.45,.53,.07,P.wood);table.scale.z=.64;for(let i=0;i<3;i++){const a=i*2.1;
 line(p,[.15+Math.cos(a)*.4,.04,.45+Math.sin(a)*.27],[.15+Math.cos(a)*.25,.45,
   .45+Math.sin(a)*.18],.035,P.wood)}cup(p,-.18,.51,.38);
 lamp(p,-1.67,0,-.83,1.65);createLampPool(p,-1.67,-.83,1.8,{y:.128,stat:true,
   name:'lamp-pool-static',room:'parlor',color:0xffa88f});
 box(p,1.94,.82,-.85,.5,1.64,.54,P.wood);
 for(let i=0;i<3;i++){box(p,1.94,.18+i*.54,-.52,.44,.04,.56,P.cream);books(p,1.74,.2+i*.54,-.62)}
 box(p,.35,2.08,-1.51,.88,1.03,.09,P.gold,true);
 box(p,.35,2.08,-1.45,.75,.90,.025,0x73616f);buildPortrait(p,.35,2.08,-1.43);
}
function studio(p){
 box(p,-.2,.77,-.8,2.48,.12,.90,P.cream,true);
 for(const x of [-1.3,.9])for(const z of [-1.07,-.53])box(p,x,.36,z,.08,.73,.08,P.wood);
 box(p,.56,.50,-.8,.52,.58,.65,0xb8a6c8);
 for(let i=0;i<2;i++){box(p,.56,.33+i*.27,-.45,.44,.23,.04,0xd0bfd8);ball(p,.56,.33+i*.27,-.41,.035,.035,.02,P.gold)}
 box(p,-.35,.8775,-.78,.8,.095,.4,0x5d5664,true);
 box(p,-.15,1.10,-.82,.20,.42,.27,0x5d5664,true);box(p,-.35,1.28,-.82,.55,.16,.26,0x5d5664,true);
 box(p,-.58,1.07,-.82,.05,.30,.05,P.gold);ring(p,-.03,1.16,-.82,.13,.025,P.gold).rotation.y=Math.PI/2;
 for(let i=0;i<3;i++){const x=-1.10+i*.19;thing(p,'thread-jars',[x,.83,-.93],q=>{
  cylinder(q,x,.93,-.93,.06,.20,[0xdaa3ad,0x88b5a9,0xe6d1ad][i]);cylinder(q,x,1.04,-.93,.075,.024,P.wood)})}
 const studioChair=chair(p,-.38,.28,0xad99bd);studioChair.name='studio-work-chair';
 // Batch this complete chair before excluding it from room-wide batching.
 // The work camera can hide and restore it without losing any upholstery.
 unifyPaintedColors(studioChair);batch(studioChair);studioChair.userData.noBatch=true;
 box(p,1.50,.35,-.63,.65,.68,.76,0xb99a81,true);box(p,1.50,.7,-.63,.70,.09,.8,P.cream);books(p,1.25,.75,-.84);
 window(p,-1.35,1.30,0xb1a2c3,[]);
 // The thread board on this wall is a story landmark (story-props.js): its pegs change with the save.
 return studioChair;
}
function bedroom(p){
 box(p,-.48,.35,-.42,1.79,.40,2.12,P.wood,true);
 arch(p,-.48,.28,-1.51,1.96,1.45,finished(0xc496a0,'quilt'),.12);arch(p,-.48,.31,-1.37,1.69,1.25,0xebc9c7,.03);
 box(p,-.48,.63,-.42,1.73,.25,2.06,finished(P.cream,'quilt'),true);pillow(p,-.48,.82,-1.03,1.42,.24,.60,0xf8e8d8);
 box(p,-.48,.78,-.01,1.78,.15,1.23,finished(0xabafc5,'quilt'),true);
 for(let i=0;i<6;i++)box(p,-1.25+i*.3,.868,-.02,.04,.006,1.13,0xe8d4d5);
 box(p,-.48,.70,.65,1.86,.75,.13,finished(0xc496a0,'quilt'),true);
 box(p,1.28,.35,-.97,.74,.70,.67,P.cream,true);box(p,1.28,.41,-.613,.62,.26,.035,0xe0c9bc);
 ball(p,1.28,.41,-.58,.035,.035,.025,P.gold);lamp(p,1.28,.702,-.98,.58);
 window(p,.5,1.23,0xc5a989,[]);
 const mobile=new T.Group();mobile.position.set(-1.7,2.55,-.6);p.add(mobile);ceilingMoons(mobile);
}
export function makeFurniture(id){const g=new T.Group();
 if(id==='plant')plant(g,0,0,0,.8);
 if(id==='lamp'){lamp(g,0,0,0,.9);const pool=createLampPool(g,0,0,1.15,{y:.03});g.userData.pool=pool}
 if(id==='rug')texturedPlane(g,0,.025,0,1.02,.74,texture('rug',['#d4a7b5','#866477']),true);
 if(id==='bear'){const tan=craftMaterial(0xc19778,'fabric');
 ball(g,0,.33,0,.2,.23,.17,tan);ball(g,0,.62,0,.23,.21,.18,tan);
 for(const x of [-.17,.17]){ball(g,x,.79,0,.08,.08,.06,tan);ball(g,x,.10,.04,.1,.10,.12,tan);
 ball(g,x*1.3,.35,.01,.09,.13,.10,tan)}ball(g,0,.56,.16,.10,.08,.045,P.cream);
 for(const x of [-.073,.073])ball(g,x,.65,.169,.024,.028,.016,P.ink);
 ball(g,0,.588,.203,.032,.023,.015,P.ink);box(g,0,.42,.164,.19,.06,.015,craftMaterial(P.rose,'fabric'))}
 if(id==='musicbox'){const caseWood=craftMaterial(0x9b7068,'wood');
 box(g,0,.16,0,.55,.32,.44,caseWood,true);box(g,0,.33,-.17,.54,.28,.05,P.gold,true).rotation.x=-.5;
 box(g,0,.336,0,.5,.04,.39,P.cream);cylinder(g,0,.39,0,.12,.07,P.gold);
 ball(g,0,.58,0,.08,.10,.08,glaze(P.cream));cylinder(g,0,.47,0,.14,.15,craftMaterial(P.rose,'fabric'),1.6);
 line(g,[.29,.21,0],[.39,.21,0],.02,P.gold);ball(g,.40,.23,0,.03,.05,.03,glaze(P.cream))}
 if(id==='mobile')hangingMoon(g);
 if(id==='cup')cup(g,0,.02,0,P.cream);
 g.name=`furniture-${id}`;
 return g;
}
// One room's shell: back wall, wainscot, floor, rug, authored furniture and its own warm light.
function buildRoom(root,staticRoot,room,lights){
 let originalTeaSet=null,studioChair=null;
 const g=new T.Group();g.position.set(room.x,room.y,0);staticRoot.add(g);
 box(g,0,1.57,-1.75,4.76,3.10,.15,room.tint);
 const color={kitchen:'#dfd5b8',parlor:'#d5b99c',studio:'#d6c9b2',bedroom:'#dfcca9'}[room.id];
 texturedPlane(g,0,1.87,-1.665,4.70,2.45,texture('wall',[color,'#fff0dc']));
 box(g,0,.45,-1.63,4.65,.82,.05,room.tint);
 for(let i=0;i<10;i++)box(g,-2.25+i*.50,.46,-1.59,.025,.70,.035,P.cream);box(g,0,.92,-1.60,4.72,.047,.055,P.cream);
 box(g,0,.13,-1.55,4.70,.13,.12,P.cream);box(g,0,3.08,-1.59,4.78,.15,.19,P.cream);
 texturedPlane(g,0,.101,0,4.71,3.40,texture('tile',room.id==='kitchen'?['#e7dcc5',
   '#90aba0']:['#dfc6b5','#b0938e']),true);
 if(room.id!=='kitchen'){const rug=texturedPlane(g,0,.111,.15,3.6,2.6,texture('rug',room.id==='parlor'?['#be8297',
   '#f0d7b7']:room.id==='studio'?['#a798bb','#e5d1ba']:['#a6afbb','#e9d0bc']),true);
  rug.geometry.dispose();rug.geometry=rugRelief(3.6,2.6);rug.castShadow=true;
  for(const s of [-1,1]){const o=new T.Mesh(fringe(s,{x:1.79,from:-1.12,to:1.42,y:.121}),mat(0xeadbc0));
    o.castShadow=o.receiveShadow=true;o.name='rug-fringe';g.add(o)}}
 if(room.id==='kitchen')originalTeaSet=kitchen(g);if(room.id==='parlor')parlor(g);
 if(room.id==='studio')studioChair=studio(g);if(room.id==='bedroom')bedroom(g);
 dressWorld(g,room);
 // Warm little pools of light, kept independent of decorative meshes.
 const light=new T.PointLight(0xffd4a0,1.7,5,2);light.position.set(room.x,room.y+2,-.3);
 light.userData.room=room.id;root.add(light);lights.push(light);
 return {originalTeaSet,studioChair};
}
// The gabled tile roof with its cream and gold ridge lines.
function buildRoof(staticRoot){
 const roofShape=new T.Shape();roofShape.moveTo(-4.90,6.4);roofShape.lineTo(0,8.20);
 roofShape.lineTo(4.90,6.4);roofShape.closePath();
 const gable=new T.Mesh(new T.ExtrudeGeometry(roofShape,{depth:.15,bevelEnabled:false}),
   mat(0xe8d7c1));gable.position.z=-1.77;staticRoot.add(gable);
 for(const sign of [-1,1]){const roof=box(staticRoot,sign*2.56,7.30,-.05,5.5,.18,3.97,
   0x8a5d4d);roof.rotation.z=-sign*.355;
 layRoof(staticRoot,sign,box);
 line(staticRoot,[0,8.30,1.99],[sign*5.17,6.37,1.99],.095,P.cream);
 line(staticRoot,[0,8.36,-2.05],[sign*5.17,6.44,-2.05],.07,P.cream)}
 line(staticRoot,[0,8.31,-2.08],[0,8.31,2.0],.07,P.gold);layRidge(staticRoot,mat);
}

// The big pots beside the house: x, y, z and size. No leaf goes through a wall (tests/leaves-outside-2026-12-29).
export const OUTSIDE_POTS=[[-5.49,.045,-.56,1.48],[5.37,.045,-.65,1.25],[-5.4,.045,.79,.8]];
export function createHouse(scene){
 const root=new T.Group();root.position.y=.26;scene.add(root);const staticRoot=new T.Group();
 root.add(staticRoot);const lights=[];let originalTeaSet=null,studioChair=null;
 // The ceiling and its front lip cross the raised sewing grip's sightline.
 // Keep their original shapes/finishes in a local batch that can be restored.
 const workCeiling=new T.Group();workCeiling.name='sewing-ceiling-cutaway';root.add(workCeiling);
 for(let j=0;j<2;j++)box(staticRoot,0,j*3.2,0,9.85,.19,3.65,P.wood);
 box(workCeiling,0,6.4,-.02,9.85,.16,3.65,P.cream).name='work-ceiling-slab';
 for(const room of ROOMS){const built=buildRoom(root,staticRoot,room,lights);
  originalTeaSet??=built.originalTeaSet;studioChair??=built.studioChair}
 for(const x of [-4.84,0,4.84]){box(staticRoot,x,3.2,-1.70,.19,6.4,.28,P.cream);
 box(staticRoot,x,3.2,1.65,.14,6.4,.20,P.cream);
 for(const y of [.17,3.3,6.35])box(staticRoot,x,y,1.65,.23,.20,.26,P.cream,true)}
 // Side walls are deliberately cut back: the front and near corners stay open for play.
 for(const x of [-4.83,4.83])box(staticRoot,x,3.2,-.99,.14,6.4,1.35,0xd4c2b0);
 for(const y of [0,3.2,6.4]){const assembly=y===6.4?workCeiling:staticRoot;
 const cream=box(assembly,0,y+.03,1.77,9.91,.15,.10,P.cream),gold=box(assembly,0,y-.065,1.80,9.87,.03,.04,P.gold);
 if(y===6.4){cream.name='work-ceiling-cream-fascia';gold.name='work-ceiling-gold-fascia'}}
 buildRoof(staticRoot);
 box(staticRoot,-3.02,7.63,-1.06,.52,.86,.60,0xe1ccb4);box(staticRoot,-3.02,8.08,-1.06,.69,.13,.77,P.cream);
 // Hanging moon over the roof's open triangular recess.
 line(staticRoot,[0,8.10,1.72],[0,7.66,1.72],.008,P.gold);
 const moon=new T.Mesh(crescentGeometry(.29),mat(P.gold));moon.name='hanging-crescent';
 moon.userData.noBatch=true;moon.position.set(.13,7.42,1.73);moon.rotation.z=-.18;
 moon.castShadow=true;staticRoot.add(moon);
 for(const p of OUTSIDE_POTS)plant(staticRoot,...p);
 // Twelve tiny outside steps make the two-storey miniature legible.
 for(let i=0;i<12;i++)box(staticRoot,5.02,.13+i*.266,1.48-i*.23,.52,.20,.31,0xc5ac94);
 line(staticRoot,[5.29,.55,1.62],[5.29,3.60,-1.18],.023,P.cream);
 for(let i=0;i<6;i++)line(staticRoot,[5.29,.18+i*.53,1.44-i*.46],[5.29,.73+i*.53,1.44-i*.46],.022,P.cream);
 const windows=new Set();
 staticRoot.traverse(o=>{
   if(o.material?.color?.getHex()===0xb9cacc)windows.add(o.material)});unifyPaintedColors(workCeiling);
 batch(workCeiling);workCeiling.userData.noBatch=true;unifyPaintedColors(staticRoot);batch(staticRoot);
 return {root,staticRoot,lights,windows,originalTeaSet,studioChair,workCeiling};
}
