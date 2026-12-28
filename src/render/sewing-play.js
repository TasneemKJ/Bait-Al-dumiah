import {buildGrabCue,showGrabCue} from './grab-cue.js';
import * as T from 'three';
import {ROOMS,STITCH_TABLE} from '../content.js';
import {stitchStatus} from '../simulation.js';
import {mat,palette as P,texture,batch} from './primitives.js';
import {buildMendedBear} from './story-props.js';
import {MEND_VIEW} from './stitch-camera.js';

const silver=new T.MeshStandardMaterial({color:0xa9b6b5,metalness:.45,roughness:.32});
function mesh(parent,geometry,material,position=[0,0,0],name=''){
 const o=new T.Mesh(geometry,material);o.position.fromArray(position);o.name=name;
 o.castShadow=!(material.transparent||material.isMeshBasicMaterial);o.receiveShadow=true;parent.add(o);return o;
}
function group(parent,name){const o=new T.Group();o.name=name;o.userData.noBatch=true;parent.add(o);return o}
function box(parent,size,material,position,name=''){return mesh(parent,
  new T.BoxGeometry(...size),material,position,name)}
function torus(parent,r,tube,material,position,flat=false){const o=mesh(parent,new T.TorusGeometry(r,
  tube,4,24),material,position);if(flat)o.rotation.x=-Math.PI/2;return o}
function cylinder(parent,r,h,material,position,name=''){return mesh(parent,
  new T.CylinderGeometry(r,r,h,20),material,position,name)}
function emptyGeometry(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([],3));
g.setAttribute('normal',new T.Float32BufferAttribute([],3));
g.setAttribute('uv',new T.Float32BufferAttribute([],2));return g}
// Small raised rectangular strands follow the exact supplied polyline. No
// curve smoothing, pointer prediction or coverage decisions live in the art.
function strandGeometry(points,scale,width,bottom,height){
 const positions=[],uvs=[];
 function triangle(a,b,c){for(const p of [a,b,c]){positions.push(...p);uvs.push(p[0],p[2])}}
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=(b[0]-a[0])*scale,dz=(b[1]-a[1])*scale,len=Math.hypot(dx,dz);if(len<1e-8)continue;
  const nx=-dz/len*width/2,nz=dx/len*width/2,ax=a[0]*scale,az=a[1]*scale,bx=b[0]*scale,bz=b[1]*scale;
  const v=[[ax+nx,bottom,az+nz],[ax-nx,bottom,az-nz],[bx-nx,bottom,bz-nz],[bx+nx,bottom,
    bz+nz],[ax+nx,bottom+height,az+nz],[ax-nx,bottom+height,
    az-nz],[bx-nx,bottom+height,bz-nz],[bx+nx,bottom+height,bz+nz]];
  for(const [a,b,c,d] of [[4,7,6,5],[0,1,2,3],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,
    0]]){triangle(v[a],v[b],v[c]);triangle(v[a],v[c],v[d])}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.computeVertexNormals();
 if(positions.length){g.computeBoundingBox();g.computeBoundingSphere()}return g;
}
function allPoints(sections){const result=[];
for(const section of sections)for(const p of section){const last=result.at(-1);
if(!last||last[0]!==p[0]||last[1]!==p[1])result.push(p)}return result}

// The repair spool: a single closed lathe surface with vertex-coloured flanges and thread, and its pick target.
function buildSpool(root,table){
 const spool=group(root,'stitch-repair-spool');
 spool.position.set(table.spoolOffset[0],table.spoolOffset[1],table.spoolOffset[2]);
 // A single closed surface avoids coplanar caps and touching decorative rings.
 // End flanges keep the full pick envelope; the red thread sits visibly inset.
 const radius=table.spoolDiameter/2,profile=[[0,-.13],[radius,-.13],[radius,-.114],[.153,-.106],[.142,
   -.098],[.142,.098],[.153,.106],[radius,.114],[radius,.13],[0,.13]];
 const reelGeometry=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24).toNonIndexed(),reelColors=[];
 const reelPalette=[new T.Color(P.cream),new T.Color(P.wood),new T.Color(0xa74345)],
   reelPosition=reelGeometry.attributes.position;
 for(let i=0;i<reelPosition.count;i+=3){
  const y=(reelPosition.getY(i)+reelPosition.getY(i+1)+reelPosition.getY(i+2))/3,color=Math.abs(y)<.099?
    reelPalette[2]:Math.abs(y)<.113?reelPalette[1]:reelPalette[0];
  for(let j=0;j<3;j++)reelColors.push(color.r,color.g,color.b);
 }
 reelGeometry.setAttribute('color',new T.Float32BufferAttribute(reelColors,3));
 const reelMaterial=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.76});
 const spoolBody=mesh(spool,reelGeometry,reelMaterial,[0,.13,0],'stitch-repair-grip');spoolBody.userData.stitch='spool';
 return spoolBody;
}

// Beside the bear's hoop it stands near enough to be in the picture.
function dressForMending(mend,spool,thread){
 spool.parent.position.fromArray(mend?MEND_VIEW.spool:STITCH_TABLE.spoolOffset);
 thread.color.set(mend?0xb44946:0xa74345);
}

// The finished tableau shown beside the board once a design is complete.
function buildFinish(root,table,{linen,brass,threadMaterial,trail}){
 const finish=group(root,'stitch-finished-tableau'),finishLinen=linen.clone();
 finish.position.set(table.finishOffset[0],table.finishOffset[1],table.finishOffset[2]);finish.visible=false;
 const finishCloth=mesh(finish,new T.PlaneGeometry(...table.finishSize),finishLinen,[0,.003,0],
   'stitch-finished-cloth');finishCloth.rotation.x=-Math.PI/2;finishCloth.userData.stitch='cloth';
 const trim=group(finish,'stitch-finished-cloth-border');const [fw,fd]=table.finishSize;
 for(const x of [-fw/2+.009,fw/2-.009])box(trim,[.008,.003,fd-.014],brass,[x,.006,0]);
 for(const z of [-fd/2+.009,fd/2-.009])box(trim,[fw-.014,.003,.008],brass,[0,.006,z]);batch(trim);
 const finishedThread=mesh(finish,trail.geometry,threadMaterial,[0,.004,0],
   'stitch-finished-embroidery');finishedThread.scale.set(.43,1,.60);
 return {finish,finishCloth,finishLinen,finishedThread};
}

// The held needle: metal shaft and tip, a brass grip that is the pick target, and a tip anchor.
function buildNeedle(root,table,{brass}){
 const needle=group(root,'stitch-held-needle'),metal=group(needle,'stitch-needle-metal');
 const tip=mesh(metal,new T.ConeGeometry(.007,.027,8),silver,[0,.0135,0],'stitch-needle-tip');tip.rotation.z=Math.PI;
 cylinder(metal,.006,table.gripHeight-.027,silver,[0,(table.gripHeight+.027)/2,0],'stitch-needle-shaft');batch(metal);
 // The handle is a sewing tool: turned walnut, a brass collar. The finger's target round it stays wide and unseen.
 const grip=mesh(needle,new T.SphereGeometry(table.gripDiameter/2,20,12),new T.MeshBasicMaterial({visible:false}),
  [0,table.gripHeight,0],'stitch-needle-grip');grip.userData.stitch='needle';grip.castShadow=false;
 const turned=[[0,-.15],[.030,-.15],[.034,-.11],[.026,-.09],[.044,-.02],[.052,.05],[.044,.11],[.024,.14],[0,.145]];
 const handle=mesh(needle,new T.LatheGeometry(turned.map(([r,y])=>new T.Vector2(r,y)),20),mat(0x7d4a35),
  [0,table.gripHeight,0],'stitch-needle-handle');handle.castShadow=true;
 mesh(needle,new T.TorusGeometry(.033,.009,8,20),brass,[0,table.gripHeight-.125,0],'stitch-needle-collar')
  .rotation.x=Math.PI/2;
 const tipAnchor=new T.Object3D();tipAnchor.name='stitch-tip-anchor';needle.add(tipAnchor);
 return {needle,grip,tipAnchor,cueObj:buildGrabCue(T,needle,table.gripHeight,table.gripDiameter/2+.006)};
}

// Tactile stitch/pin snap (1.08 -> 1.0 back-out) on stitch/repair; rest state 1.0 under reduced motion.
export function stitchSnapScale(age,reducedMotion=false){
 if(reducedMotion||!Number.isFinite(age)||age<0||age>=.24)return 1;
 const t=age/.24;return 1.08-.08*(1-(1-t)**3);
}
// Feedback remembers renderer events only; contours and repairs remain simulation-owned.
function updateSewingFeedback(stitch,state,guideBead,spoolBody,feedback,threadMaterial,finishLinen){
 if(!stitch){feedback.section=null;feedback.repairs=null;feedback.at=-Infinity;feedback.snapAt=-Infinity;
   guideBead.scale.setScalar(1);spoolBody.scale.setScalar(1);
   spoolBody.material.emissiveIntensity=0;if(threadMaterial)threadMaterial.emissiveIntensity=0;
   if(finishLinen)finishLinen.emissiveIntensity=0;return;}
  if(feedback.section!==null&&stitch.completedSections<feedback.section){
    feedback.at=-Infinity;feedback.snapAt=-Infinity;}
  if(feedback.section!==null&&stitch.completedSections>feedback.section){
    feedback.at=state.elapsed;feedback.snapAt=state.elapsed;}
  if(feedback.repairs!==null&&stitch.repairs>feedback.repairs)feedback.snapAt=state.elapsed;
  feedback.section=stitch.completedSections;feedback.repairs=stitch.repairs;
  const arrived=state.settings.reducedMotion?0:
    Math.max(0,1-(state.elapsed-feedback.at)/.6);
  const snap=stitchSnapScale(state.elapsed-(feedback.snapAt??-Infinity),state.settings.reducedMotion);
  guideBead.scale.setScalar((1+arrived*.6)*snap);guideBead.material.emissive.set(0xe0bc7c);
  spoolBody.scale.setScalar(snap);
  guideBead.material.emissiveIntensity=.08+arrived*.35;
  spoolBody.material.emissive.set(0xf0c28a);spoolBody.material.emissiveIntensity=stitch.loose?.18:0;
  if(threadMaterial){threadMaterial.emissive.set(0x6b2025);
   threadMaterial.emissiveIntensity=stitch.completedSections>=stitch.sections.length?.16:
     stitch.completedSections>0?.06:0;}
  if(finishLinen){const done=stitch.completedSections>=stitch.sections.length&&stitch.phase==='sew';
   finishLinen.emissive.set(0xd4a45a);
   finishLinen.emissiveIntensity=done?(state.settings.reducedMotion?.18:.12+.10*Math.sin(state.elapsed*3.5)):0;}
}

// The brass bead the words speak of: on a phone it was a speck of three points, brass on tan, and a tailor could not
// find it (blind play, 2026-12-28). It is a real bead now, on a dark seat.
export const BEAD=.026;
function buildGuideBead(root,brass,dark){
 const bead=mesh(root,new T.SphereGeometry(BEAD,16,10),brass.clone(),[0,.021,0],'stitch-next-guide-point');
 const seat=mesh(bead,new T.CylinderGeometry(BEAD*1.55,BEAD*1.55,.004,24),dark,[0,-.012,0],'stitch-bead-seat');
 seat.castShadow=false;return bead;
}
// The bead marks the next point the needle should reach, until the pattern is complete.
function placeGuideBead(bead,point,complete,scale){
 bead.visible=Boolean(point)&&!complete;
 if(point)bead.position.set(point.x*scale,.021,point.y*scale);
}

// The fixed board, front supports, hoop and clamp: drawn once and batched.
function buildWorkboard(root,table,{cream,wood,brass}){
 const staticArt=group(root,'stitch-static-workboard');
 box(staticArt,table.boardSize,cream,[0,-.041,0],'stitch-working-board');
 // These feet support the forward extension without hiding the old machine.
 const supportTop=-.071,supportBottom=.11-table.y,supportHeight=supportTop-supportBottom;
 for(const x of [-.55,.55])box(staticArt,[.04,supportHeight,.04],wood,[x,(supportTop+supportBottom)/2,
   .47],x<0?'stitch-front-support-left':'stitch-front-support-right');
 torus(staticArt,table.hoopRadius-.014,.014,wood,[0,-.004,0],true);
 box(staticArt,[.075,.025,.10],brass,[0,.006,-table.hoopRadius-.012],'stitch-hoop-clamp');
 cylinder(staticArt,.025,.037,brass,[0,.024,-table.hoopRadius-.012]);
 batch(staticArt);
}
// What the cloth actually shows, for visual checks: never read back into the game.
function sewingSnapshot({stitch,table,finish,tip,grip,spool,finishCenter}){
 return {active:true,phase:stitch.phase,patternId:stitch.patternId,
  needle:{x:stitch.needle.x,y:stitch.needle.y,pressed:stitch.pressed,tip,grip},loose:stitch.loose,
  section:stitch.section,completedSections:stitch.completedSections,
  trail:stitch.acceptedTrail.map(p=>[...p]),
  nextGuidePoint:stitch.nextGuidePoint?{...stitch.nextGuidePoint}:null,finishedClothVisible:finish.visible,
  board:{center:[0,-.041,0],size:[...table.boardSize]},spool:{center:spool,diameter:table.spoolDiameter},
  finish:{center:finishCenter,size:[...table.finishSize],visible:finish.visible}};
}

// The thread from the last stitch to the needle: it pales and thins as the needle drifts off the seam, so slack is
// seen coming (blind runs 2-6, 2026-12-08: slack came with no warning). Gate: tests/stitch-strain.test.mjs.
function buildPulledThread(root){
 const material=new T.MeshStandardMaterial({color:0xa74345,roughness:.6});
 const o=mesh(root,new T.CylinderGeometry(1,1,1,6),material,[0,.012,0],'stitch-pulled-thread');o.visible=false;
 const calm=new T.Color(0xa74345),taut=new T.Color(0xff5a2e),up=new T.Vector3(0,1,0);
 return {update(stitch,tip,scale){
  const f=stitch.pressed&&!stitch.loose&&stitch.front?{x:stitch.front.x*scale,z:stitch.front.y*scale}:null;
  const pull=f?new T.Vector3(tip.x-f.x,0,tip.z-f.z):null,span=pull?pull.length():0;
  o.visible=span>.004;if(!o.visible)return;
  const k=stitch.strain*stitch.strain,r=.005*(1-.5*k);
  o.position.set(f.x+pull.x/2,.012,f.z+pull.z/2);o.quaternion.setFromUnitVectors(up,pull.normalize());
  o.scale.set(r,span,r);material.color.copy(calm).lerp(taut,k);
 }};
}
function buildLooseLoop(root,thread){
 const loop=mesh(root,new T.TorusGeometry(.047,.006,4,24),thread,[0,.022,0],'stitch-loose-loop');
 loop.rotation.x=-Math.PI/2;return loop;
}
// The mended bear sits on the cloth, leaning back to the eye above it.
export const BEAR_ON_BOARD=Object.freeze({scale:1.75,z:.10,lean:-.42});
function bearOnBoard(root,cloths){
 const bear=buildMendedBear(root,'stitch-mended-bear');bear.scale.setScalar(BEAR_ON_BOARD.scale);
 bear.position.set(0,.01,BEAR_ON_BOARD.z);bear.rotation.x=BEAR_ON_BOARD.lean;
 return stitch=>{bear.visible=stitch.mode==='mend'&&stitch.phase==='finished';
  if(bear.visible)for(const o of cloths)o.visible=false;return bear.visible};
}
const IDLE_SNAPSHOT={active:false,phase:null,patternId:null,needle:null,loose:false,section:0,completedSections:0,
 trail:[],nextGuidePoint:null,finishedClothVisible:false};
// Seam guide: the house's plum, like tailor's chalk, 5.6:1 on the patch (was 1.63:1; three blind runs on 2026-12-08
// could not see the seam). Gate: tests/seam-legible.test.mjs.
export function createSewingPlay(parent){
 const table=STITCH_TABLE,room=ROOMS.find(r=>r.id===table.room),root=new T.Group();
 root.name='physical-sewing-table';root.visible=false;
 root.position.set(room.x+table.x,room.y+table.y,table.z);parent.add(root);
 const cream=new T.MeshStandardMaterial({color:P.cream,roughness:.86}),wood=mat(P.wood),brass=mat(P.gold);
 const linen=new T.MeshStandardMaterial({color:0xffffff,map:texture('fabric',['#f1e1c7',
   '#dccbab']),roughness:1,side:T.DoubleSide});
 const threadMaterial=new T.MeshStandardMaterial({color:0xa74345,roughness:.60,side:T.DoubleSide});
 const guideMaterial=new T.MeshStandardMaterial({color:0x422535,roughness:1,side:T.DoubleSide});
 buildWorkboard(root,table,{cream,wood,brass});
 const cloth=mesh(root,new T.CircleGeometry(table.hoopRadius-.025,48),linen,[0,0,0],
   'stitch-working-cloth');cloth.rotation.x=-Math.PI/2;
 const mendPatch=mesh(root,new T.CircleGeometry(.20,24),
   new T.MeshStandardMaterial({color:0xc5a080,roughness:1,side:T.DoubleSide}),[0,.002,0],
   'stitch-bear-mending-patch');mendPatch.rotation.x=-Math.PI/2;mendPatch.scale.set(1.45,.70,1);
 const guide=mesh(root,emptyGeometry(),guideMaterial,[0,0,0],'stitch-contour-guide');
 const trail=mesh(root,emptyGeometry(),threadMaterial,[0,0,0],'stitch-accepted-thread');
 const guideBead=buildGuideBead(root,brass,guideMaterial);
 const feedback={section:null,at:-Infinity};
 const {needle,grip,tipAnchor,cueObj}=buildNeedle(root,table,{brass});
 const spoolBody=buildSpool(root,table),pulled=buildPulledThread(root);
 const looseLoop=buildLooseLoop(root,threadMaterial);
 const {finish,finishCloth,finishLinen,finishedThread}=buildFinish(root,table,{linen,brass,threadMaterial,trail});
 const showBear=bearOnBoard(root,[mendPatch,trail]),targets=[grip,spoolBody,finishCloth];
 let patternKey=null,trailKey=null,actual={...IDLE_SNAPSHOT,trail:[]};
 function localPoint(o){root.updateWorldMatrix(true,true);
 return root.worldToLocal(o.getWorldPosition(new T.Vector3())).toArray()}
 return {root,targets,update(state){
  const stitch=stitchStatus(state);root.visible=Boolean(stitch);
  updateSewingFeedback(stitch,state,guideBead,spoolBody,feedback,threadMaterial,finishLinen);
  if(!stitch){actual={...actual,active:false,phase:null,patternId:null,needle:null,loose:false,trail:[],
    nextGuidePoint:null,finishedClothVisible:false};return}
  const key=JSON.stringify([stitch.patternId,stitch.sections]);
  if(key!==patternKey){const old=guide.geometry;
  guide.geometry=strandGeometry(allPoints(stitch.sections),table.clothScale,.013,.003,
    .002);old.dispose();patternKey=key}
  const nextTrailKey=JSON.stringify(stitch.acceptedTrail);
  if(nextTrailKey!==trailKey){const old=trail.geometry,
    newGeometry=strandGeometry(stitch.acceptedTrail,table.clothScale,.011,.008,.007);
  trail.geometry=newGeometry;finishedThread.geometry=newGeometry;old.dispose();trailKey=nextTrailKey}
  trail.visible=trail.geometry.attributes.position.count>0;finishedThread.visible=trail.visible;
  const lifted=stitch.pressed?0:.10;showGrabCue(cueObj,stitch);
  needle.position.set(stitch.needle.x*table.clothScale,lifted,stitch.needle.y*table.clothScale);
  mendPatch.visible=stitch.mode==='mend';dressForMending(mendPatch.visible,spoolBody,threadMaterial);
  const complete=stitch.completedSections>=stitch.sections.length;
  guide.visible=needle.visible=!showBear(stitch);
  finish.visible=stitch.mode!=='mend'&&(complete||stitch.phase==='finished');looseLoop.visible=stitch.loose;
  looseLoop.position.set(needle.position.x+.030,.022,needle.position.z+.020);
  placeGuideBead(guideBead,stitch.nextGuidePoint,complete,table.clothScale);
  pulled.update(stitch,needle.position,table.clothScale);
  actual=sewingSnapshot({stitch,table,finish,tip:localPoint(tipAnchor),grip:localPoint(grip),
   spool:localPoint(spoolBody),finishCenter:localPoint(finishCloth)});
 },points(){if(!root.visible)return [];root.updateWorldMatrix(true,true);
 const result=targets.filter(t=>{for(let o=t;o;o=o.parent)if(!o.visible)return false;
 return true}).map(t=>({key:t.userData.stitch,local:localPoint(t),
   world:t.getWorldPosition(new T.Vector3()).toArray()}));
 result.push({key:'tip',local:localPoint(tipAnchor),
   world:tipAnchor.getWorldPosition(new T.Vector3()).toArray()});
   return result},status(){return structuredClone(actual)}};
}
