// ROUGH, for a test only: "Supper was called" (studio/design/2026-12-28-first-chapter-rough.md). build.mjs puts this in
// place of the empty debug seam of a test build; nothing in src/ knows of it, so no player's copy can hold it.
import * as T from 'three';
import {ROOMS} from '../../../src/content.js';
import {box,ball,cup,mat,palette} from '../../../src/render/primitives.js';
import {mark} from '../../../src/render/sign-props.js';
import {buildItem,trailSteps} from '../../../src/render/mischief-art.js';
import {createKettleSteam} from '../../../src/render/kettle-steam.js';
import {createDoorway,flourPrints} from './door.js';

const WORDS={
 en:{open:'Three dolls live here. In their portrait, a fourth chair is empty. Every night, one small thing goes missing from the house.',
  card:'Four played hide and seek. One counted. Three hid, each alone in a room. One was never found. '+
   'Put the three dolls back where they were, then knock on the chalk.',
  lina:'I hid, and the counting came up through the floor.',noor:'I could hear Lina laughing through the wall.',
  sami:'My eyes were shut. I got to ten, and then supper was called.',
  still:'Ten. Nobody stirs.',shared:'Ten. Nobody stirs. Each was alone in a room.',look:'Look where they look.',
  end:'The end of this chapter.'},
 ar:{open:'تسكن هنا ثلاث دمى. وفي صورتها كرسيّ رابع خالٍ. وفي كل ليلة يضيع من البيت شيء صغير.',
  card:'لعب أربعة الغميضة. واحد عدّ، وثلاثة اختبؤوا، كلّ واحد وحده في غرفة. وواحد لم يجده أحد. '+
   'أعد الدمى الثلاث إلى حيث كانت، ثم انقر على خطوط الطباشير.',
  lina:'اختبأتُ، وكان صوت العدّ يصعد إليّ من تحت الأرض.',noor:'كنت أسمع لينا تضحك من وراء الجدار.',
  sami:'كانت عيناي مغمضتين. وصلت إلى العشرة، ثم نودينا إلى العشاء.',
  still:'عشرة. لم يتحرّك أحد.',shared:'عشرة. لم يتحرّك أحد. كان كلّ واحد وحده في غرفة.',look:'انظر إلى حيث ينظرون.',
  end:'نهاية هذا الفصل.'}};
const DOLLS=['lina','noor','sami'],START={lina:'kitchen',noor:'bedroom',sami:'studio'};
const RIGHT={lina:'bedroom',noor:'studio',sami:'parlor'};
// Where each turns at the tenth knock: the head aside, the head down, the whole body (radians). All three to the kitchen.
const LOOK={lina:[-.35,.30,-.95],noor:[-.10,.50,-.35],sami:[-.35,0,-1.15]};
export const TABLE={x:-.53,z:.1,w:1.24,d:.87,top:.757,foot:.135};
const CLOSE={'supper-table':{at:[-2.4-.53,.36,.4],size:[.86,.62,.5],room:'kitchen'},
 'supper-door':{at:[.0,.82,-1.27],size:[.74,.98,.2],room:'parlor'}};
const css=`.objective,.house-status,.time-tools,.porter-bell,.visitor-hint,.object-ribbon,.resident-name,.scene-caption,
.scene-response,.object-controls,.toast,.key-ring .ring-key:not([data-key=house]){display:none!important}
.sup{position:absolute;z-index:4;background:#2e273bf2;color:#f3e5d2;border:1px solid #7d6577;pointer-events:none;margin:0;
 font:16px/1.4 Georgia,"Times New Roman",serif;box-sizing:border-box}
.sup[dir=rtl]{font-family:Tahoma,Arial,sans-serif}.sup[hidden]{display:none}
.sup-card{top:max(16px,env(safe-area-inset-top));inset-inline:16px;max-width:360px;padding:12px 14px;border-radius:4px 14px 14px 4px}
.sup-slip{inset-inline:16px;bottom:max(96px,calc(env(safe-area-inset-bottom) + 96px));max-width:360px;padding:9px 13px;font-size:15px;line-height:1.35;border-radius:12px}
.sup-slip span{display:block}.sup-slip span+span{margin-top:6px}.sup-slip b{color:#e8b7a4;font-weight:600}
.sup-knock{top:max(158px,calc(env(safe-area-inset-top) + 142px));left:50%;transform:translateX(-50%);width:max-content;max-width:300px;padding:9px 14px;border-radius:12px}
.sup-dark{position:fixed;inset:0;z-index:50;display:grid;place-items:center;background:#0d0a14;color:#e9dcc6;padding:34px;
 font:23px/1.55 Georgia,serif;text-align:center;opacity:0;pointer-events:none}.sup-dark span{max-width:420px}
.sup-dark[dir=rtl]{font-family:Tahoma,Arial,sans-serif}`;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};

// One side of the cloth: it hangs in shallow folds, a rose band above the hem. `lift` gathers it up.
export function hanging(width,phase){
 const nx=Math.round(width*48),ny=14,g=new T.PlaneGeometry(1,1,nx,ny),n=g.attributes.position,col=new Float32Array(n.count*3);
 const cream=new T.Color(0xf1e4cf),rose=new T.Color(0xc98894);
 for(let i=0;i<n.count;i++){const v=1-g.attributes.uv.getY(i),c=v>.80&&v<.88?rose:cream;col.set([c.r,c.g,c.b],i*3)}
 g.setAttribute('color',new T.BufferAttribute(col,3));
 const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide}));o.castShadow=o.receiveShadow=true;
 o.fold=k=>{const tall=TABLE.top-TABLE.foot;for(let i=0;i<n.count;i++){
   const u=g.attributes.uv.getX(i),v=1-g.attributes.uv.getY(i),deep=.012+v*(.022+.05*k);
   n.setXYZ(i,(u-.5)*width,TABLE.top-v*tall*(1-.86*k),v*.03+deep*Math.sin(u*width*30+phase)+k*.07*Math.sin(Math.PI*v))}
  n.needsUpdate=true;g.computeVertexNormals()};o.fold(0);return o}
function supperCloth(root){
 const {x,z,w,d,top}=TABLE,r=ROOMS.find(a=>a.id==='kitchen'),g=new T.Group();g.position.set(r.x+x,r.y,z);root.add(g);
 box(g,0,top,0,w,.012,d,0xf1e4cf);
 const front=hanging(w,.4);front.position.z=d/2;g.add(front);
 const back=hanging(w,2);back.position.z=-d/2;back.rotation.y=Math.PI;g.add(back);
 for(const s of [-1,1]){const side=hanging(d,1+s);side.position.x=s*w/2;side.rotation.y=s*Math.PI/2;g.add(side)}
 // Under it: a cushion, a cup with the moon that still steams, and what went missing, in a row.
 const under=new T.Group();g.add(under);
 ball(under,.12,.19,-.06,.25,.075,.19,0xb0708a);
 const c=new T.Group();c.position.set(-.27,.125,.17);c.scale.setScalar(1.25);under.add(c);cup(c,0,0,0);mark(c,'moon',0,.068,.070,.075,0x5a4a86);
 const anchor=new T.Group();anchor.position.set(-.27,.31,.17);anchor.scale.setScalar(.55);under.add(anchor);
 const steam=createKettleSteam(anchor);
 ['teaspoon','thimble','blue-button','ribbon','spool','bell'].forEach((id,i)=>{
  const item=buildItem(id),b=new T.Box3().setFromObject(item),size=b.getSize(new T.Vector3()),k=.10/Math.max(size.x,size.y,size.z);
  const hold=new T.Group();hold.position.set(-.11+i*.105,.126,.30);item.scale.multiplyScalar(k);
  item.position.set(-(b.min.x+b.max.x)/2*k,-b.min.y*k,-(b.min.z+b.max.z)/2*k);hold.add(item);under.add(hold)});
 under.visible=false;return {front,under,steam}}
function chalk(root){
 const r=ROOMS.find(a=>a.id==='parlor'),g=new T.Group();g.position.set(r.x+.40,r.y+1.37,-1.47);root.add(g);
 const white=mat(0xfffaf0,{emissive:0xfff3dc,emissiveIntensity:.5}),edge=mat(0x8a5f55);
 return Array.from({length:10},(_,i)=>{const s=new T.Group();s.position.set((i-4.5)*.108,Math.sin(i*2.3)*.012,0);
  s.rotation.z=Math.sin(i*4.1)*.10;g.add(s);
  for(const [m,w,h,z] of [[edge,.046,.232,0],[white,.030,.215,.006]]){
   const o=new T.Mesh(new T.CapsuleGeometry(w/2,h-w,3,8),m);o.scale.z=.25;o.position.z=z;s.add(o)}return s})}
export function installDebug(app){
 let phase='wait',since=0,built=null,knockAt=-1,knocked=0,knocks=0,seenChalk=false,point=[0,0],lifted=0;
 const slips={},told={},log=window.supperLog=[],t0=performance.now(),note=(...a)=>log.push([Math.round((performance.now()-t0)/1000),...a]);
 window.supperApp=app;window.supperClose=CLOSE;
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const make=(cls,parent=app.host)=>{const e=document.createElement('p');e.className='sup '+cls;e.setAttribute('role','status');e.hidden=true;parent.append(e);return e};
 const dark=document.createElement('div');dark.className='sup-dark';dark.append(document.createElement('span'));document.body.append(dark);
 let card,knock;const rtl=()=>app.state.settings.locale==='ar',w=()=>WORDS[rtl()?'ar':'en'];
 const say=(el,text)=>{const show=Boolean(text);el.hidden=!show;if(show&&el.textContent!==text){el.textContent=text;el.dir=rtl()?'rtl':'ltr'}};
 const go=p=>{phase=p;since=performance.now();note('phase',p)};
 const room=id=>app.state.dolls.find(d=>d.id===id).room;
 const V=new T.Vector3(),screen=(x,y,z)=>{V.set(x,y,z);built.house.localToWorld(V).project(app.world.camera);return [(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight]};
 // Is the finger on this patch of the house (two corners, in the house's own measures), give or take a few pixels?
 const on=(a,b,z,slop=12)=>{const [x1,y1]=screen(a[0],b[1],z),[x2,y2]=screen(b[0],a[1],z);
  return point[0]>Math.min(x1,x2)-slop&&point[0]<Math.max(x1,x2)+slop&&point[1]>Math.min(y1,y2)-slop&&point[1]<Math.max(y1,y2)+slop};
 let held=null;window.supperNear=e=>{if(phase!=='place')return null;let best=null,far=46;
  for(const id of DOLLS){const p=app.world.project(id,.75);if(!p)continue;const d=Math.hypot(p.x-e.clientX,(p.y-e.clientY)*.7);if(d<far){far=d;best=id}}return best};
 window.supperStill=c=>{if(!built||app.host.dataset.focusRoom)return false;c.enabled=false;held=c;return true};
 for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>{point=[e.clientX,e.clientY];if(held){held.enabled=true;held=null}},true);
 function startKnock(){if(knockAt>=0)return;knocks++;knocked=0;knockAt=performance.now();say(knock,'');
  note('knock',knocks,DOLLS.map(room).join(' '))}
 function pick(d){
  if(!built||phase==='wait'||phase==='open')return true;note('touch',Object.keys(d).join('+'),Object.values(d)[0]?.id??Object.values(d)[0],...point.map(Math.round));app.audio?.wake?.();const focused=app.host.dataset.focusRoom;
  if(d.dollTo){const {id,room:to}=d.dollTo;if(phase!=='place')return true;
   app.state.dolls.find(x=>x.id===id).room=to;app.audio.effect('porcelain');note('move',id,to);return true}
  if(phase==='place'&&(focused==='parlor'||!focused)&&on([1.84+.05,1.22],[3.75,1.52],-1.47)){
   if(!focused&&!seenChalk){seenChalk=true;app.dispatch('focus-room','parlor');note('open','parlor')}else startKnock();return true}
  if((phase==='look'||phase==='place')&&focused==='kitchen'&&on([-3.6,.12],[-2.28,.95],.5)){
   if(phase==='place'){app.audio.effect('moon-bed');note('cloth-early');return true}
   app.world.closeTo('supper-table');lifted=performance.now();app.audio.effect('moon-bed');go('under');return true}
  if(d.doll&&phase==='place'){told[d.doll]=performance.now();app.audio.effect('search-dust');app.world?.greet?.(d.doll);note('doll',d.doll);return true}
  if(phase==='under'||phase==='door'||phase==='end'){built.touched=performance.now();return true}
  if(phase==='look'&&focused==='kitchen'){built.stir=performance.now();app.audio.effect('search-dust');note('cloth-stirs');return true}
  const to=d.roomTap||(!focused&&ROOMS.find(r=>on([r.x-2.2,r.y+.1],[r.x+2.2,r.y+2.9],.9,0))?.id);
  if(to){if(to==='parlor')seenChalk=true;app.dispatch('focus-room',to);note('open',to)}else note('nothing',focused||'house',Object.keys(d)[0]);
  return true}
 // What each doll remembered stays written under the house, with her name.
 function lay(){const s=slips.all??=make('sup-slip'),lines=DOLLS.filter(id=>told[id]),key=phase==='place'?lines.join()+rtl():'';
  s.hidden=!lines.length||phase!=='place';if(s.hidden||s.dataset.key===key)return;s.dataset.key=key;s.dir=rtl()?'rtl':'ltr';
  s.replaceChildren(...lines.map(id=>{const l=document.createElement('span'),n=document.createElement('b');n.textContent=app.ui.t(id)+': ';l.append(n,w()[id]);return l}))}
 function build(house){const root=new T.Group();root.name='supper';root.userData.noBatch=true;house.add(root);
  const cloth=supperCloth(root),strokes=chalk(root);
  const steps=flourPrints(root,trailSteps([[-2.55,.78],[-1.0,1.12],[-.25,.35],[-.05,-.95]],.27)),doorway=createDoorway(root);
  const shades=ROOMS.filter(r=>r.id!=='kitchen').map(r=>{const o=new T.Mesh(new T.PlaneGeometry(4.62,3.02),
    new T.MeshBasicMaterial({color:0x0d0a18,transparent:true,opacity:0,depthWrite:false}));o.position.set(r.x,r.y+1.62,1.70);o.renderOrder=9;root.add(o);return o});
  return {house,root,...cloth,strokes,steps,shades,doorway}}
 function begin(){const s=app.state,m=s.mischief;s.introSeen=true;s.settings.paused=false;
  s.clock=130;s.dayTime=130;s.elapsed+=1;Object.assign(m,{item:'',spot:'',lastDay:s.day,due:false});
  for(const id of DOLLS)Object.assign(s.dolls.find(d=>d.id===id),{room:START[id],action:'idle'});
  if(app.idle)app.idle.tick=()=>{};app.ui.toast=()=>{};app.dispatch('camera');go('open')}
 function frame(now){requestAnimationFrame(frame);if(!app.session.entered||!app.world)return;
  if(!built){const house=app.world.scene.getObjectByName('sewing-ceiling-cutaway')?.parent;if(!house)return;
   built=build(house);card=make('sup-card');knock=make('sup-knock');begin()}
  const s=app.state,t=(now-since)/1000,b=built,close=phase==='under'||phase==='door'||phase==='end';
  s.clock=Math.min(s.clock,150);s.mischief.lastDay=s.day;
  if(phase==='open'){dark.firstChild.textContent=w().open;dark.dir=rtl()?'rtl':'ltr';dark.style.pointerEvents=t<6.5?'auto':'none';
   dark.style.opacity=t<6.5?1:Math.max(0,1-(t-6.5)/.9);if(t>7.4)go('place')}
  if(knockAt>=0){const k=(now-knockAt)/360;
   while(knocked<10&&k>=knocked){app.audio.introCue?.({kind:'wood',volume:.05});knocked++;
    say(knock,Array.from({length:knocked},(_,i)=>app.ui.n?.(i+1)??new Intl.NumberFormat(rtl()?'ar-EG':'en').format(i+1)).join('  '))}
   b.strokes.forEach((o,i)=>{const p=k-i;o.scale.setScalar(p>0&&p<1.4?1+.42*Math.sin(Math.PI*p/1.4):1)});
   if(k>11.5){knockAt=-1;say(knock,'');const right=DOLLS.every(id=>room(id)===RIGHT[id]);note('answer',right);
    if(right){app.dispatch('camera');b.steps.visible=true;go('look')}
    else{const rooms=new Set(DOLLS.map(room));say(knock,w()[rooms.size<3?'shared':'still']);b.sayUntil=now+5200}}}
  if(b.sayUntil&&now>b.sayUntil){b.sayUntil=0;say(knock,'')}
  if(phase==='look'&&b.stir){const q=(now-b.stir)/900;b.front.fold(q<1?.10*Math.sin(Math.PI*q):0);if(q>=1)b.stir=0}
  window.supperLook=phase==='look'||close?LOOK:null;
  const sink=phase==='look'?ease((t-1.2)/2.6):close?1:0;b.shades.forEach((o,i)=>{ // at the door the sitting room's own lamp is what one sees by
   const k=o.position.y<3&&(phase==='door'||phase==='end')?1-ease(t/.8):1;o.material.opacity=.66*sink*k;o.visible=o.material.opacity>0});
  b.steam.update(s.elapsed,b.under.visible,false);
  if(phase==='under'){b.under.visible=t>.7;b.front.fold(ease((t-.7)/1.7));if(t>20||(t>3.5&&b.touched>since+3500)){app.world.closeTo('supper-door');go('door')}}
  else if(phase==='door'){ // the latch lifts, the door opens a little, and stays so until the player has seen it
   if(!b.lifts&&(t>7||(t>1.8&&b.touched>since+1800)))b.lifts=now;const k=b.lifts?(now-b.lifts)/1000:-1;
   b.lift=k<0?0:ease(k/.8);b.open=k<1.1?0:ease((k-1.1)/2.6);
   if(k>0&&!b.up){b.up=true;app.audio.effect('mint-tin')}if(k>1.1&&!b.creak){b.creak=true;app.audio.introCue?.({kind:'wood',volume:.03})}
   if(k>16||(k>5.5&&b.touched>b.lifts+5500))go('end')}
  else if(phase==='end'){dark.firstChild.textContent=w().end;dark.style.opacity=Math.min(1,t/1.2)}
  if(b.doorway.pane.visible=close)b.doorway.draw(app.world.renderer,app.world.camera,{open:b.open??0,lift:b.lift??0});
  say(card,phase==='place'?w().card:phase==='look'&&t>5.5&&!app.host.dataset.focusRoom?w().look:'');lay()}
 app.supper={pick};window.supperState=()=>({phase,knocks,rooms:DOLLS.map(room),focus:app.host.dataset.focusRoom,
  at:{chalk:screen(2.8,1.37,-1.47),table:screen(-2.93,.45,.53)},dolls:Object.fromEntries(DOLLS.map(id=>[id,app.world.project(id,.7)]))});
 requestAnimationFrame(frame);
}
