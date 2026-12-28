import * as T from 'three';
import {ROOMS,TEA_TABLE} from '../content.js';
import {teaStatus} from '../simulation.js';
import {TEA_TOLERANCE} from '../sim-tea.js';
import {mat,glaze,palette as P,batch} from './primitives.js';
import {softTexture} from './textiles.js';

// Tea, line and wall are three clear tones (tests/the-tea-can-be-read-2026-12-24.test.mjs measures them).
const amber=new T.MeshPhysicalMaterial({color:0x5c2410,roughness:.24,clearcoat:.28,metalness:0});
const spillMaterial=new T.MeshPhysicalMaterial({color:0xb5682e,roughness:.28,clearcoat:.35,metalness:0});
const innerBottom=.024,liquidSpan=.19;
const fillY=fill=>innerBottom+Math.max(0,Math.min(1,fill))*liquidSpan;
// Past its line a cup soon stands at the rim: a good cup and a full one looked the same (blind play, 2026-12-28).
const RIM=TEA_TABLE.cupHeight-.012,OVER_SPAN=.08;
const over=c=>Math.max(0,Math.min(1,(c.fill-c.target-TEA_TOLERANCE)/OVER_SPAN));
const teaTop=c=>fillY(c.fill)+(RIM-fillY(c.fill))*over(c);
function mesh(parent,geometry,material,position=[0,0,0]){const o=new T.Mesh(geometry,material);
o.position.fromArray(position);o.castShadow=!(material.transparent||material.isMeshBasicMaterial);
o.receiveShadow=true;parent.add(o);return o}
function torus(parent,r,tube,material,position,flat=false){const o=mesh(parent,new T.TorusGeometry(r,
  tube,4,20),material,position);if(flat)o.rotation.x=-Math.PI/2;return o}
function cylinder(parent,r,h,material,position){return mesh(parent,new T.CylinderGeometry(r,r,h,16),material,position)}
function group(parent,name){const o=new T.Group();o.name=name;o.userData.noBatch=true;parent.add(o);return o}

// The aiming pot: enamel body, brass spout and the painted leaf, with an anchor at the spout tip.
function buildPot(root,{brass,cream,mint}){
 const pot=group(root,'tea-aiming-pot');
 mesh(pot,new T.LatheGeometry([new T.Vector2(.08,-.13),new T.Vector2(.145,-.11),new T.Vector2(.16,-.02),
   new T.Vector2(.145,.105),new T.Vector2(.105,.14)],20),mint);
 cylinder(pot,.11,.018,mint,[0,.145,0]);torus(pot,.108,.006,brass,[0,.155,0],true);
 cylinder(pot,.025,.030,brass,[0,.17,0]);
 const handle=torus(pot,.074,.010,brass,[-.17,.005,-.015]);handle.rotation.y=.55;
 const tipOffset=new T.Vector3(.22,.035,0),
   spoutCurve=new T.CatmullRomCurve3([new T.Vector3(.13,.02,0),new T.Vector3(.18,.025,0),tipOffset]);
 mesh(pot,new T.TubeGeometry(spoutCurve,6,.025,6,false),brass);
 const leaf=new T.Shape();leaf.moveTo(0,.042);leaf.lineTo(.024,.016);leaf.lineTo(.016,-.022);
 leaf.lineTo(0,-.036);leaf.lineTo(-.018,.016);leaf.closePath();
 // The enamel reaches z=.16 here. Put the entire five-point painted leaf
 // outside that hull so its center and tips remain visible in the work view.
 const motif=mesh(pot,new T.ShapeGeometry(leaf),cream,[0,.015,.168]);motif.rotation.z=-.35;
 batch(pot);
 const spout=new T.Object3D();spout.name='tea-spout-anchor';spout.position.copy(tipOffset);pot.add(spout);
 return {pot,tipOffset,spout};
}

// The pot stands on the table behind the cups and rises to pour: down and back while no hand holds it.
export const POT_REST=Object.freeze({x:0,y:.13,back:-.17,seconds:.22});
function createPotRest(pot,shadow){
 let up=0,last=null;
 return (state,tea)=>{const dt=last===null?1:Math.max(0,state.elapsed-last);last=state.elapsed;
  const want=tea.phase==='pour'&&(tea.pressed||tea.tilt>0)?1:0,step=state.settings.reducedMotion?1:dt/POT_REST.seconds;
  up=want>up?Math.min(want,up+step*2):Math.max(want,up-step);const k=up*up*(3-2*up);
  pot.position.x=POT_REST.x+(pot.position.x-POT_REST.x)*k;
  pot.position.y=POT_REST.y+(pot.position.y-POT_REST.y)*k;
  pot.position.z=POT_REST.back+(pot.position.z-POT_REST.back)*k;
  shadow.position.x=pot.position.x;shadow.position.z=pot.position.z+.02;shadow.material.opacity=.34*(1-.7*k)};
}
// What touches the table darkens it.
function contactShadow(parent,w,d){
 const o=mesh(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:softTexture(),color:0x3a2018,
   transparent:true,opacity:.34,depthWrite:false}),[0,.006,0]);
 o.rotation.x=-Math.PI/2;o.receiveShadow=false;o.name='tea-contact';return o;
}

// The spilled-tea patch and its highlight, shown when a pour overflows.
function buildSpill(presentation){
 const puddle=new T.Shape();puddle.moveTo(-.22,-.035);puddle.bezierCurveTo(-.27,0,-.19,.08,-.13,.09);
 puddle.bezierCurveTo(-.08,.145,.005,.115,.03,.10);puddle.bezierCurveTo(.085,.135,.205,.11,.22,.05);
 puddle.bezierCurveTo(.255,-.015,.155,-.08,.09,-.095);
 puddle.bezierCurveTo(.015,-.145,-.115,-.08,-.14,-.095);
 puddle.bezierCurveTo(-.22,-.115,-.26,-.065,-.22,-.035);puddle.closePath();
 const drop=new T.Shape();drop.absarc(.22,-.105,.024,0,Math.PI*2,false);
 const spill=mesh(presentation,new T.ShapeGeometry([puddle,drop],8),spillMaterial,[.10,.035,.23]);
 spill.rotation.x=-Math.PI/2;spill.name='tea-spill-patch';spill.receiveShadow=false;
 const glintShape=new T.Shape();glintShape.moveTo(-.17,.035);
 glintShape.quadraticCurveTo(-.15,.078,-.095,.081);glintShape.lineTo(-.097,.071);
 glintShape.quadraticCurveTo(-.15,.067,-.159,.030);glintShape.closePath();
 const spillGlint=mesh(spill,new T.ShapeGeometry(glintShape,6),new T.MeshBasicMaterial({color:0xf4d5a0}),
   [0,0,.001]);spillGlint.name='tea-spill-highlight';spillGlint.receiveShadow=false;
 return spill;
}

function buildTray(presentation,brass){
 const tray=group(presentation,'tea-serving-tray');
 const trayShape=new T.Shape();trayShape.absellipse(0,0,.525,.25,0,Math.PI*2,false,0);
 const plate=mesh(tray,new T.ExtrudeGeometry(trayShape,{depth:.012,bevelEnabled:false,curveSegments:20}),
   brass,[0,.014,.18]);plate.rotation.x=-Math.PI/2;
 const lip=torus(tray,.51,.009,brass,[0,.029,.18],true);lip.scale.y=.49;
 // A projecting brass handle is a distinct serving affordance in front of cups.
 // An oval inlay in an oval tray (2026-12-24: a square inlay and a brass plate stuck out of its front edge).
 const insert=mesh(tray,new T.CircleGeometry(1,40),mat(P.mint),[0,.028,.18]);
 insert.rotation.x=-Math.PI/2;insert.scale.set(.455,.205,1);
 batch(tray);
}
const LINE=0xb8740f,LINE_READY=0xffd873;
// The line to fill to is the only gold on a cup: rim and handle were brass too, and five strangers could not tell which
// ring was meant (blind play, 2026-12-28).
function buildCup(presentation,i,{mint,cream}){
 const cup=group(presentation,`tea-cup-${i}`);
 const r=TEA_TABLE.cupOuterRadius,inner=TEA_TABLE.cupRadius,h=TEA_TABLE.cupHeight;
 const profile=[[.09,0],[.105,.015],[r,h-.02],[r,h],[inner,h],[inner-.008,.03],[.08,
   .018],[0,.018]].map(([x,y])=>new T.Vector2(x,y));
 const vessel=mesh(cup,new T.LatheGeometry(profile,20),cream);vessel.name='tea-open-cup';
 const handle=torus(cup,.058,.010,cream,[i===0?-.16:.16,.13,0]);handle.scale.y=1.18;
 torus(cup,r-.004,.006,mint,[0,h-.006,0],true);
 // The inner wall is paler than the cup, so the dark tea shows its height; the gold line is bright and thick on it.
 const lining=mesh(cup,new T.CylinderGeometry(inner-.004,.088,h-.034,24,1,true),
   new T.MeshStandardMaterial({color:0xf6ead2,roughness:.5,side:T.BackSide}),[0,(h+.018)/2,0]);
 lining.name='tea-inner-wall';
 const band=torus(cup,inner-.010,.0125,new T.MeshStandardMaterial({color:LINE,roughness:.35,metalness:.1}),
   [0,fillY(.7),0],true);
 band.name='tea-target-band';band.material.emissiveIntensity=0;
 const liquid=cylinder(cup,inner-.009,.008,amber.clone(),[0,fillY(0)-.004,0]);liquid.name='tea-liquid-surface';
 // What a full cup lets go of: one run of tea down the side that faces the player, and the drop at its foot.
 const run=group(cup,'tea-over-the-rim'),wet=new T.MeshPhysicalMaterial({color:0x8a4014,roughness:.18,clearcoat:.6});
 const down=(x,points,tube)=>{
  const p=points.map(([y,z])=>new T.Vector3(x+(.24-y)*.02,y,z));
  mesh(run,new T.TubeGeometry(new T.CatmullRomCurve3(p),14,tube,6,false),wet);
  const end=p.at(-1);
  const bead=mesh(run,new T.SphereGeometry(tube*1.75,10,8),wet,end.toArray());bead.scale.set(1,1.5,.7)};
 down(.045,[[h-.010,inner-.010],[h+.002,r-.012],[h-.012,r-.001],[.15,.129],[.055,.112]],.0058);
 down(.012,[[h-.010,inner-.006],[h+.002,r-.008],[h-.012,r+.002],[.165,.134]],.0045);
 run.visible=false;
 return {root:cup,vessel,band,liquid,handle,run};
}
// Presentation-only cup response; the simulation supplies readiness and landing.
function updateTeaCupFeedback(v,c,tea,state,served){
  if(c.ready&&!v.wasReady)v.readyAt=state.elapsed;v.wasReady=c.ready;
  const pulse=state.settings.reducedMotion?0:Math.max(0,1-(state.elapsed-v.readyAt)/.65);
  v.band.material.emissive.set(0xe0bc7c);v.band.material.emissiveIntensity=c.ready?.16+pulse*.4:0;
  v.liquid.material.emissive.set(0x6b3210);v.liquid.material.emissiveIntensity=c.ready?.14+pulse*.16:0;
  const contact=!served&&tea.aimedCup===c.id&&tea.flow>0&&c.fill>0;
  const ripple=contact&&!state.settings.reducedMotion?Math.sin(state.elapsed*18)*.014*Math.min(1,tea.flow/.55):0;
  v.liquid.scale.set(1+ripple,1,1+ripple);
}

// The tea leaves the spout outward, bends down and thins as it falls: never a straight rod (outside judge, 2026-12-24).
function streamGeometry(){
 const g=new T.CylinderGeometry(.0125,.006,1,8,12),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const down=.5-p.getY(i);p.setX(i,p.getX(i)+.024*Math.sin(Math.PI*Math.sqrt(down)))}
 g.computeVertexNormals();return g;
}
// Both endpoints are table-local; flow changes visible weight without changing simulation.
function updateTeaStream(stream,start,end,flow,served){
 stream.visible=!served&&flow>0;
 stream.position.copy(start).add(end).multiplyScalar(.5);
 stream.scale.y=start.distanceTo(end);
 const weight=.45+.55*Math.min(1,Math.max(0,flow/.55));
 stream.scale.x=stream.scale.z=weight;
}

function retireTeaTable(stream,cupViews,actual){
 stream.visible=false;
 cupViews.forEach(v=>{v.wasReady=false;v.readyAt=-Infinity;v.band.material.emissiveIntensity=0;});
 return {...actual,active:false,served:false,cups:[],spillVisible:false,
   stream:{...actual.stream,visible:false}};
}

// What the table actually shows, for visual checks: never read back into the game.
function tableSnapshot({tea,served,presentation,pot,stream,start,end,cupViews,spill}){
 const offset=presentation.position;
 return {active:true,served,presentation:{offset:offset.toArray()},
  pot:{position:pot.position.toArray(),rotation:pot.rotation.z,spout:start.toArray()},
  stream:{visible:stream.visible,start:start.toArray(),end:end.toArray()},
  cups:tea.cups.map((c,i)=>({id:c.id,x:cupViews[i].root.position.x+offset.x,z:cupViews[i].root.position.z+offset.z,
   surfaceY:cupViews[i].liquid.position.y+.004,bandY:cupViews[i].band.position.y,visible:cupViews[i].root.visible})),
  spillVisible:spill.visible};
}

export function createTeaTable(parent){
 const root=new T.Group();root.name='physical-tea-table';root.visible=false;
 const room=ROOMS.find(r=>r.id===TEA_TABLE.room);
 root.position.set(room.x+TEA_TABLE.x,room.y+TEA_TABLE.y,TEA_TABLE.z);parent.add(root);
 const brass=mat(P.gold),cream=glaze(P.cream),mint=glaze(P.mint);
 // One presentation root moves the complete served set and its real targets.
 const presentation=group(root,'tea-presented-service');
 buildTray(presentation,brass);
 const cupViews=[0,1,2].map(i=>buildCup(presentation,i,{mint,cream}));
 const {pot,tipOffset,spout}=buildPot(root,{brass,cream,mint}),potShadow=contactShadow(root,.36,.24);
 const stream=mesh(root,streamGeometry(),new T.MeshPhysicalMaterial({color:0x8a4014,roughness:.18,clearcoat:.6}));
 stream.name='tea-pouring-stream';stream.visible=false;stream.receiveShadow=false;
 const spill=buildSpill(presentation);
 const servedGlow=mesh(presentation,new T.PlaneGeometry(1.04,.55),
   new T.MeshBasicMaterial({map:softTexture(),color:0xf7cd8c,transparent:true,
   opacity:.22,depthWrite:false,blending:T.AdditiveBlending}),[0,.006,.24]);
   servedGlow.rotation.x=-Math.PI/2;servedGlow.receiveShadow=false;
 const hitMaterial=new T.MeshBasicMaterial({visible:false}),targets=[];
 function hit(parent,key,size,position){const target=mesh(parent,
   new T.BoxGeometry(...size),hitMaterial,position);target.name=`tea-hit-${key}`;
 target.userData.tea=key;targets.push(target);return target}
 const potHit=hit(pot,'pot',[.36,.39,.32],[0,.035,0]);
 const cupHits=cupViews.map((v,i)=>hit(v.root,`cup:${i}`,[.30,.29,.30],[0,.13,0]));
 // The elevated anchor stays on the visible brass in projection and retains
 // a complete 44px patch even in the shortest landscape safe rectangle.
 const trayHit=hit(presentation,'tray',[.92,.14,.28],[0,.108,.42]);
 let actual={active:false,served:false,pot:null,stream:{visible:false,start:[0,0,0],
   end:[0,0,0]},cups:[],spillVisible:false};
 function localPoint(o){root.updateWorldMatrix(true,true);return root.worldToLocal(o.getWorldPosition(new T.Vector3()))}
 const potRest=createPotRest(pot,potShadow);
 return {root,targets,update(state){
  const tea=teaStatus(state);root.visible=Boolean(tea);if(!tea){actual=retireTeaTable(stream,cupViews,actual);return;}
  const served=tea.phase==='served',tilt=served?0:tea.tilt*.75;pot.rotation.z=-tilt;
  // Offered forward, never past the table's edge (2026-12-24: a third of the tray hung in the air).
  presentation.position.set(served?.03:0,served?.024:0,served?.05:0);
  const aimPoint=new T.Vector3(tea.aim*TEA_TABLE.aimSpan,.48,TEA_TABLE.cupZ),
    rotated=tipOffset.clone().applyQuaternion(pot.quaternion);pot.position.copy(aimPoint).sub(rotated);
  potRest(state,tea);
  cupViews.forEach((v,i)=>{const c=tea.cups[i];v.root.visible=Boolean(c);cupHits[i].visible=Boolean(c);if(!c)return;
  v.root.position.set(c.x,0,TEA_TABLE.cupZ);
  v.band.position.y=c.ready?Math.max(fillY(c.target),teaTop(c)):fillY(c.target);
  v.liquid.position.y=teaTop(c)-.004;v.liquid.visible=c.fill>0;v.run.visible=over(c)>0;
  v.band.material.color.set(c.ready?LINE_READY:LINE);
  updateTeaCupFeedback(v,c,tea,state,served);});
  const start=localPoint(spout),cup=tea.cups.find(c=>c.id===tea.aimedCup),surface=cup?
    teaTop(cup):.035,end=new T.Vector3(start.x,surface,start.z);
  updateTeaStream(stream,start,end,tea.flow,served);
  spill.visible=tea.spills>0;spill.position.x=(tea.spillAt??0)+.03;
  spill.scale.setScalar(Math.min(1.2,.35+tea.spills*.7));
  servedGlow.visible=served;
  potHit.visible=true;trayHit.visible=true;
  actual=tableSnapshot({tea,served,presentation,pot,stream,start,end,cupViews,spill});
 },status(){return structuredClone(actual)},points(){if(!root.visible)return [];root.updateWorldMatrix(true,true);
 const result=targets.filter(t=>t.visible).map(t=>({key:t.userData.tea,local:localPoint(t).toArray(),
   world:t.getWorldPosition(new T.Vector3()).toArray()}));
   result.push({key:'spout',local:localPoint(spout).toArray(),
     world:spout.getWorldPosition(new T.Vector3()).toArray()});return result}};
}
