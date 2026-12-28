// ROUGH, for a test only: a room of one's own (studio/design/2026-12-29-own-room.md). build.mjs puts this in place of the
// empty debug seam of a test build; nothing in src/ knows of it, so no player's copy can hold it.
import * as T from 'three';
import {ROOMS,SLOTS} from '../../../src/content.js';
import {box,ball,cylinder,ring,line,lamp,plant,palette as P,finished} from '../../../src/render/primitives.js';
import {createLampPool,poolOpacity} from '../../../src/render/lamp-pool.js';
import {paintedTexture,softTexture,craftMaterial} from '../../../src/render/textiles.js';
import {compactStatic} from '../../../src/render/batching.js';
import {handmade} from '../../../src/render/surface-noise.js';
import {BEHIND} from '../../../src/render/translucent.js';

const R=ROOMS.find(r=>r.id==='parlor');
const WORDS={
 en:{first:'Dip into a bowl, then touch the wall or the rug.',things:'The lamp, the plant and the radio go where you drag them.',
  dipped:'Now touch the wall or the rug.',only:'This colour is for the wall or the rug.'},
 ar:{first:'انقر على وعاء لون، ثم على الجدار أو السجادة.',things:'اسحب المصباح أو النبتة أو المذياع إلى حيث تريد.',
  dipped:'انقر الآن على الجدار أو السجادة.',only:'هذا اللون للجدار أو للسجادة.'}};
// One pigment is pale on plaster and deep on wool. The first is what the room had.
const COLOURS=[{id:'rose',heap:0xc27f92,wall:'#d5b99c',rug:'#be8297'},{id:'saffron',heap:0xd49a3a,wall:'#e9d3a0',rug:'#c08a3c'},
 {id:'sage',heap:0x7d8c68,wall:'#adb69c',rug:'#5d6a4c'},{id:'pomegranate',heap:0x96343a,wall:'#c98f78',rug:'#74302f'},
 {id:'indigo',heap:0x42587a,wall:'#8d9fb0',rug:'#3f5069'}];
// Where things stand (room measures, taken from a height map of the room): the table is round, the rest are boxes.
const TOPS=[{id:'mantel',y:1.285,x:[-1.80,-1.16],z:[-1.48,-1.12]},
 {id:'sofa',y:.70,x:[-.06,.90],z:[-.62,-.14],soft:true},{id:'table',y:.512,at:[.15,.45],r:[.53,.34]},{id:'floor',y:.128,x:[-2.22,2.22],z:[-1.45,1.46]}];
const SOLID=[{x:[-.90,1.72],z:[-1.6,0]},{x:[-.40,.70],z:[.09,.81]},{x:[-1.92,-.74],z:[-1.6,-.98],tall:true},
 {x:[1.62,2.4],z:[-1.6,-.20],tall:true},{x:[1.24,2.08],z:[-.04,.56]},{x:[-2.4,-1.95],z:[-1.6,-1.2]}];
const TRAY={x:[-2.02,.62],z:[1.16,1.64]};SOLID.push(TRAY);
const HANG=.42,NEAR=24; // the thing hangs this far above the finger's place, in room units; a miss this small still counts
const css=`.own{position:fixed;z-index:4;inset-inline:16px;bottom:max(104px,calc(env(safe-area-inset-bottom) + 104px));max-width:350px;margin:0 auto;
 padding:9px 14px;box-sizing:border-box;background:#fff4e2f2;color:#4a3340;border-radius:12px;text-align:center;text-wrap:balance;pointer-events:none;
 font:16px/1.4 Georgia,"Times New Roman",serif;transition:opacity .4s}.own[dir=rtl]{font-family:Tahoma,Arial,sans-serif}.own[hidden]{display:none}`;
const clamp=(v,[a,b])=>a>b?(a+b)/2:Math.max(a,Math.min(b,v)),ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};

function radio(g){
 const wood=craftMaterial(0x8f5f43,'wood');box(g,0,.17,0,.46,.30,.20,wood,true);box(g,0,.17,.10,.40,.24,.012,P.cream,true);
 const cloth=cylinder(g,-.09,.18,.108,.082,.012,finished(0xb98f62,'linen'));cloth.rotation.x=Math.PI/2;ring(g,-.09,.18,.115,.086,.009,P.gold);
 box(g,.10,.225,.110,.12,.045,.010,0xf0d49a);line(g,[.12,.205,.117],[.12,.245,.117],.004,0x96343a);
 for(const x of [.06,.14])ball(g,x,.12,.115,.024,.024,.016,P.gold);line(g,[.16,.32,-.05],[.30,.62,-.07],.006,P.gold);ball(g,.30,.62,-.07,.012,.012,.012,P.gold);
 for(const x of [-.18,.18])cylinder(g,x,.012,0,.026,.024,P.gold)}
function things(root){
 const make=(id,build,o)=>{const g=new T.Group();g.name='own-'+id;g.userData.noBatch=true;build(g,g);const pool=g.getObjectByName('own-pool');
  compactStatic(g);handmade(g);root.add(g);
  const shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:softTexture(),color:0x2a1826,transparent:true,opacity:0,depthWrite:false}));
  shade.rotation.x=-Math.PI/2;shade.renderOrder=3;root.add(shade);
  return {id,g,pool,shade,turn:0,up:0,moves:0,...o}};
 const L=make('lamp',g=>{const l=lamp(g,0,0,0,1.35).group,s=l.getObjectByName('pleated-lampshade');s.material=s.material.clone();s.material.userData.lamp={value:new T.Vector3()};
   g.userData.shade=s.material;createLampPool(g,0,0,1.75,{y:.012,name:'own-pool',color:0xffa88f})},{r:.34,wide:.50,tall:1.7,on:['floor'],lit:true,at:[-1.62,-.62]});
 return [L,make('plant',g=>plant(g,0,0,0,.95),{r:.19,tall:.95,on:TOPS.map(t=>t.id),at:[-1.95,.62]}),
  make('radio',radio,{r:.24,tall:.4,on:TOPS.map(t=>t.id),at:[.12,.47]})]}
function bowls(root){
 const tray=new T.Group();tray.userData.noBatch=true;root.add(tray);const cx=(TRAY.x[0]+TRAY.x[1])/2,cz=1.38,wide=TRAY.x[1]-TRAY.x[0];
 box(tray,cx,.150,cz,wide,.035,.44,craftMaterial(0x7c5140,'wood'),true);
 for(const s of [-1,1]){box(tray,cx,.180,cz+s*.215,wide,.045,.022,craftMaterial(0x7c5140,'wood'));box(tray,cx+s*(wide/2-.011),.180,cz,.022,.045,.44,craftMaterial(0x7c5140,'wood'))}
 compactStatic(tray);handmade(tray);
 return COLOURS.map((c,i)=>{const g=new T.Group();g.userData.noBatch=true;g.position.set(cx+(i-2)*.52,.168,cz);root.add(g);
  const bowl=new T.Mesh(new T.LatheGeometry([[.07,0],[.09,.012],[.15,.05],[.195,.115],[.205,.135],[.192,.135],[.178,.112],[.02,.07]].map(p=>new T.Vector2(...p)),36),
   new T.MeshStandardMaterial({color:0xc79a4b,metalness:.75,roughness:.34,side:T.DoubleSide}));bowl.castShadow=bowl.receiveShadow=true;g.add(bowl);
  // a heap of ground pigment, dry and a little uneven
  const heap=new T.Mesh(new T.SphereGeometry(.17,26,12,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:c.heap,roughness:1})),n=heap.geometry.attributes.position;
  for(let k=0;k<n.count;k++){const x=n.getX(k),z=n.getZ(k),y=n.getY(k),w=1+.10*Math.sin(x*46+i)*Math.sin(z*52+i*2);n.setXYZ(k,x,y*.55*w,z)}
  heap.geometry.computeVertexNormals();heap.position.y=.095;heap.castShadow=heap.receiveShadow=true;g.add(heap);return {...c,g,up:0}})}
// The colour runs out from the finger over the painted cloth itself: wet and dark at first, matt when it has dried.
function painter(mesh,kind,second,size){
 const tex=mesh.material.map,page=tex.image,c=page.getContext('2d'),W=page.width,sx=W/size[0],sy=W/size[1];
 const copy=()=>{const e=document.createElement('canvas');e.width=e.height=W;return e},under=copy(),top=copy(),t=top.getContext('2d');let run=null;
 const blob=(q,r)=>{q.beginPath();for(let k=0;k<=72;k++){const a=k/72*Math.PI*2,w=r*(1+.07*Math.sin(a*3+run.seed)+.03*Math.sin(a*5+run.seed*2));
   const x=run.x+Math.cos(a)*w*sx,y=run.y+Math.sin(a)*w*sy;k?q.lineTo(x,y):q.moveTo(x,y)}q.closePath()};
 return {colour:null,get busy(){return Boolean(run)},
  start(uv,colour,still){if(run)this.end();under.getContext('2d').drawImage(page,0,0);
   run={x:uv.x*W,y:(1-uv.y)*W,seed:uv.x*31+uv.y*17,at:performance.now(),next:paintedTexture(kind,[colour,second]).image,still};this.colour=colour},
  end(){if(!run)return;c.globalAlpha=1;c.drawImage(run.next,0,0);tex.needsUpdate=true;run=null},
  step(now){if(!run)return;const s=(now-run.at)/1000;if(run.still||s>4.4)return this.end();
   const grow=.16+5.4*ease(s/2.7)**1.35,wet=.10*(1-ease((s-1.9)/2.3));c.globalAlpha=1;c.drawImage(under,0,0);
   t.globalCompositeOperation='source-over';t.clearRect(0,0,W,W);for(const [k,o] of [[1.10,.25],[1.05,.35],[1,.5],[.95,1]]){t.fillStyle=`rgba(255,255,255,${o})`;blob(t,grow*k);t.fill()}
   t.globalCompositeOperation='source-in';t.drawImage(run.next,0,0);t.globalCompositeOperation='source-atop';
   t.fillStyle=`rgba(52,30,26,${wet})`;t.fillRect(0,0,W,W);
   t.globalCompositeOperation='source-over';c.drawImage(top,0,0);tex.needsUpdate=true}}}

export function installDebug(app){
 const log=window.ownLog=[],t0=performance.now(),note=(...a)=>log.push([Math.round((performance.now()-t0)/1000),...a]);window.ownApp=app;
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 let b=null,dip=null,held=null,hintUntil=0,hint='',painted=0,moved=0,slip;
 const mark=()=>{globalThis.ownMark=(globalThis.ownMark??0)+1};let settled=0;
 const ray=new T.Raycaster(),V=new T.Vector3(),plane=new T.Plane();
 const canvas=()=>app.world.renderer.domElement,rtl=()=>app.state.settings.locale==='ar',w=()=>WORDS[rtl()?'ar':'en'];
 const here=()=>b&&app.host.dataset.focusRoom==='parlor'&&!app.panelOpen&&!app.manualPause&&!app.storyUI?.selected;
 const aim=(x,y)=>{const r=canvas().getBoundingClientRect();ray.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),app.world.camera);return ray};
 const screen=(x,y,z)=>{const r=canvas().getBoundingClientRect();V.set(R.x+x,R.y+y,z);b.house.localToWorld(V).project(app.world.camera);return [r.left+(V.x+1)/2*r.width,r.top+(1-V.y)/2*r.height]};
 const sound=k=>app.audio?.effect?.(k),knock=v=>app.audio?.introCue?.({kind:'wood',volume:v});
 const dolls=()=>b.dolls.filter(o=>o.visible&&Math.abs(o.position.x-R.x)<2.4&&o.position.y<2.5).map(o=>[o.position.x-R.x,o.position.z]);
 // What the point is clear of: furniture, dolls, the other things on the same top, and what the game itself put down.
 function clear(th,top,x,z){
  if(top.id!=='floor')return b.things.every(o=>o===th||o.top!==top.id||Math.hypot(o.x-x,o.z-z)>=(o.r+th.r)*.92);
  const wide=th.wide??th.r;
  for(const s of SOLID){const r=s.tall?wide:th.r,dx=Math.max(s.x[0]-x,0,x-s.x[1]),dz=Math.max(s.z[0]-z,0,z-s.z[1]);if(Math.hypot(dx,dz)<r)return false}
  for(const [dx,dz] of dolls())if(Math.hypot(dx-x,dz-z)<wide+.20)return false;
  for(const d of app.state.decor)if(d.room==='parlor'&&Math.hypot(SLOTS[d.slot].x-x,SLOTS[d.slot].z-z)<th.r+.32)return false;
  return b.things.every(o=>o===th||o.top!=='floor'||Math.hypot(o.x-x,o.z-z)>=Math.max(o.r+th.r,o.wide??0,th.wide??0))}
 const hold=(th,top,x,z)=>{const r=th.r*.8,wall=th.wide??th.r;if(top.at){const k=Math.max(.01,1-r/top.r[0]),m=Math.max(.01,1-r/top.r[1]),dx=(x-top.at[0])/(top.r[0]*k),dz=(z-top.at[1])/(top.r[1]*m),d=Math.max(1,Math.hypot(dx,dz));
   return [top.at[0]+dx/d*top.r[0]*k,top.at[1]+dz/d*top.r[1]*m]}
  const e=top.id==='floor'?wall:r;return [clamp(x,[top.x[0]+e,top.x[1]-e]),clamp(z,[top.z[0]+e,top.z[1]-(top.id==='floor'?th.r:r)])]};
 function free(th,top,x,z,far=3){for(let d=0;d<=far;d+=.07)for(let k=0;k<(d?20:1);k++){const [a,c]=hold(th,top,x+Math.cos(k*.314)*d,z+Math.sin(k*.314)*d);if(clear(th,top,a,c))return [a,c]}return null}
 // The highest top under the point that takes the thing; the floor takes whatever is left.
 function spot(th,x,y){const at=aim(x,y).ray;
  for(const top of TOPS){if(!th.on.includes(top.id))continue;plane.set(new T.Vector3(0,1,0),-(b.house.position.y+top.y));if(!at.intersectPlane(plane,V))continue;
   const p=[V.x-b.house.position.x-R.x,V.z-b.house.position.z],[a,c]=hold(th,top,...p);
   if(top.id!=='floor'&&Math.hypot(a-p[0],c-p[1])>.30)continue;const f=free(th,top,a,c,top.id==='floor'?.55:.3);if(f)return {top:top.id,y:top.y,x:f[0],z:f[1]}}
  return null}
 const stand=(th,s,snap)=>{Object.assign(th,s);if(snap){th.px=th.x;th.py=th.y;th.pz=th.z}};
 function touchThing(x,y){const hits=aim(x,y).intersectObjects(b.things.map(t=>t.g),true).filter(h=>h.object.name!=='own-pool');
  if(hits[0]){for(let o=hits[0].object;o;o=o.parent){const t=b.things.find(q=>q.g===o);if(t)return t}}
  let best=null,far=NEAR;for(const t of b.things)for(const h of [.1,.35,.7]){const p=screen(t.x,t.y+t.tall*h,t.z),d=Math.hypot(p[0]-x,p[1]-y);if(d<far){far=d;best=t}}return best}
 function touchBowl(x,y){let best=null,far=NEAR;for(const o of b.bowls){const p=screen(o.g.position.x,.26,o.g.position.z),d=(dip?1.5:1)*Math.hypot(p[0]-x,p[1]-y);if(d<far){far=d;best=o}}return best}
 function say(text,ms){hint=text;hintUntil=performance.now()+ms}
 function paint(x,y){const solid=[];b.house.traverseVisible(o=>{if(o.isMesh&&o.material.visible!==false&&!o.material.transparent)solid.push(o)});
  const at=aim(x,y),first=at.intersectObjects(solid,false)[0];if(!first)return;const p=b.house.worldToLocal(first.point.clone()),X=p.x-R.x;
  if(Math.abs(X)>2.42||p.y>3.1){return}
  const which=first.object===b.wall.mesh||p.z<-1.38&&p.y>.6?b.wall:first.object===b.rug.mesh||p.y<.17?b.rug:null;
  let uv=first.object===which?.mesh?first.uv:which&&at.intersectObject(which.mesh,false)[0]?.uv;
  if(which===b.rug&&!uv)uv=new T.Vector2(clamp((X+1.8)/3.6,[0,1]),clamp(1-(p.z-.15+1.3)/2.6,[0,1]));
  if(!which||!uv){knock(.012);note('colour on furniture');return say(w().only,2600)}
  const colour=dip[which===b.wall?'wall':'rug'];if(which.paint.colour===colour&&!which.paint.busy)return knock(.012);
  which.paint.start(uv,colour,app.state.settings.reducedMotion);painted++;if(painted===1&&!moved)say(w().things,9000);else hintUntil=0;sound('search-dust');note('paint',which===b.wall?'wall':'rug',dip.id)}
 const TUNE=[293.7,349.2,440,392,349.2,329.6,293.7,440,523.3,440,392,440];
 function tap(th){th.taps=(th.taps??0)+1;note('tap',th.id);
  if(th.id==='lamp'){th.lit=!th.lit;sound('mint-tin')}
  else if(th.id==='radio')TUNE.forEach((f,i)=>app.audio?.introCue?.({kind:'pluck',frequency:f,length:1.1,volume:.045},i*.27));
  else{th.turn+=Math.PI/2;knock(.014)}}
 const stop=e=>{e.stopImmediatePropagation();e.preventDefault()};
 addEventListener('pointerdown',e=>{if(!here()||e.target!==canvas())return;if(held){if(e.pointerId!==held.id)stop(e);return}app.audio?.wake?.();
  const bowl=touchBowl(e.clientX,e.clientY),th=bowl?null:touchThing(e.clientX,e.clientY);
  if(!bowl&&!th&&!dip)return;held={id:e.pointerId,x:e.clientX,y:e.clientY,bowl,th,drag:false};stop(e)},true);
 addEventListener('pointermove',e=>{if(!held||e.pointerId!==held.id)return;stop(e);if(!held.th)return;
  if(!held.drag&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>9){held.drag=true;held.from=[held.th.x,held.th.z,held.th.top];const p=screen(held.th.x,held.th.y,held.th.z);held.off=[p[0]-held.x,p[1]-held.y];held.at=performance.now();sound('search-dust');globalThis.ownHeld=[held.th.g];mark()}
  if(held.drag)held.point=[e.clientX,e.clientY]},true);
 const up=e=>{if(!held||e.pointerId!==held.id)return;stop(e);const h=held;held=null;
  if(h.bowl){if(e.type==='pointerup'){dip=dip===h.bowl?null:h.bowl;sound('mint-tin');note('bowl',h.bowl.id,dip?'up':'down');if(dip&&painted<1)say(w().dipped,9000)}return}
  if(h.drag){if(h.point)follow(h,1);globalThis.ownHeld=null;settled=performance.now()+260;h.th.moves++;moved++;hintUntil=0;knock(h.th.top==='sofa'?.006:.022);note('move',h.th.id,h.th.top,h.th.x.toFixed(2),h.th.z.toFixed(2),'time '+h.th.moves);return}
  if(e.type!=='pointerup')return;if(h.th&&!dip)return tap(h.th);if(dip)paint(e.clientX,e.clientY)};
 addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
 // The thing lands exactly under the finger, and hangs above it meanwhile, so the finger never covers it. (A landing
 // place above the finger put a radio meant for the table on the sofa, again and again: blind buyer, 29 December.)
 function follow(h,k=ease((performance.now()-h.at)/220)){const x=h.point[0]+h.off[0]*(1-k),y=h.point[1]+h.off[1]*(1-k);
  const s=spot(h.th,x,y);if(s)stand(h.th,s)}
 globalThis.ownLamp={parlor:1};
 globalThis.ownAside=(room,x)=>{if(room!=='parlor'||!b)return x;const wall=b.things.filter(t=>t.top==='floor'&&held?.th!==t&&Math.abs(t.z-.88)<(t.wide??t.r)+.24).map(t=>[t.x-(t.wide??t.r)-.26,t.x+(t.wide??t.r)+.26]);
  if(!wall.some(([p,q])=>x>p&&x<q))return x;let best=x,far=9;for(const c of wall.flat())if(c>=-1.45&&c<=1.75&&!wall.some(([p,q])=>c>p+1e-6&&c<q-1e-6)&&Math.abs(c-x)<far){far=Math.abs(c-x);best=c}return best};
 function build(house){const root=new T.Group();root.name='own-room';root.position.set(R.x,R.y,0);root.userData.noBatch=true;house.add(root);
  const mesh=n=>house.getObjectByName(n),wall=mesh('own-wall-parlor'),rug=mesh('own-rug-parlor'),dolls=[];
  house.traverse(o=>{if(o.userData.doll&&o.parent&&!dolls.includes(o.parent))dolls.push(o.parent)});let light;house.traverse(o=>{if(o.isPointLight&&o.userData.room==='parlor')light=o});
  const at={house,root,light,dolls:dolls.filter(o=>o.parent===house),things:things(root),bowls:bowls(root),
   wall:{mesh:wall,paint:painter(wall,'wall','#fff0dc',[4.70,2.45])},rug:{mesh:rug,paint:painter(rug,'rug','#f0d7b7',[3.6,2.6])}};
  return at}
 function frame(now){requestAnimationFrame(frame);if(!app.world)return;
  if(!b){const house=app.world.scene.getObjectByName('sewing-ceiling-cutaway')?.parent;if(!house)return;b=build(house);
   for(const t of b.things){const top=TOPS.find(q=>q.id===(t.id==='radio'?'table':'floor')),f=free(t,top,...t.at);stand(t,{top:top.id,y:top.y,x:f[0],z:f[1]},true)}
   slip=document.createElement('p');slip.className='own';slip.setAttribute('role','status');slip.hidden=true;document.body.append(slip)}
  const dt=Math.min(.05,(now-(frame.was??now))/1000);frame.was=now;const inside=here();if(!inside&&dip&&app.host.dataset.focusRoom!=='parlor')dip=null;
  if(inside!==frame.inside){note(inside?'in':'out');frame.inside=inside}
  if(held?.drag&&held.point)follow(held);if(settled&&now>settled){settled=0;mark()}
  // a doll or a gift may have come to where a thing stands: the thing gives way
  if(!held&&now>(frame.look??0)){frame.look=now+700;for(const t of b.things){const top=TOPS.find(q=>q.id===t.top);if(app.state.decor.some(d=>d.room==='parlor')&&!clear(t,top,t.x,t.z)&&t.top==='floor'){const f=free(t,top,t.x,t.z);if(f)stand(t,{x:f[0],z:f[1]})}}}
  const k=1-Math.exp(-dt*16);
  for(const t of b.things){const mine=held?.drag&&held.th===t;t.up+=((mine?HANG:0)-t.up)*(1-Math.exp(-dt*(mine?14:20)));
   t.px+=(t.x-t.px)*k;t.py+=(t.y-t.py)*k;t.pz+=(t.z-t.pz)*k;t.g.position.set(t.px,t.py+t.up,t.pz);t.g.rotation.y+=(t.turn-t.g.rotation.y)*(1-Math.exp(-dt*9));
   t.shade.position.set(t.px,t.py+.012,t.pz);t.shade.scale.setScalar(t.r*3.1);t.shade.material.opacity=.55*Math.min(1,t.up/.1);t.shade.visible=t.up>.004}
  const L=b.things[0];L.glow=(L.glow??1)+((L.lit?1:0)-(L.glow??1))*(1-Math.exp(-dt*11));globalThis.ownLamp.parlor=.04+.96*L.glow;
  b.light.position.set(R.x+L.px,R.y+L.py+L.up+1.42,L.pz+.10);L.g.userData.shade.userData.lamp.value.copy(BEHIND.lamp.value).multiplyScalar(L.glow);
  if(L.pool)L.pool.material.opacity=poolOpacity(Math.min(1,b.light.intensity/4.4))*L.glow;
  for(const o of b.bowls){o.up+=((dip===o?.085:0)-o.up)*k;o.g.position.y=.168+o.up}
  b.wall.paint.step(now);b.rug.paint.step(now);
  const text=!inside?'':now<hintUntil?hint:!painted&&!moved&&!dip?w().first:'';if(slip.textContent!==text&&text){slip.textContent=text;slip.dir=rtl()?'rtl':'ltr'}slip.hidden=!text}
 window.ownState=()=>({dip:dip?.id??null,inside:here(),lit:b.things[0].lit,things:Object.fromEntries(b.things.map(t=>[t.id,{top:t.top,x:+t.x.toFixed(2),z:+t.z.toFixed(2),at:screen(t.x,t.y+t.tall*(t.id==='lamp'?.62:.4),t.z)}])),
  bowls:Object.fromEntries(b.bowls.map(o=>[o.id,screen(o.g.position.x,.26,o.g.position.z)])),wall:b.wall.paint.colour,rug:b.rug.paint.colour,
  spots:{wall:screen(.95,1.55,-1.66),rug:screen(1.25,.12,.55),floorLeft:screen(-1.9,.12,.3),front:screen(1.2,.12,1.2),mantel:screen(-1.5,1.285,-1.3),sofa:screen(.4,.7,-.4),table:screen(.15,.51,.45),sofaBack:screen(.4,1.0,-.9)},dolls:dolls()});
 requestAnimationFrame(frame);
}
