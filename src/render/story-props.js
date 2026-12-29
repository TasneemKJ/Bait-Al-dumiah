import * as T from 'three';
import {ROOMS} from '../content.js';
import {storyStatus,storyPicks,tuneInBloom,clothAtHand} from '../simulation.js';
import {palette as P,box,cylinder,ring,line,mat,glaze,cup,batch} from './primitives.js';
import {craftMaterial,softTexture} from './textiles.js';
import {mintLeaf,buildBoard,buildTinSpools,buildSeam,
 buildClosedSeam} from './thread-props.js';
import {CUPS_Y,CUPS_Z,FRAME_AT,KEY_AT,PIN_X,buildCups,buildDancer,buildFlowerCloth,buildFlowerString,buildPaperMarks,
 buildPatternHolder,buildPinFrame,buildSofaKey,CLOTH_BESIDE,CLOTH_SCALE} from './sign-props.js';

// Authored story landmarks are a view of the save, never an inventory or clock.
// Small painted parts share vertex colour; walnut, brass, enamel and cloth retain their finish.
const painted=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
const bead=new T.SphereGeometry(1,10,7);
function ball(parent,x,y,z,rx,ry,rz,color){const mesh=new T.Mesh(bead,typeof color==='number'?mat(color):color);
mesh.position.set(x,y,z);mesh.scale.set(rx,ry,rz);parent.add(mesh);return mesh}
function finish(group){
 group.traverse(o=>{
  if(!o.isMesh)return;o.castShadow=false;o.receiveShadow=true;
  if(o.material.transparent||o.material.isMeshBasicMaterial||o.material.isMeshPhysicalMaterial||
    o.material===painted||o.material.map||o.material.metalness>.3||o.material.emissive?.getHex())return;
  const geometry=o.geometry.clone(),count=geometry.attributes.position.count,
    color=o.material.color,data=new Float32Array(count*3);
  for(let i=0;i<count;i++)data.set([color.r,color.g,color.b],i*3);
  geometry.setAttribute('color',new T.BufferAttribute(data,3));o.geometry=geometry;o.material=painted;
 });
 batch(group);return group;
}
function anchor(root,name,roomId,position){const g=new T.Group(),room=ROOMS.find(r=>r.id===roomId);g.name=name;
g.position.set(room.x+position[0],room.y+position[1],position[2]);g.userData.noBatch=true;root.add(g);return g}
function group(parent,name){const g=new T.Group();g.name=name;g.userData.noBatch=true;parent.add(g);return g}
const petalGeometry=new T.CircleGeometry(1,8);
function petals(parent,x,y,z,size=.035){for(let i=0;i<5;i++){const a=i*Math.PI*2/5,
  petal=new T.Mesh(petalGeometry,mat(P.cream));
petal.position.set(x+Math.cos(a)*size*.58,y+Math.sin(a)*size*.58,z);petal.scale.set(size*.46,size*.46,1);
parent.add(petal)}ball(parent,x,y,z+.008,.012,.012,.009,0xd8b26e)}

function buildTin(root,staticParts){
 const tin=anchor(root,'story-mint-tin','kitchen',[-.30,1.04,-1.04]),enamel=glaze(0x2b7657);
 cylinder(tin,0,.13,0,.20,.26,enamel);ring(tin,0,.262,0,.202,.015,P.gold,true);
 cylinder(tin,0,.266,0,.178,.010,P.ink);box(tin,0,.135,.198,.21,.20,.014,P.cream);
 mintLeaf(tin,0,.142,.207,.15,.18);
 staticParts(tin);
 const tinLid=group(tin,'story-mint-tin-lid');tinLid.position.set(0,.28,-.175);
 cylinder(tinLid,0,0,.175,.21,.038,enamel);ring(tinLid,0,.021,.175,.205,.011,P.gold,true);
 ball(tinLid,0,.042,.175,.026,.022,.026,P.gold);finish(tinLid);
 const tinSpools=group(tin,'story-tin-spools');buildTinSpools(tinSpools);finish(tinSpools);
 return {tinLid,tinSpools};
}

function buildCabinet(root,staticParts){
 const cabinet=anchor(root,'story-music-cabinet','parlor',[1.66,.13,.25]);
 for(const x of [-.29,.29])for(const z of [-.15,.15])box(cabinet,x,.075,z,.08,.15,.08,P.wood);
 box(cabinet,0,.14,0,.75,.10,.50,P.wood);box(cabinet,0,.90,-.20,.72,.09,.08,P.wood);
 for(const x of [-.33,.33])box(cabinet,x,.54,0,.09,.72,.46,P.wood);
 box(cabinet,0,.54,-.22,.68,.68,.07,P.wood);box(cabinet,0,.84,0,.77,.075,.50,P.wood);
 box(cabinet,0,.265,0,.63,.06,.42,P.cream);box(cabinet,0,.27,.21,.578,.022,.022,P.gold);
 staticParts(cabinet);
 const door=group(cabinet,'story-music-cabinet-door');door.position.set(-.325,.20,.25);
 box(door,.325,.30,0,.65,.60,.045,P.wood);box(door,.325,.30,.028,.48,.40,.025,P.wood);
 // The small lock its paper speaks of: a brass plate, and a dark hole for a small key.
 ball(door,.54,.31,.046,.052,.070,.010,P.gold);ball(door,.54,.325,.056,.014,.014,.005,P.ink);
 box(door,.54,.295,.057,.011,.038,.007,P.ink);finish(door);
 const mechanism=group(cabinet,'story-music-cylinder');mechanism.position.set(0,.48,0);
 const barrel=cylinder(mechanism,0,0,0,.115,.43,P.gold);barrel.rotation.z=Math.PI/2;
 for(let i=0;i<9;i++)box(mechanism,-.18+i*.045,.102,.025,.014,.022,.022,P.gold);
 for(const x of [-.24,.24])cylinder(mechanism,x,0,0,.045,.05,P.gold).rotation.z=Math.PI/2;
 finish(mechanism);
 const dancer=group(cabinet,'story-music-dancer');dancer.position.set(-.12,.88,.06);buildDancer(dancer);finish(dancer);
 return {door,mechanism,dancer};
}

function buildJasmine(root,staticParts){
 const jasmine=anchor(root,'story-jasmine-window','parlor',[-.44,1.03,-1.43]);
 box(jasmine,0,.025,0,.62,.07,.34,P.wood);cylinder(jasmine,0,.145,0,.18,.24,P.rose,.73);
 line(jasmine,[0,.26,0],[-.02,.86,-.015],.012,P.mint);
 for(let i=0;i<6;i++){const y=.31+i*.082,sign=i%2?1:-1;line(jasmine,[0,y,0],[sign*.11,y+.045,0],.009,P.mint);
 const leaf=ball(jasmine,sign*.12,y+.035,.018,.065,.023,.025,P.mint);leaf.rotation.z=sign*.5}
 staticParts(jasmine);
 const blooms=group(jasmine,'story-jasmine-blooms');
 for(const [x,y] of [[-.02,.86],[-.13,.48],[.13,.68]])petals(blooms,x,y,.04);finish(blooms);
 return {blooms};
}

function buildBasin(root,staticParts){
 const basin=anchor(root,'story-basin-details','kitchen',[-1.27,1.056,-1.06]);
 const water=new T.Mesh(new T.CircleGeometry(.185,20),
   new T.MeshStandardMaterial({color:0x568f89,roughness:.22,metalness:.12,transparent:true,
   opacity:.80,depthWrite:false}));water.name='story-basin-water';
   water.rotation.x=-Math.PI/2;water.scale.y=.68;basin.add(water);
 const ripple=new T.Mesh(new T.RingGeometry(.055,.062,24),
   new T.MeshBasicMaterial({color:0xf4dfb8,side:T.DoubleSide,transparent:true,opacity:0,
   depthWrite:false}));ripple.name='story-basin-ripple';ripple.rotation.x=-Math.PI/2;
   ripple.position.y=.003;basin.add(ripple);
 return {water,ripple};
}

// Torn, it sits on the quilt in plain view; mended, it lies back on the pillow, asleep, its rump on the
// quilt and its head in the pillow (it hung 6 and 10 cm above them until 2026-12-28). Neither is behind a bedpost.
export const BEAR_TORN=[-.62,.90,-.22],BEAR_HOME=[-.56,.915,-.46],BEAR_LIES=-1.46;
function bearBody(bear){
 const cloth=craftMaterial(0xc19778,'fabric');
 ball(bear,0,.16,0,.115,.15,.085,cloth);
 for(const x of [-.10,.10]){ball(bear,x,.045,.035,.063,.046,.063,cloth);ball(bear,x*1.10,.19,.01,.038,.075,.04,cloth)}
}
// Its head, turned at the neck: asleep the chin is on the chest, so the closed eyes are seen from the foot of the bed.
export const CHIN_DOWN=.50;
const NECK=.27;
function bearHead(bear,asleep=false){
 const head=new T.Group(),cloth=craftMaterial(0xc19778,'fabric');head.name='story-bear-head';bear.add(head);
 ball(head,0,.35,0,.14,.12,.095,cloth);for(const x of [-.10,.10])ball(head,x,.435,0,.052,.052,.034,cloth);
 ball(head,0,.31,.085,.062,.041,.025,P.cream);ball(head,0,.324,.109,.015,.011,.008,P.ink);eyes(head,asleep);
 const a=asleep?CHIN_DOWN:0;head.rotation.x=a;head.position.set(0,NECK*(1-Math.cos(a)),-NECK*Math.sin(a));
}
// Open by day and on Sami's board; closed in two small curves once it sleeps.
function eyes(bear,asleep){
 for(const x of [-.043,.043])if(!asleep)ball(bear,x,.37,.088,.011,.013,.009,P.ink);
 else for(const s of [-1,1])line(bear,[x+s*.017,.374,.091],[x,.365,.0945],.0032,P.ink);
}
// The same bear on Sami's board when its seam is closed (sewing-play.js).
export function buildMendedBear(parent,name){
 const bear=group(parent,name);bearBody(bear);bearHead(bear);buildClosedSeam(bear);finish(bear);return bear;
}
// Asleep it is tucked in to the chest: from the foot of the bed its chin meets the seam, and the red stitches were read
// as a tongue (four strangers, 2026-12-28). The seam is seen closed on Sami's board, before it is carried here.
export const TUCKED=Object.freeze({top:.185,wool:0x8fa58c,hem:0xf1e4cb});
function tuckIn(bear){
 const g=new T.Group();g.name='story-bear-blanket';bear.add(g);const {top,wool,hem}=TUCKED;
 ball(g,0,.060,.006,.215,.150,.120,craftMaterial(wool,'fabric'));
 // The hem is folded back over the wool, one soft roll across the chest and down both sides.
 const p=[-1,-.72,-.38,0,.38,.72,1].map(k=>new T.Vector3(k*.182,top-.022-.030*k*k,.004+.094*Math.sqrt(1-.80*k*k)));
 g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),24,.017,8,false),craftMaterial(hem,'fabric')));
}
function buildBear(root,staticParts){
 const bear=anchor(root,'story-mended-bear','bedroom',BEAR_HOME);bear.rotation.y=-.22;bearBody(bear);
 // Before: an open seam with the stuffing out, and four red cross stitches still holding at one end.
 const torn=group(bear,'story-bear-torn');buildSeam(torn);bearHead(torn);
 finish(torn);const earned=group(bear,'story-bear-mended');
 buildClosedSeam(earned);bearHead(earned,true);tuckIn(earned);finish(earned);finish(bear);
 return {bear,torn,earned};
}

function buildDoorstep(root,staticParts){
 const doorstep=anchor(root,'story-doorstep','parlor',[.2,.13,1.95]);
 // Thin threshold; the original placement slots remain available.
 box(doorstep,0,.024,0,.86,.048,.35,P.wood);box(doorstep,0,.052,0,.72,.010,.30,P.rose);
 for(const x of [-.34,.34])box(doorstep,x,.059,0,.018,.006,.29,P.gold);
 staticParts(doorstep);
 const tea=group(doorstep,'story-guest-tea');
 cylinder(tea,-.12,.082,0,.19,.022,P.gold);cup(tea,-.12,.098,0,P.cream);
 // A small welcome lantern has a glowing shade, with no additional light.
 cylinder(tea,.27,.085,-.035,.075,.05,P.gold);cylinder(tea,.27,.21,-.035,.012,.24,P.gold);
 const shade=cylinder(tea,.27,.34,-.035,.085,.13,P.cream,.75);
 shade.material=mat(P.cream,{emissive:0xe8a455,emissiveIntensity:.65});
 for(const x of [-.30,.30])for(const z of [.24,.34]){const foot=ball(tea,x,.006,z,.031,
   .004,.052,P.ink);foot.rotation.y=x<0?-.15:.15}
 finish(tea);
 const glow=new T.Mesh(new T.PlaneGeometry(1.15,.90),
   new T.MeshBasicMaterial({map:softTexture(),color:0xf8c385,transparent:true,opacity:.25,
   depthWrite:false,blending:T.AdditiveBlending}));glow.name='story-welcome-light';
   glow.rotation.x=-Math.PI/2;glow.position.set(.1,.005,.15);tea.add(glow);
 const guest=group(tea,'story-shy-guest');guest.position.set(.48,.06,.26);
 const cloth=new T.Mesh(new T.LatheGeometry([new T.Vector2(0,.39),new T.Vector2(.065,.38),
   new T.Vector2(.10,.31),new T.Vector2(.115,.19),new T.Vector2(.15,0)],16),mat(P.cream));guest.add(cloth);
 for(const x of [-.044,.044])ball(guest,x,.245,.105,.016,.022,.008,P.ink);finish(guest);
 return {tea,guest,glow,shade};
}

const BOARD_AT=['story-thread-board','studio',[.40,1.70,-1.39]];
// The signs of the second and third stories, and what lies open to the hand (sign-props.js).
function buildSigns(root){
 const put=(name,room,at,build)=>{const g=anchor(root,name,room,at);const parts=build(g);finish(g);return {g,parts}};
 const cloth=put('story-flower-cloth','parlor',[1.28,2.00,-1.43],buildFlowerCloth).g;
 put('story-flower-string','bedroom',[-1.84,1.34,-1.44],buildFlowerString);
 const frame=anchor(root,'story-pin-frame','studio',FRAME_AT),pins=buildPinFrame(frame);
 for(const o of pins.flatMap(p=>[p,...p.children]))o.userData.noBatch=true;
 const holder=group(frame,'pattern-holder');buildPatternHolder(holder);finish(holder);
 pins.flatMap(p=>[...p.children]).forEach(finish);finish(frame);
 const hang={wall:cloth.position.clone(),beside:frame.position.clone().add(new T.Vector3(...CLOTH_BESIDE))};
 return {frame,pins,cloth,holder,hang,key:put('story-sofa-key','parlor',KEY_AT,buildSofaKey).g,
  cups:put('story-five-cups','kitchen',[0,CUPS_Y,CUPS_Z],buildCups).g,
  marks:put('story-paper-marks','parlor',[.2,.16,2.02],buildPaperMarks).g};
}
// Lina was asked who took the thread: the lid of her tin knocks twice and stays a little open.
export const AJAR=.34;
export const tinAjar=(t,still)=>still||t>1.2?AJAR:AJAR*Math.min(1,t/.5)+Math.sin(t*Math.PI*5)*.10*(1-t/1.2);
function lidStands(open,story,now,stirred,still){
 if(open)return -2.1;
 return stirred!==null&&story.index===0&&story.step===0?-tinAjar(now-stirred,still):0;
}
// As the tune plays, each bead comes forward on its own note, from the top down.
export const STRUM=Object.freeze({gap:.42,seconds:.34,reach:.055});
export const strumAt=(t,i)=>{const k=(t-i*STRUM.gap)/STRUM.seconds;return k>0&&k<1?Math.sin(k*Math.PI)*STRUM.reach:0};
function updateSigns({frame,pins,cloth,holder,hang,key,cups,marks},state,story,looking,still,strum){
 const open=storyPicks(state)?.key;
 frame.visible=open==='prop:sewing-machine'&&looking===open;key.visible=open==='prop:parlor-sofa';
 cups.visible=open==='prop:tea-set'&&looking===open;marks.visible=story.index===2;
 // The one cloth: on its wall, or beside the cylinder while that is looked at.
 const up=frame.visible&&clothAtHand(state);holder.visible=up;cloth.position.copy(up?hang.beside:hang.wall);
 cloth.scale.setScalar(up?CLOTH_SCALE:1);
 const bloom=tuneInBloom(state);
 pins.forEach((pin,i)=>{pin.children[0].visible=!bloom;pin.children[1].visible=bloom;
  const to=PIN_X[state.story.pins[i]],by=still||!frame.visible?1:.28;
  pin.position.x+=(to-pin.position.x)*by;const out=still?0:strumAt(strum,i);
  pin.position.z=.012+out;pin.scale.setScalar(1+out*4)});
}
export function createStoryProps(parent){
 const root=new T.Group();root.name='hidden-house-stories';root.userData.noBatch=true;parent.add(root);
 const staticArt=new T.Group();staticArt.name='story-static-furnishings';root.add(staticArt);
 const staticParts=landmark=>{finish(landmark);root.updateWorldMatrix(true,true);
 for(const mesh of [...landmark.children])staticArt.attach(mesh)};
 const {tinLid,tinSpools}=buildTin(root,staticParts),{leaf,back}=buildBoard(anchor(root,...BOARD_AT),group,finish,
   staticParts),{door,mechanism,dancer}=buildCabinet(root,staticParts),{blooms}=buildJasmine(root,staticParts);
 const {water,ripple}=buildBasin(root,staticParts),{bear,torn,earned}=buildBear(root,staticParts);
 const {tea,guest,glow,shade}=buildDoorstep(root,staticParts);
 finish(staticArt);const signs=buildSigns(root),bearRoom=ROOMS.find(r=>r.id==='bedroom');
 const all=[tinLid,tinSpools,leaf,back,torn,earned,door,mechanism,dancer,blooms,bear,tea,guest];
 all.forEach(g=>g.userData.noBatch=true);let visualTime=null,strummed=-9,stirred=null;
 let snapshot={tinOpen:false,cabinetOpen:false,bearVisible:false,musicRepaired:false,
   jasmineBloomed:false,guestVisible:false};
 return {root,cupsOut:()=>signs.cups.visible,strum(){strummed=visualTime??-9},tinStirs(){stirred=visualTime??0},
  update(state,nightMix=0,looking=null){
  const story=storyStatus(state),still=state.settings.reducedMotion,strum=(visualTime??0)-strummed;
  updateSigns(signs,state,story,looking,still,strum);
  // Initialize from the save even when the first frame is paused. Reduced
  // motion changes poses, never the age of a deliberate story interaction.
  if(visualTime===null||!state.paused)visualTime=state.elapsed;
  snapshot={tinOpen:story.index>0||story.step>=1,cabinetOpen:story.index>1||story.index===1&&story.step>=2,
    bearVisible:story.completed.includes('mended-friend'),
      musicRepaired:story.completed.includes('lost-song'),jasmineBloomed:story.index>2||
        story.index===2&&story.step>=2,guestVisible:story.finished};
  // Fold nearly flat beside the case; a shallow swing would enter the owned
  // right-hand keepsake slot even though the cabinet body itself is clear.
  door.rotation.y=snapshot.cabinetOpen?-3.05:0;
  // The torn bear waits on the bed; in the hand it is gone from there; mended, it is home.
  const first=story.index===0,choosing=first&&story.step===0&&looking==='prop:mint-tin';
  bear.visible=!(first&&story.step===2);torn.visible=first;earned.visible=!first;
  leaf.visible=first;back.visible=!first;tinSpools.visible=choosing;
  if(choosing)snapshot.tinOpen=true;blooms.visible=snapshot.jasmineBloomed;
  tea.visible=snapshot.guestVisible;dancer.visible=mechanism.visible=snapshot.musicRepaired;
  const phase=Math.max(0,visualTime-(state.story?.lastActionAt??-10)),active=phase<2.2&&!still;
  const musicPlaying=snapshot.musicRepaired&&state.story?.lastAction==='prop:music-cabinet'&&phase<6&&!still;
  // The repaired cabinet is a replayable keepsake. Two cylinder turns and one
  // dancer turn ease into their resting orientation, then stop completely.
  if(!state.paused){
   const turn=musicPlaying?Math.PI*2*T.MathUtils.smoothstep(phase,0,6):0;
   mechanism.rotation.x=snapshot.musicRepaired?.22+turn*2:-.24;dancer.rotation.y=turn;
   const greeting=active&&state.story?.lastAction==='prop:doorstep'?Math.sin(phase/2.2*Math.PI)*.12:0;
   guest.rotation.z=still?0:Math.sin(visualTime*.8)*.028+greeting;
   guest.position.y=.06+(still?0:Math.sin(visualTime*.7)*.012);
  }
  ripple.visible=active&&state.story?.lastAction==='prop:wash-basin';ripple.scale.setScalar(.8+phase*.8);
  ripple.material.opacity=Math.max(0,.4*(1-phase/2.2));
  const mix=T.MathUtils.clamp(nightMix,0,1);
  water.material.opacity=.78+.04*mix;glow.material.opacity=.16+.19*mix;shade.material.emissiveIntensity=.38+.65*mix;
  // Story input leaves a physical response as well as the lasting earned pose.
  const response=active?Math.sin(phase/2.2*Math.PI)*.04:0;
  tinLid.rotation.x=lidStands(snapshot.tinOpen,story,visualTime,stirred,still)-
   (state.story?.lastAction==='prop:mint-tin'?response:0);
  blooms.rotation.z=state.story?.lastAction==='prop:jasmine-window'?response:0;
  const bearCue=state.story?.lastAction==='prop:moon-bed'?response:0;
  bear.rotation.x=first?0:BEAR_LIES;bear.rotation.z=bearCue;const lies=first?BEAR_TORN:BEAR_HOME;
  bear.position.set(bearRoom.x+lies[0],bearRoom.y+lies[1]+Math.abs(bearCue)*.18,lies[2]);
  bear.scale.set(1+Math.abs(bearCue)*.22,1-Math.abs(bearCue)*.18,1+Math.abs(bearCue)*.22);
 },status(){return {...snapshot}}};
}
