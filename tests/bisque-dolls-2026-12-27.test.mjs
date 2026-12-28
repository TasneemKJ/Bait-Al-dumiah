// Handmade bisque dolls, creepy but calm (owner, 2026-12-27): matte skin, solid dark bead eyes, painted blush, a soft
// contact shadow; breath out of step, a pendulum when carried, a look at each other by day, a slow turn after dusk.
import test from 'node:test';
import assert from 'node:assert/strict';
import {wayRound} from '../src/render/doll-steps.js';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import {createState,moveDoll} from '../src/simulation.js';
import {ROOMS} from '../src/content.js';
import './helpers/dolls.mjs';
import {createDolls} from '../src/render/dolls.js';
import {SMALL} from '../src/render/doll-measures.js';
import {closeEyes} from '../src/render/doll-expression.js';
import {CONTACT} from '../src/render/ground-contact.js';
const carry=await import('../src/render/doll-carry.js').catch(()=>({}));
const {bindScenePointers}=await import('../src/render/world-pointers.js');
const {createTapGesture}=await import('../src/pointer-gesture.js');

const house=t=>{textureCanvas(t);const root=new T.Group(),view=createDolls(root),state=createState();state.elapsed=100;state.clock=20;
 const doll=id=>view.dolls.find(v=>v.id===id),said=id=>state.dolls.find(d=>d.id===id);
 // One frame after another, as the game draws them; `each` sees every frame.
 const run=(seconds,each=()=>{},{fps=60,selected=null,yaw=0,pitch=.2}={})=>{const dt=1/fps;
  for(let i=0;i<Math.round(seconds*fps);i++){state.elapsed+=dt;view.update(state,dt,selected,yaw,pitch);each(i,dt)}};
 return {root,view,state,doll,said,run}};
// A finger: a ray straight into the house, from in front of it.
const finger=(x,y)=>({origin:new T.Vector3(x,y,20),direction:new T.Vector3(0,0,-1)});
const crown=v=>v.root.position.y+1.3;

test('skin is unglazed bisque that lets light in, on every face and limb',t=>{const {view}=house(t);let seen=0;
 for(const v of view.dolls)v.body.traverse(o=>{if(!o.isMesh||!/:(face|ear|bisque)$/.test(o.name))return;const m=o.material;seen++;
  assert.ok(m.roughness>=.8,'matte: '+m.roughness);assert.equal(m.clearcoat,0,'no glaze');assert.equal(m.metalness,0);
  assert.match(m.customProgramCacheKey(),/^(face|limb|ear):/)});
 assert.ok(seen>=15,'faces, ears, necks and hands: '+seen);
});
test('each eye is a dark glass bead, domed and sunk in its socket; the fringe never puts out its light',t=>{const {view}=house(t);
 const beads=view.dolls.flatMap(v=>v.eyes.map(e=>e.iris));assert.equal(beads.length,6);
 for(const b of beads){assert.ok(b.material.roughness<=.35,'glass');assert.equal(b.material.transparent,false);assert.equal(b.receiveShadow,false);
  const s=b.geometry.boundingBox.getSize(new T.Vector3());assert.ok(s.x<=.085&&s.y<=.075,'never staring: '+s.x+' x '+s.y);
  // The bulge, down the middle of the glass: its box is deeper, for it wraps round the face to the outer corner.
  const q=b.geometry.attributes.position,mid=[];for(let i=0;i<q.count;i++)if(Math.abs(q.getX(i))<.004)mid.push(q.getZ(i));
  const bulge=Math.max(...mid)-Math.min(...mid);assert.ok(bulge>.1*s.x&&bulge<.5*s.x,'a dome, not a disc or a ball: '+bulge)}
});
test('the lids are bisque: they close over the whole bead and open again as they were',t=>{const {view}=house(t),a=new T.Vector3();
 for(const v of view.dolls){const skin=v.face.find(m=>m.name==='Head:face');
  const above=()=>{v.root.updateMatrixWorld(true);const ray=new T.Raycaster();return v.eyes.flatMap(e=>[[0,0],[.012,.004],[-.012,.004],[0,.012],[0,-.010]].map(([x,y])=>{
   a.set(x,y,0).applyMatrix4(e.matrixWorld);ray.set(new T.Vector3(a.x,a.y,a.z+1),new T.Vector3(0,0,-1));
   const [lid]=ray.intersectObject(skin,false),[bead]=ray.intersectObject(e.iris,false);return bead.distance-(lid?.distance??9)}))};
  closeEyes(v,1);assert.ok(above().every(d=>d<0),v.id+' open: the bead is seen');
  closeEyes(v,.1);assert.ok(above().every(d=>d>0),v.id+' shut: '+above().map(d=>d.toFixed(4)));
  closeEyes(v,1);assert.ok(above().every(d=>d<0),v.id+' open again')}
});
test('a bead sits before the face and never reaches the glass of the spectacles',t=>{const {doll}=house(t),v=doll('sami');
 v.root.updateMatrixWorld(true);const front=o=>new T.Box3().setFromObject(o,true).max.z;
 const glasses=new T.Box3().setFromObject(v.spectacles.root,true);
 for(const e of v.eyes)assert.ok(front(e.iris)<glasses.max.z,'behind the front of the frame');
});
test('a soft contact shadow lies under each foot, on the floor, and leaves the floor to itself when she is lifted',t=>{
 const {doll,run,view}=house(t),v=doll('lina');run(.5);
 const s=v.contact;assert.ok(s,'there is one');assert.equal(s.material.depthWrite,false);assert.ok(s.position.y<.03&&s.position.y>0);
 for(const at of [-1,1]){assert.ok(carry.footShade(at*.12,.05)>.5,'dark under a shoe');}
 assert.ok(carry.footShade(0,.05)<carry.footShade(.12,.05)*.75,'two feet, not one patch');
 assert.ok(carry.footShade(.45,0)<.01&&carry.footShade(0,.33)<.01,'gone at its rim');
 const dark=s.material.opacity,wide=s.scale.x;assert.ok(dark>CONTACT.dark-.05,'as dark as a chair leg, or a sunlit floor stays white: '+dark);
 view.grab('lina',finger(v.root.position.x,crown(v)));run(1);
 assert.ok(s.material.opacity<dark*.35&&s.scale.x>wide,'faint and wide from up here');
 assert.ok(Math.abs(v.root.position.y+s.position.y-.132)<1e-6,'it stays on the floor');
 assert.ok(!v.halo.visible,'nothing drawn on the floor hangs in the air with her');
 view.release();run(5);assert.ok(Math.abs(s.material.opacity-dark)<1e-6&&s.scale.x===wide);
});

test('they breathe gently and never in step',t=>{const {view,run}=house(t),seen=view.dolls.map(()=>[]);
 run(20,()=>view.dolls.forEach((v,i)=>seen[i].push(v.body.scale.y)));
 for(const s of seen){const deep=Math.max(...s)-1;assert.ok(deep>.008&&deep<=.0151,'gentle: '+deep)}
 const flat=seen.map(s=>{const m=s.reduce((a,b)=>a+b)/s.length;return s.map(x=>x-m)});
 for(const [a,b] of [[0,1],[1,2],[0,2]]){let ab=0,aa=0,bb=0;flat[a].forEach((x,i)=>{ab+=x*flat[b][i];aa+=x*x;bb+=flat[b][i]**2});
  assert.ok(ab/Math.sqrt(aa*bb)<.5,`dolls ${a} and ${b} breathe together: ${ab/Math.sqrt(aa*bb)}`)}
 let turns=0;for(let i=1;i<seen[0].length-1;i++)if(flat[0][i-1]<=0&&flat[0][i]>0)turns++;
 assert.ok(turns>=3&&turns<=5,'a calm breath takes four to six seconds: '+turns);
});

test('a pendulum hangs, swings late, comes to rest, and does the same at any frame rate',()=>{
 const swing=fps=>{const p={x:0,y:0,vx:0,vy:0,angle:0,spin:0},out=[];
  for(let i=0;i<fps*4;i++){const s=i/fps;carry.swingStep(p,{x:s<.5?0:1.6,y:0},1/fps);out.push(p.angle)}return {p,out}};
 const a=swing(60),b=swing(30),c=swing(120);
 const most=Math.max(...a.out.map(Math.abs));assert.ok(most>.15&&most<=carry.MOST,'it swings: '+most);
 const after=a.out.slice(30);assert.ok(after.find(x=>Math.abs(x)>.05)<0,'the feet stay behind when the hand goes right');
 assert.ok(after.some(x=>x>.03),'and then swing past');
 assert.ok(Math.abs(a.p.angle)<.02&&Math.abs(a.p.spin)<.1,'at rest after three and a half seconds');
 for(const o of [b,c])for(let s=1;s<4;s+=.5)assert.ok(Math.abs(o.out[Math.round(s*(o===b?30:120))-1]-a.out[Math.round(s*60)-1])<.05,'frame rate at '+s);
 // Shaken as hard as a hand can, she never flips over.
 const p={x:0,y:0,vx:0,vy:0,angle:0,spin:0};for(let i=0;i<600;i++){carry.swingStep(p,{x:i%14<7?-3:3,y:i%22<11?0:3},1/60);
  assert.ok(Number.isFinite(p.angle)&&Math.abs(p.angle)<=carry.MOST+1e-9)}
});
test('lifted she follows the hand and swings about her crown; reduced motion follows without a swing',t=>{
 for(const still of [false,true]){const {view,doll,state,run}=house(t);state.settings.reducedMotion=still;run(.2);const v=doll('lina'),x0=v.root.position.x;
  assert.equal(view.grab('lina',finger(x0,crown(v))),true);run(.6);
  assert.ok(v.root.position.y>.12+.05,'off the floor');view.carryTo(finger(x0+1.6,crown(v)+1));let most=0;
  run(.8,()=>most=Math.max(most,Math.abs(v.hang.rotation.z)));
  assert.ok(Math.abs(v.root.position.x-(x0+1.6))<.12,'under the hand');assert.ok(still?most===0:most>.1,'swing '+most);
  // the crown stays put while the body turns about it
  v.root.updateMatrixWorld(true);const top=v.hang.localToWorld(new T.Vector3(0,carry.CROWN/SMALL,0));
  assert.ok(Math.abs(top.x-v.root.position.x)<1e-6&&Math.abs(top.y-v.root.position.y-carry.CROWN)<1e-6)}
});
test('carried over the house she passes no wall, floor or pillar, and never jumps',t=>{const {view,doll,state,run}=house(t);run(.2);
 const v=doll('lina');view.grab('lina',finger(v.root.position.x,crown(v)));const last=v.root.position.clone();let jump=0;
 const check=()=>{const p=v.root.position;jump=Math.max(jump,p.distanceTo(last));last.copy(p);
  // Behind the front of the house she is inside one room's opening.
  if(p.z<carry.CLEAR)assert.ok(ROOMS.some(r=>Math.abs(p.x-r.x)<=1.95&&p.y>=r.y+.1199&&p.y<=r.y+1.75),`through a wall at ${p.toArray().map(n=>n.toFixed(2))}`)};
 view.carryTo(finger(2.4,5.2));run(1.2,check);view.release();moveDoll(state,'lina','bedroom');run(5,check);
 assert.ok(jump<.35,'a jump of '+jump);
 const r=ROOMS.find(q=>q.id==='bedroom');assert.equal(v.carry,null,'let go');assert.equal(v.root.position.z,wayRound('bedroom',v.root.position.x-r.x,.88),'before the bed');assert.equal(v.root.position.y,r.y+.12);
 assert.ok(Math.abs(v.root.position.x-doll('noor').root.position.x)>.9,'each has her own place');
});
test('let go beside another doll she waits until there is room, and the other walks aside',t=>{const {view,doll,state,run}=house(t);run(.3);
 const v=doll('lina'),noor=doll('noor'),sami=doll('sami');let near=9,step=0;view.grab('lina',finger(v.root.position.x,crown(v)));
 moveDoll(state,'sami','bedroom');run(.01);view.carryTo(finger(3.4,4.9));run(1);
 view.release();moveDoll(state,'lina','bedroom');let was=noor.root.position.x;
 run(6,(i,dt)=>{step=Math.max(step,Math.abs(noor.root.position.x-was)/dt);was=noor.root.position.x;
  for(const o of [noor,sami])if(v.root.position.z<1.3)near=Math.min(near,Math.abs(v.root.position.x-o.root.position.x))});
 assert.ok(near>.75,'two bodies in one place: '+near);assert.ok(step<.9,'she walks, she does not slide away: '+step);assert.equal(v.carry,null);
});
test('while somebody stands in her place she waits before the house',t=>{const {view,doll,state,run}=house(t);run(.3);
 const v=doll('lina'),noor=doll('noor');view.grab('lina',finger(v.root.position.x,crown(v)));view.carryTo(finger(2.4,4.9));run(1);
 view.release();moveDoll(state,'lina','bedroom');run(2,()=>{noor.root.position.x=v.carry.x});assert.equal(v.carry.inside,false);
 run(5);assert.equal(v.carry,null);assert.ok(Math.abs(v.root.position.x-noor.root.position.x)>.75);
});
test('let go outside the house, or while the game is paused, she goes home; nobody else is held',t=>{const {view,doll,said,state,run}=house(t);run(.2);
 const v=doll('lina'),x=v.root.position.x;assert.equal(view.grab('nobody',finger(0,0)),false);
 view.grab('lina',finger(x,crown(v)));assert.equal(view.grab('noor',finger(x,1)),false,'one hand, one doll');
 view.carryTo(finger(9,9));run(1);assert.ok(Math.abs(v.root.position.x)<=5.3,'kept beside the house');view.release();run(5);
 assert.equal(said('lina').room,'kitchen');assert.equal(v.root.position.y,.12);assert.ok(Math.abs(v.root.position.x-x)<.5);
 state.paused=true;view.update(state,.016,null);assert.equal(view.grab('lina',finger(x,crown(v))),false);
});

// The hand on the glass: what a press, a drag and a release do.
function glass(t){textureCanvas(t);const listeners={},picks=[],calls=[],root=new T.Group();
 const canvas={getBoundingClientRect:()=>({left:0,top:0,width:400,height:400}),addEventListener:(k,f,first)=>(listeners[k]??=[])[first?.capture?'unshift':'push'](f),removeEventListener(){}};
 const camera=new T.OrthographicCamera(-5,5,8,-2,.1,60);camera.position.set(0,0,20);camera.updateMatrixWorld();
 const view=createDolls(root),state=createState();view.update(state,.016,null);root.updateMatrixWorld(true);
 const controls={enabled:true},none={targets:[]},st={focusedRoom:'kitchen'};
 const spy={...view,grab:(...a)=>{calls.push('grab');return view.grab(...a)},release:()=>{calls.push('release');return view.release()}};
 bindScenePointers({st,canvas,camera,controls,ray:new T.Raycaster(),mouse:new T.Vector2(),residents:spy,objects:none,
  ghost:{root:{visible:false}},slots:none,tapGesture:createTapGesture(),scenePointers:new Set(),mischief:none,house:{root},musicBoxes:{targets:[],hold(){}}},
  {onPick:p=>picks.push(p),onError(){}});
 const at=(x,y)=>({clientX:(x+5)*40,clientY:(8-y)*40}),send=(k,x,y,id=1)=>listeners[k].forEach(f=>f({pointerId:id,isPrimary:id===1,...at(x,y)}));
 return {view,state,controls,st,picks,calls,send,lina:view.dolls[0]}}
test('a tap on a doll is still a tap; a drag lifts her, holds the camera, and names the room she is let go over',t=>{const g=glass(t);
 const x=g.lina.root.position.x,y=.9;g.send('pointerdown',x,y);g.send('pointermove',x+.1,y);g.send('pointerup',x+.1,y);
 assert.deepEqual(g.picks,[{doll:'lina'}]);assert.deepEqual(g.calls,[]);assert.equal(g.controls.enabled,true);g.picks.length=0;
 g.send('pointerdown',x,y);g.send('pointermove',x+.6,y+.5);assert.deepEqual(g.calls,['grab']);assert.equal(g.controls.enabled,false,'the house does not turn with her');
 g.send('pointermove',2.4,4.6);g.send('pointerup',2.4,4.6);
 assert.deepEqual(g.picks,[{dollTo:{id:'lina',room:'bedroom'}}]);assert.deepEqual(g.calls,['grab','release']);assert.equal(g.controls.enabled,true);
});
test('a drag that does not begin on a doll, a hand that is full, or a broken-off touch moves nobody',t=>{const g=glass(t),x=g.lina.root.position.x;
 g.send('pointerdown',-4.2,2.6);g.send('pointermove',0,2);assert.deepEqual(g.calls,[]);assert.equal(g.controls.enabled,true);g.send('pointerup',0,2);
 g.st.holding=true;g.send('pointerdown',x,.9);g.send('pointermove',x+1,2);g.send('pointerup',x+1,2);assert.deepEqual(g.calls,[]);g.st.holding=false;g.picks.length=0;
 g.send('pointerdown',x,.9);g.send('pointermove',x+1,2);g.send('pointermove',3,5,2);g.send('pointercancel',x+1,2);
 assert.deepEqual(g.calls,['grab','release']);assert.deepEqual(g.picks,[]);assert.equal(g.controls.enabled,true);
});

const speeds=(h,seconds,options)=>{const out=h.view.dolls.map(v=>({v,yaw:[],speed:0}));
 h.run(seconds,(i,dt)=>out.forEach(o=>{const y=o.v.head.rotation.y;if(o.yaw.length)o.speed=Math.max(o.speed,Math.abs(y-o.yaw.at(-1))/dt);o.yaw.push(y)}),options);return out};
test('by day two dolls in a room turn to each other, one first, then look away; nothing snaps and it is not clockwork',t=>{
 const h=house(t);h.said('noor').room='kitchen';h.run(3);const seen=speeds(h,150),[lina,noor,sami]=seen;
 const side=Math.sign(h.doll('noor').root.position.x-h.doll('lina').root.position.x);
 const looks=(o,s)=>{const at=[];o.yaw.forEach((y,i)=>{if(y*s>.35&&!(o.yaw[i-1]*s>.35))at.push(i/60)});return at};
 const a=looks(lina,side),b=looks(noor,-side);assert.ok(a.length>=4&&b.length>=3,`they look: ${a.length} and ${b.length}`);
 for(const o of [lina,noor]){assert.ok(Math.max(...o.yaw.map(Math.abs))<=.7,'no owl');assert.ok(o.speed<1.8,'no snap: '+o.speed);
  assert.ok(o.yaw.filter(y=>Math.abs(y)<.12).length/o.yaw.length>.3,'and they rest between')}
 const met=a.filter(x=>b.some(y=>Math.abs(x-y)<3));assert.ok(met.length>=2,'their eyes meet');
 assert.ok(met.every(x=>b.every(y=>Math.abs(x-y)>.15)),'one is first');assert.ok(met.length<Math.max(a.length,b.length),'not every look is answered');
 const gaps=a.slice(1).map((x,i)=>x-a[i]);assert.ok(Math.max(...gaps)-Math.min(...gaps)>3,'uneven: '+gaps.map(g=>g.toFixed(1)));
 assert.ok(Math.max(...sami.yaw.map(Math.abs))<.12,'who is alone looks ahead');
});
test('after dusk a head turns very slowly to the closed door, now and then comes round to the watcher, and is still between',t=>{
 const h=house(t);h.state.clock=130;h.said('noor').room='parlor';h.run(3);const yaw=.3,seen=speeds(h,240,{yaw});let watched=0;
 for(const o of seen){assert.ok(o.speed<.23&&o.speed>.08,'slow: '+o.speed);const way=Math.sign(-o.v.root.position.x);
  const door=o.yaw.filter(y=>y*way>.5).length/o.yaw.length;assert.ok(door>.1&&door<.6,'towards the door: '+door);
  assert.ok(Math.max(...o.yaw.map(Math.abs))<=.7,'a neck, not an owl');
  const still=o.yaw.filter((y,i)=>i&&Math.abs(y-o.yaw[i-1])<1e-4).length/o.yaw.length;assert.ok(still>.35,'mostly still: '+still);
  if(o.yaw.some((y,i)=>Math.abs(y-yaw)<.04&&i>60&&Math.abs(y-o.yaw[i-60])<.004))watched++}
 assert.ok(watched>=2,'the watcher is looked at: '+watched);
 const same=seen[0].yaw.filter((y,i)=>Math.abs(y)>.3&&Math.abs(seen[1].yaw[i])>.3&&Math.abs(seen[2].yaw[i])>.3).length/seen[0].yaw.length;
 assert.ok(same<.3,'each at her own time: '+same);
});
test('night falling, a touch, a care, a lift and reduced motion never make a head jump',t=>{const h=house(t);h.said('noor').room='kitchen';h.state.clock=116;h.run(4);
 let last=h.view.dolls.map(v=>v.head.rotation.y),most=0;const see=(i,dt)=>h.view.dolls.forEach((v,k)=>{most=Math.max(most,Math.abs(v.head.rotation.y-last[k])/dt);last[k]=v.head.rotation.y});
 h.run(8,see);h.state.clock=121;h.run(30,see);h.run(2,see,{selected:'lina',yaw:.2});h.said('lina').action='tea';h.said('lina').lastCare=h.state.elapsed;h.run(4,see);
 h.said('lina').action='idle';h.run(20,see);h.view.grab('lina',finger(h.doll('lina').root.position.x,1.3));h.run(2,see);h.view.release();h.run(6,see);h.state.clock=1;h.run(20,see);
 assert.ok(most<2.2,'head speed '+most);
 h.state.settings.reducedMotion=true;h.state.clock=130;h.run(.1);const pose=h.view.dolls.map(v=>v.head.rotation.toArray().join());
 h.run(20);assert.deepEqual(h.view.dolls.map(v=>v.head.rotation.toArray().join()),pose,'held still');
 assert.ok(h.view.dolls.every(v=>v.head.rotation.y===0));
});

// Seven faults two readers of the code found on the day.
test('sent elsewhere while she is being set down, she still lands, and in the right room',t=>{const {view,doll,state,run}=house(t);run(.2);
 const v=doll('lina');view.grab('lina',finger(v.root.position.x,crown(v)));view.carryTo(finger(2.4,5));run(1);
 view.release();moveDoll(state,'lina','bedroom');let n=0;while(!v.carry.inside&&n++<600)run(1/60);assert.ok(v.carry.inside);
 moveDoll(state,'lina','kitchen');run(8);assert.equal(v.carry,null,'set down');assert.equal(v.root.position.y,.12);
 assert.ok(Math.abs(v.root.position.x+2.4)<1.9);
});
test('however fast the first move, she hangs from the point that was pressed',t=>{
 const hangs=jump=>{const g=glass(t),x=g.lina.root.position.x;g.send('pointerdown',x,.9);g.send('pointermove',x,.9+jump);
  g.send('pointermove',x,3.7);for(let i=0;i<120;i++)g.view.update(g.state,1/60,null);return g.lina.root.position.y};
 assert.ok(Math.abs(hangs(.35)-hangs(1.6))<.02,`${hangs(.35)} and ${hangs(1.6)}`);
});
test('a second finger is a pinch: she is let go, moves nowhere, and the camera has both fingers',t=>{const g=glass(t),x=g.lina.root.position.x;
 g.send('pointerdown',x,.9);g.send('pointerdown',x+1,3,2);assert.equal(g.controls.enabled,true,'not lifted yet: a pinch from here on');
 g.send('pointermove',x,3);g.send('pointerup',2.4,4.6);g.send('pointerup',x+1,3,2);assert.deepEqual(g.calls,[]);g.picks.length=0;
 g.send('pointerdown',x,.9);g.send('pointermove',x+.6,1.6);g.send('pointerdown',x+1,3,2);g.send('pointermove',2.4,4.6);
 g.send('pointerup',2.4,4.6);g.send('pointerup',x+1,3,2);
 assert.deepEqual(g.calls,['grab','release']);assert.deepEqual(g.picks,[]);assert.equal(g.controls.enabled,true);
});
test('a sheet or a pause in the middle of a drag: she goes back and the camera stays locked',t=>{const g=glass(t),x=g.lina.root.position.x;
 g.send('pointerdown',x,.9);g.send('pointermove',x+.6,1.6);g.st.requestedEnabled=false;g.controls.enabled=false;
 g.send('pointermove',2.4,4.5);g.send('pointerup',2.4,4.6);
 assert.deepEqual(g.calls,['grab','release']);assert.deepEqual(g.picks,[]);assert.equal(g.controls.enabled,false);
});
test('in her close view the camera follows her to a new room only once she stands there',async()=>{
 const {followPortrait}=await import('../src/render/world-frame.js'),v={id:'lina',room:'kitchen',carry:null},moves=[];
 const w={st:{focusedDoll:'lina'},scene:{userData:{portraitRoom:'kitchen'}},residents:{dolls:[v]},focusPose:()=>v.room,cameraMove:{moveTo:p=>moves.push(p)}};
 v.room='bedroom';v.carry={};followPortrait(w);assert.deepEqual(moves,[]);v.carry=null;followPortrait(w);followPortrait(w);assert.deepEqual(moves,['bedroom']);
 w.st.focusedDoll=null;followPortrait(w);assert.equal(w.scene.userData.portraitRoom,null);
});
test('given care while she looks for her lost thing, she faces her cup again',async t=>{const {createMischief}=await import('../src/render/mischief.js');
 const h=house(t),{view,state,doll,said}=h,m=createMischief(new T.Group()),v=doll('lina');
 const {MISCHIEF_ITEMS,MISCHIEF_SPOTS}=await import('../src/content.js');const item=MISCHIEF_ITEMS.find(i=>i.doll==='lina');
 state.clock=130;state.mischief={...state.mischief,item:item.id,spot:MISCHIEF_SPOTS[0].id,nights:3};said('lina').room=item.room;
 const run=n=>{for(let i=0;i<n*60;i++){state.elapsed+=1/60;view.update(state,1/60,null,0,.2);m.update(state,1/60,{residents:view})}};
 run(4);assert.ok(Math.abs(v.head.rotation.y)>.2,'she looks for it: '+v.head.rotation.y);
 said('lina').action='tea';said('lina').lastCare=state.elapsed;run(3);assert.ok(Math.abs(v.head.rotation.y)<.12,'head '+v.head.rotation.y);
});
test('in the film the shadow lies under the shoes, not over them',async t=>{const {doll,state,view}=house(t),{groundFilmResident}=await import('../src/render/film-scene.js');
 state.settings.reducedMotion=true;view.update(state,0,null,0);const v=doll('lina');groundFilmResident(v,-.019);v.root.updateMatrixWorld(true);
 const sole=Math.min(...v.legs.map(l=>new T.Box3().setFromObject(l.foot).min.y))-v.root.position.y;
 assert.ok(v.contact.position.y-sole>0&&v.contact.position.y-sole<.01,`${v.contact.position.y} over ${sole}`);
});
