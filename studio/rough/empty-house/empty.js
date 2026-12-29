// ROUGH, for a test only: an empty house and Lina (studio/design/2026-12-30-empty-house.md). build.mjs puts this in place
// of the empty debug seam of a test build; nothing in src/ knows of it, so no player's copy can hold it.
import * as T from 'three';
import {ROOMS,TEA_TABLE} from '../../../src/content.js';
import {box,ball,cylinder,ring,line,cup,glaze,palette as P} from '../../../src/render/primitives.js';
import {stove} from '../../../src/render/kitchen-fronts.js';
import {doily} from '../../../src/render/fabric-shapes.js';
import {softTexture,craftMaterial} from '../../../src/render/textiles.js';
import {createKettleSteam} from '../../../src/render/kettle-steam.js';
import {compactStatic} from '../../../src/render/batching.js';
import {handmade} from '../../../src/render/surface-noise.js';

const K=ROOMS.find(r=>r.id==='kitchen'),N=ROOMS.find(r=>r.id==='parlor');
export const PRICE={oven:18,pot:10,set:32},COINS={start:30,warm:10,tiles:20,tea:20,again:10},ROOM_PRICE=40;
const WORDS={
 en:{first:'Lina loves making tea. We need to buy an oven, a teapot and a tea set.',light:'Tap the oven to light it.',
  boil:'The water is boiling. Tap the table to pour the tea.',gives:'Lina gives you {n}.',ask:'Tap Lina to ask her.',
  short:'This costs {p}. You have {n}.',glaze:'Pick a colour for the oven.',later:'This room opens later.',
  open:'The sitting room is open, and yours to furnish. This trial ends here.',
  h:{oven:'An oven first. Then I can boil water.',cold:'The oven is still cold.',pot:'I need a teapot for the oven.',
   wall:'This wall was painted once. The old signs show when it is warm.',move:'The oven warms only the wall behind it. It can be pushed along.',
   tiles:'I know those signs. They are on the tiles below.',set:'Now we can buy the tea set.',put:'The teapot belongs on the oven.',heat:'The water is not hot yet.',more:'I could make another tea.'}},
 ar:{first:'تحبّ لينا إعداد الشاي. نحتاج إلى شراء فرن وإبريق وطقم شاي.',light:'انقر على الفرن لإشعاله.',
  boil:'الماء يغلي. انقر على الطاولة لصبّ الشاي.',gives:'أعطتك لينا {n}.',ask:'انقر على لينا لتسألها.',
  short:'الثمن {p}، ومعك {n}.',glaze:'اختر لونًا للفرن.',later:'تُفتح هذه الغرفة لاحقًا.',
  open:'فُتحت غرفة الجلوس، ولك أن تؤثّثها. هنا تنتهي هذه النسخة التجريبية.',
  h:{oven:'الفرن أولًا، ثم أغلي الماء.',cold:'ما زال الفرن باردًا.',pot:'أحتاج إلى إبريق أضعه على الفرن.',
   wall:'كان على هذا الجدار رسم قديم، ويظهر حين يدفأ.',move:'لا يدفئ الفرن إلا الجدار الذي خلفه، ويمكن دفعه إلى الجانبين.',
   tiles:'أعرف هذه الرسوم. إنها على البلاط في الأسفل.',set:'نستطيع الآن شراء طقم الشاي.',put:'مكان الإبريق على الفرن.',heat:'لم يسخن الماء بعد.',more:'يمكنني أن أعدّ شايًا آخر.'}}};
const css=`.own{position:fixed;z-index:4;inset-inline:16px;bottom:max(118px,calc(env(safe-area-inset-bottom) + 104px));max-width:350px;margin:0 auto;
 padding:10px 14px;box-sizing:border-box;background:#fff4e2f2;color:#4a3340;border-radius:12px;text-align:center;text-wrap:balance;pointer-events:none;
 font:17px/1.4 Georgia,"Times New Roman",serif;transition:opacity .4s}.own[dir=rtl]{font-family:Tahoma,Arial,sans-serif}.own[hidden]{display:none}.own b{font-weight:600}
 #app #ui :is(.objective,.house-status,.time-tools,.camera-tools,.porter-bell,.brand,.visitor-hint,.resident-label,.resident-name,.scene-caption,.mobile-hint,.desktop-hint,#toast,.ring-key:not([data-key=house])){display:none!important}`;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const ENAMEL=0xe9d9c0,GLAZES=[{id:'cream',c:0xe9d9c0},{id:'sage',c:0x7f9f8c},{id:'indigo',c:0x46648a},{id:'pomegranate',c:0x9c3f41}];
const FLOOR=.102,BOX={x:[-2.12,2.12],z:1.40,top:.34},SPOTS={oven:.45,pot:-.55,set:-1.55,dish:1.62},MINI={oven:.44,pot:1,set:.62};
const WALL=-1.10,HOB=1.055,TOP=.752; // where the oven stands, the height of its rings, the height of the table

// The signs, one drawing each for the wall and for the tile: moon, leaf, baklava diamond, eight-point star, cypress.
const poly=(points)=>{const s=new T.Shape();points.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));s.closePath();return s};
const wave=(n,f)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2+Math.PI/2,r=f(a,i);return [Math.cos(a)*r,Math.sin(a)*r]});
const diamond=r=>[[0,r],[r*.72,0],[0,-r],[-r*.72,0]];
const SIGNS={
 moon(){const s=new T.Shape();s.absarc(0,0,.47,Math.PI*.28,Math.PI*1.72,false);s.absarc(.22,0,.36,Math.PI*1.62,Math.PI*.38,true);s.closePath();return [s]},
 leaf(){const half=k=>{const s=new T.Shape();s.moveTo(k*.025,-.36);s.quadraticCurveTo(k*.46,-.02,k*.025,.5);s.closePath();return s};return [half(1),half(-1),poly([[-.025,-.34],[.025,-.34],[.025,-.52],[-.025,-.52]])]},
 baklava(){const s=poly(diamond(.5)),h=new T.Path();diamond(.34).reverse().forEach(([x,y],i)=>h[i?'lineTo':'moveTo'](x,y));h.closePath();s.holes.push(h);return [s,poly(diamond(.2))]},
 star(){return [poly(wave(16,(a,i)=>i%2?.30:.5))]},
 cypress(){const s=new T.Shape();s.moveTo(0,.52);s.quadraticCurveTo(.27,-.05,.15,-.34);s.lineTo(-.15,-.34);s.quadraticCurveTo(-.27,-.05,0,.52);return [s,poly([[-.03,-.34],[.03,-.34],[.03,-.5],[-.03,-.5]])]}};
export const RIGHT=['moon','leaf','baklava'];
const PANELS=['leaf','star','baklava','cypress','moon'],PAINTED=[['moon',-.20],['baklava',.36],['leaf',.92]],WALL_Y=1.52,HEAT=.27;
const sign=(id,material,size)=>{const m=new T.Mesh(new T.ShapeGeometry(SIGNS[id](),20),material);m.scale.setScalar(size);return m};

function card(w,h,mine=false){const c=document.createElement('canvas');c.width=Math.round(w*400);c.height=Math.round(h*400);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.95}));let was='';
 mesh.userData.write=text=>{if(text===was)return;was=text;const x=c.getContext('2d'),H=c.height,W=c.width,r=H*.27;x.fillStyle=mine?'#4b2f31':'#f3e6cb';x.fillRect(0,0,W,H);x.strokeStyle='#b99a6b';x.lineWidth=H*.03;x.strokeRect(H*.06,H*.06,W-H*.12,H-H*.12);
  x.font=`600 ${H*.70}px Georgia,Tahoma,serif`;x.textBaseline='middle';x.textAlign='left';x.direction='ltr';const wide=x.measureText(text).width,gap=H*.16,from=(W-wide-gap-2*r)/2;
  x.fillStyle=mine?'#f6dfae':'#4a3340';x.fillText(text,from+2*r+gap,H*.55);x.beginPath();x.arc(from+r,H/2,r,0,7);x.fillStyle='#c4923f';x.fill();x.lineWidth=H*.035;x.strokeStyle='#8a5f22';x.stroke();x.beginPath();x.arc(from+r,H/2,r*.66,0,7);x.stroke();map.needsUpdate=true};return mesh}
function finish(g){compactStatic(g);handmade(g);return g}
function buildOven(){const g=new T.Group(),i=new T.Group();i.position.set(-1.25,0,-WALL);g.add(i);stove(i);
 const enamel=glaze(ENAMEL).clone();enamel.color.set(ENAMEL);const pane=new T.MeshStandardMaterial({color:0x2f2a33,roughness:.4,emissive:0xff7a26,emissiveIntensity:0});
 i.traverse(o=>{if(!o.isMesh)return;const h=o.material.color?.getHex();if(h===ENAMEL)o.material=enamel;else if(h===0x2f2a33)o.material=pane});
 return Object.assign(finish(g),{enamel,pane})}
function buildPot(house){const g=house.getObjectByName('tea-aiming-pot').clone(true),out=[];g.traverse(o=>{if(o.name.startsWith('tea-hit')||o.name==='tea-spout-anchor')out.push(o)});out.forEach(o=>o.removeFromParent());
 g.position.set(0,.15,0);g.rotation.set(0,0,0);g.scale.setScalar(1.12);const r=new T.Group();r.add(g);return r}
function buildSet(){const g=new T.Group();box(g,0,.70,0,1.12,.10,.75,P.wood,true);for(const x of [-.41,.41])for(const z of [-.25,.26])box(g,x,.34,z,.06,.70,.06,P.wood);
 box(g,0,.758,0,.34,.014,.73,0xe3b6bc);finish(g);const cups=new T.Group();cup(cups,-.24,.77,0);cup(cups,.24,.77,.03,0xa3c3b0);cylinder(cups,.0,.775,.03,.12,.015,P.cream);ball(cups,0,.807,.03,.06,.026,.06,0xb98d65);
 compactStatic(cups);doily(cups,0,.773,0,.69);handmade(cups);g.add(cups);g.userData.cups=cups;return g}

export function installDebug(app){
 const log=window.ownLog=[],t0=performance.now(),note=(...a)=>log.push([Math.round((performance.now()-t0)/1000),...a]);window.ownApp=app;
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const S={coins:COINS.start,shown:COINS.start,own:{},lit:false,litAt:0,warm:false,found:new Set(),down:new Set(),solved:false,wrong:0,teas:0,served:false,boilAt:0,colour:'cream',glazed:0,room:false,since:0,lina:1.05,end:false};
 let b=null,held=null,slip,hint='',hintUntil=0,who='',settled=0,began=false;globalThis.ownLamp={kitchen:1,parlor:.02,studio:.02,bedroom:.02};
 const mark=()=>{globalThis.ownMark=(globalThis.ownMark??0)+1},ray=new T.Raycaster(),V=new T.Vector3(),plane=new T.Plane();
 const rtl=()=>app.state.settings.locale==='ar',w=()=>WORDS[rtl()?'ar':'en'],n=v=>app.ui.n?.(v)??String(v);
 const coins=v=>rtl()?`${n(v)} ${v>2&&v<11?'قطع نقدية':'قطعة نقدية'}`:`${v} ${v===1?'coin':'coins'}`,fill=(t,o)=>t.replace(/\{(\w)\}/g,(_,k)=>coins(o[k]));
 const canvas=()=>app.world.renderer.domElement,pouring=()=>Boolean(app.state.activities.active);
 const here=()=>b&&began&&app.host.dataset.focusRoom==='kitchen'&&!pouring()&&!app.panelOpen&&!app.manualPause;
 const aim=(x,y)=>{const r=canvas().getBoundingClientRect();ray.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),app.world.camera);return ray};
 const screen=(x,y,z,room=K)=>{const r=canvas().getBoundingClientRect();V.set(room.x+x,room.y+y,z);b.house.localToWorld(V).project(app.world.camera);return [r.left+(V.x+1)/2*r.width,r.top+(1-V.y)/2*r.height]};
 const cut=(x,y,normal,at)=>{plane.set(normal,-at);const p=aim(x,y).ray.intersectPlane(plane,V);return p?[V.x-b.house.position.x-K.x,V.y-b.house.position.y,V.z-b.house.position.z]:null};
 const onFloor=(x,y,h=FLOOR)=>cut(x,y,new T.Vector3(0,1,0),b.house.position.y+h),onWall=(x,y,z)=>cut(x,y,new T.Vector3(0,0,1),b.house.position.z+z);
 const sound=k=>app.audio?.effect?.(k),knock=v=>app.audio?.introCue?.({kind:'wood',volume:v}),chime=(...f)=>f.forEach((q,i)=>app.audio?.introCue?.({kind:'pluck',frequency:q,length:1.1,volume:.045},i*.14));
 const say=(text,ms=5200,name='')=>{hint=text;who=name;hintUntil=performance.now()+ms};
 const did=()=>{S.since=performance.now()};
 // Coins are things: they hop from where they were earned into the dish, and out of it to what is paid for.
 function hop(from,to,count,sign){const shown=Math.min(count,14);for(let i=0;i<shown;i++)b.hops.push({from,to,at:performance.now()+i*70,worth:sign*(Math.floor(count*(i+1)/shown)-Math.floor(count*i/shown)),spin:i*1.7})}
 const dishAt=()=>[SPOTS.dish,BOX.top+.12,BOX.z];
 function earn(v,from,why){S.coins+=v;hop(from,dishAt(),v,1);note('earn',why,v,'now '+S.coins);did()}
 function pay(v,to,why){S.coins-=v;hop(dishAt(),to,v,-1);note('pay',why,v,'left '+S.coins);did()}
 const thing=id=>b.things[id];
 function buy(id){const t=thing(id);if(S.own[id])return false;if(S.coins<PRICE[id]){say(fill(w().short,{p:PRICE[id],n:S.coins}),4200);t.shake=performance.now();knock(.014);note('cannot',id,S.coins);return false}
  S.own[id]=true;pay(PRICE[id],[SPOTS[id],BOX.top+.2,BOX.z],id);hintUntil=0;t.card.visible=false;Object.assign(t,home(id));t.fly={at:performance.now(),x:t.px,y:t.py,z:t.pz,s:t.ps};chime(392,494);
  if(id==='oven')S.lina=-.78;if(id==='set')S.lina=.35;return true}
 function home(id){if(id==='oven')return {x:PAINTED[1][1],y:0,z:WALL};if(id==='set')return {x:-.53,y:0,z:.10};
  return S.own.oven?burner(-.23,.19):{on:'floor',...clearFloor(-1.0,.2)}}
 const burner=(dx,dz)=>({on:'oven',dx:dx<0?-.23:.23,dz:dz<0?-.22:.19,x:0,y:HOB,z:0});
 const clearFloor=(x,z)=>{x=clamp(x,-2.0,2.0);z=clamp(z,-.42,.52);const t=S.own.set&&thing('set');if(t&&Math.abs(x-t.x)<.78&&Math.abs(z-t.z)<.60)x=t.x+(x<t.x?-1:1)*(t.x*(x<t.x?-1:1)>1?-.8:.8);return {x,y:FLOOR,z}};
 // Where the pot goes under a finger: a ring of the oven, the table, or the floor.
 function potSpot(x,y){const o=thing('oven'),s=thing('set');
  if(S.own.oven){const p=onFloor(x,y,HOB);if(p&&Math.abs(p[0]-o.x)<.55&&Math.abs(p[2]-WALL)<.62)return burner(p[0]-o.x,p[2]-WALL)}
  if(S.own.set){const p=onFloor(x,y,TOP);if(p&&Math.abs(p[0]-s.x)<.62&&Math.abs(p[2]-s.z)<.46)return {on:'set',dx:clamp(p[0]-s.x,-.40,.40),dz:clamp(p[2]-s.z,-.20,.20),x:0,y:TOP,z:0}}
  const p=onFloor(x,y);return p?{on:'floor',...clearFloor(p[0],p[2])}:null}
 function follow(){const t=held.t,[x,y]=held.point;
  if(t.id==='oven'){const p=onWall(x,y,-.68);if(p)t.x=clamp(p[0]+held.off[0],-1.78,1.62)}
  else if(t.id==='set'){const p=onFloor(x,y);if(p){t.x=clamp(p[0]+held.off[0],-1.66,1.66);t.z=clamp(p[2]+held.off[1],-.20,.62)}}
  else{const s=potSpot(x,y);if(s)Object.assign(t,s)}}
 function grab(t,x,y){held.t=t;held.drag=true;const p=t.id==='oven'?onWall(held.x,held.y,-.68):onFloor(held.x,held.y);held.off=t.id==='pot'||!p||held.fresh?[0,0]:[t.x-p[0],t.z-p[2]];sound('search-dust');globalThis.ownHeld=[t.g];mark();held.point=[x,y]}
 function touched(x,y){const T_=Object.values(b.things),hit=aim(x,y).intersectObjects(T_.map(t=>t.g),true)[0];
  if(hit)for(let o=hit.object;o;o=o.parent){const t=T_.find(q=>q.g===o);if(t)return t}
  let best=null,far=26;for(const t of T_)for(const h of [.25,.7]){const p=screen(t.px,t.py+t.tall*t.ps*h,t.pz),d=Math.hypot(p[0]-x,p[1]-y);if(d<far){far=d;best=t}}return best}
 const panelAt=(x,y)=>{const p=onWall(x,y,-1.54);if(!p||p[1]<.20||p[1]>.78)return null;const t=b.tiles.find(q=>Math.abs(q.x-p[0])<.34);return t&&!(S.own.oven&&Math.abs(t.x-thing('oven').x)<.36)?t:null};
 function press(t){if(S.solved){knock(.010);return}did();note('tile',t.id,S.down.has(t.id)?'up':'down');sound('mint-tin');if(S.down.has(t.id)){S.down.delete(t.id);return}
  S.down.add(t.id);if(S.down.size<3)return;
  if(RIGHT.every(id=>S.down.has(id))){S.solved=true;b.solvedAt=performance.now();chime(392,494,587,784);b.tiles.filter(q=>RIGHT.includes(q.id)).forEach((q,i)=>setTimeout(()=>{const v=i===2?6:7;S.coins+=v;hop([q.x,.5,-1.5],dishAt(),v,1);if(i===2)note('earn','tiles',COINS.tiles,'now '+S.coins)},260+i*160))}
  else{S.wrong++;note('wrong',[...S.down].join('+'));setTimeout(()=>{S.down.clear();knock(.022)},650)}}
 const boiling=()=>S.boilAt&&performance.now()-S.boilAt>3500;
 function pour(){const t=thing('set');if(!boiling()){sound('porcelain');return ask()}
  TEA_TABLE.x=t.x;TEA_TABLE.z=t.z;b.tea.position.set(K.x+t.x,K.y+TEA_TABLE.y,t.z);hintUntil=0;note('pour',S.teas+1);did();S.served=false;app.dispatch('begin-activity','tea')}
 function advice(){const h=w().h;if(!S.own.oven)return h.oven;if(!S.lit)return h.cold;if(!S.solved&&S.found.size===0)return h.wall;
  if(!S.solved&&S.found.size<3)return b.asked++%2?h.wall:h.move;if(!S.solved)return h.tiles;if(!S.own.pot)return h.pot;if(!S.own.set)return h.set;
  if(thing('pot').on!=='oven')return h.put;if(!boiling())return h.heat;return h.more}
 function ask(){app.world.greet?.('lina');say(advice(),6500,app.ui.t('lina'));note('lina',advice());did()}
 function tap(t){const id=t.id;note('tap',id,S.own[id]?'':'in the box');if(!S.own[id])return void buy(id);did();
  if(id==='oven'){S.lit=!S.lit;S.litAt=performance.now();sound('mint-tin');hintUntil=0;
   if(S.lit&&!S.warm){S.warm=true;setTimeout(()=>{app.world.greet?.('lina');earn(COINS.warm,[S.lina,1.0,.9],'warm');say(fill(w().gives,{n:COINS.warm}),4200)},1500)}}
  else if(id==='pot'){t.shake=performance.now();sound('mint-tin')}
  else pour()}
 function dip(o){note('glaze',o.id);did();S.glazed++;S.colour=o.id;b.glazeAt=performance.now();b.glazeFrom=thing('oven').g.enamel.color.clone();o.nod=performance.now();sound('search-dust');chime(440);hintUntil=0}
 const stop=e=>{e.stopImmediatePropagation();e.preventDefault()};
 addEventListener('pointerdown',e=>{if(!here()||e.target!==canvas())return;if(held){if(e.pointerId!==held.id)stop(e);return}app.audio?.wake?.();const {clientX:x,clientY:y}=e;
  const front=onFloor(x,y,BOX.top),bowl=b.bowls.find(o=>{const p=screen(o.x,BOX.top+.1,BOX.z);return o.g.visible&&Math.hypot(p[0]-x,p[1]-y)<24});
  const her=app.world.project?.('lina',.8),lina=!bowl&&app.world.dollAt?.(x,y)&&(!her||Math.abs(her.x-x)<(panelAt(x,y)?9:20)),t=bowl?null:touched(x,y),tile=bowl||t?null:panelAt(x,y);
  if(lina&&!(t&&!S.own[t.id])&&(!t||t.pz<.8))return;
  const p=screen(...dishAt()),dish=!bowl&&!t&&Math.hypot(p[0]-x,p[1]-y)<30,card=!t&&!bowl&&!dish&&front&&Math.abs(front[2]-BOX.z)<.7?Object.values(b.things).find(q=>!S.own[q.id]&&Math.abs(SPOTS[q.id]-front[0])<.45):null;
  if(!bowl&&!t&&!tile&&!dish&&!card)return;held={id:e.pointerId,x,y,bowl,t:t??card,tile,dish,drag:false};stop(e)},true);
 addEventListener('pointermove',e=>{if(!held||e.pointerId!==held.id)return;stop(e);if(!held.t)return;const {clientX:x,clientY:y}=e;
  if(!held.drag&&!held.no&&Math.hypot(x-held.x,y-held.y)>9){if(!S.own[held.t.id]){if(!buy(held.t.id)){held.no=true;return}held.fresh=true;held.t.fly=null}grab(held.t,x,y)}
  if(held.drag)held.point=[x,y]},true);
 const up=e=>{if(!held||e.pointerId!==held.id)return;stop(e);const h=held;
  if(h.drag){follow();held=null;globalThis.ownHeld=null;settled=performance.now()+280;h.t.moves=(h.t.moves??0)+1;knock(h.t.id==='pot'?.012:.026);did();note('move',h.t.id,h.t.on??'',h.t.x.toFixed(2),h.t.z.toFixed(2),'time '+h.t.moves);return}
  held=null;if(e.type!=='pointerup'||h.no)return;if(h.bowl)dip(h.bowl);else if(h.tile)press(h.tile);else if(h.dish){b.dishAt=performance.now();sound('mint-tin');note('dish')}else if(h.t)tap(h.t)};
 addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);let point=[0,0];addEventListener('pointerup',e=>{point=[e.clientX,e.clientY]},true);
 // The next room: its price hangs on it. Paid, its lamp goes on.
 function nextRoom(){if(S.room){app.dispatch('focus-room','parlor');return}note('door',S.coins);if(S.coins<ROOM_PRICE){b.signAt=performance.now();knock(.02);say(fill(w().short,{p:ROOM_PRICE,n:S.coins}),5200);return}
  S.room=true;pay(ROOM_PRICE,[N.x-K.x,1.5,1.7],'room');b.roomAt=performance.now()+900;chime(392,494,587,784);setTimeout(()=>app.dispatch('focus-room','parlor'),900);setTimeout(()=>{S.end=true;note('end')},3600)}
 app.rough={pick(d){if(!b||!began||pouring())return;const focused=app.host.dataset.focusRoom,to=d.roomTap??(!focused&&(d.dollTo?.room??d.roomTouch));app.audio?.wake?.();
  if(d.doll)return focused?ask():void app.dispatch('focus-room','kitchen');if(d.dollTo)return;
  if(to==='parlor')return nextRoom();if(to==='kitchen'){note('open','kitchen');return void app.dispatch('focus-room','kitchen')}
  if(to){say(w().later,3200);knock(.02);note('later',to);return}
  if(focused!=='kitchen')return;const p=onWall(...point,-1.6);if(!p)return;note('touch',p.slice(0,2).map(v=>+v.toFixed(1)).join(' '));
  if(p[1]>1.1&&Math.abs(p[0]+1.45)<.95){sound('moon-bed');app.world.stirCurtain?.(app.state.elapsed)}
  else knock(p[1]>.15?.016:.009)}};
 globalThis.ownAside=(room,x)=>{if(room!=='kitchen'||!b)return x;let at=S.lina+(x-.80)*.35;const t=S.own.set&&thing('set');if(t&&Math.abs(at-t.x)<.88){const side=[t.x-.88,t.x+.88].filter(v=>Math.abs(v)<1.75).sort((p,q)=>Math.abs(p-at)-Math.abs(q-at));at=side[0]??at}return clamp(at,-1.75,1.75)};
 function build(house){const root=new T.Group();root.name='empty-house';root.position.set(K.x,K.y,0);root.userData.noBatch=true;house.add(root);
  const wood=craftMaterial(0x7c5140,'wood'),stall=new T.Group();stall.userData.noBatch=true;root.add(stall);const mid=(BOX.x[0]+BOX.x[1])/2,wide=BOX.x[1]-BOX.x[0];
  box(stall,mid,FLOOR+.12,BOX.z,wide,.20,.44,wood,true);box(stall,mid,BOX.top-.012,BOX.z,wide+.04,.03,.50,craftMaterial(0x8f5f43,'wood'),true);finish(stall);
  const dish=new T.Mesh(new T.LatheGeometry([[.05,0],[.20,.012],[.27,.05],[.30,.085],[.285,.088],[.25,.056],[.02,.03]].map(p=>new T.Vector2(...p)),40),new T.MeshStandardMaterial({color:0xb9853f,metalness:.7,roughness:.36,side:T.DoubleSide}));
  dish.position.set(SPOTS.dish,BOX.top,BOX.z);dish.castShadow=dish.receiveShadow=true;root.add(dish);
  const gold=new T.MeshStandardMaterial({color:0xe0ab4a,metalness:.62,roughness:.34}),disc=new T.CylinderGeometry(.062,.062,.017,20);
  const heap=new T.InstancedMesh(disc,gold,90);heap.castShadow=heap.receiveShadow=true;heap.frustumCulled=false;root.add(heap);const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
  for(let i=0;i<90;i++){const layer=Math.floor(i/8),k=i%8,a=k*.785+layer*.52,r=(k?.115:.0)*(1-layer*.05)+((i*37)%7)*.004;e.set(((i*13)%5-2)*.05,a,((i*29)%5-2)*.05);
   m.compose(new T.Vector3(SPOTS.dish+Math.cos(a)*r*1.25,BOX.top+.045+layer*.019,BOX.z+Math.sin(a)*r*1.2),q.setFromEuler(e),new T.Vector3(1,1,1));heap.setMatrixAt(i,m)}
  const flying=Array.from({length:18},()=>{const o=new T.Mesh(disc,gold);o.visible=false;o.castShadow=true;root.add(o);return o});
  const total=card(.74,.30,true);total.position.set(SPOTS.dish,FLOOR+.115,BOX.z+.232);root.add(total);
  const make=(id,g,tall)=>{g.name='own-'+id;g.userData.noBatch=true;root.add(g);const c=card(.62,.27);c.position.set(SPOTS[id],FLOOR+.115,BOX.z+.232);root.add(c);
   return {id,g,tall,card:c,x:SPOTS[id],y:BOX.top,z:BOX.z,px:SPOTS[id],py:BOX.top,pz:BOX.z,ps:MINI[id],up:0}};
  const things={oven:make('oven',buildOven(),1.1),pot:make('pot',buildPot(house),.42),set:make('set',buildSet(),.9)};
  const glow=new T.Mesh(new T.PlaneGeometry(1.9,1.2),new T.MeshBasicMaterial({map:softTexture(),color:0xff9a4a,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));glow.rotation.x=-Math.PI/2;glow.renderOrder=3;root.add(glow);
  const warm=new T.Mesh(new T.PlaneGeometry(1.7,1.9),glow.material.clone());warm.renderOrder=3;root.add(warm); // the heat on the wall behind it
  const steam=createKettleSteam(root);steam.root.scale.setScalar(.8);
  const paint=()=>new T.MeshStandardMaterial({color:0x7d4630,roughness:1,transparent:true,opacity:0,depthWrite:false});
  const marks=PAINTED.map(([id,x])=>{const o=sign(id,paint(),.40);o.position.set(x,WALL_Y,-1.645);o.renderOrder=4;o.receiveShadow=true;root.add(o);return {id,x,o,k:0}});
  const tiles=PANELS.map((id,i)=>{const g=new T.Group(),x=-1.94+i*.77;g.position.set(x,.475,-1.548);root.add(g);const base=glaze(0xeadfc6).clone();base.color.set(0xeadfc6);
   const slab=new T.Mesh(new T.BoxGeometry(.47,.41,.036),base);slab.castShadow=slab.receiveShadow=true;g.add(slab);const s=sign(id,new T.MeshStandardMaterial({color:[0x3f6072,0x8c4a3c][i%2],roughness:.6}),.33);s.position.z=.0195;g.add(s);return {id,x,g,base,k:0}});
  const bowls=GLAZES.map((c,i)=>{const g=new T.Group();g.position.set(-1.72+i*.62,BOX.top,BOX.z);g.visible=false;root.add(g);const pot=new T.Mesh(new T.LatheGeometry([[.05,0],[.13,.01],[.17,.07],[.165,.13],[.15,.13],[.145,.075],[.02,.05]].map(p=>new T.Vector2(...p)),30),craftMaterial(0xb9805d,'fabric').clone());pot.material.side=T.DoubleSide;
   const wet=new T.Mesh(new T.CircleGeometry(.148,30),glaze(c.c));wet.rotation.x=-Math.PI/2;wet.position.y=.105;pot.castShadow=true;g.add(pot,wet);return {...c,g,x:g.position.x}});
  const veils=ROOMS.filter(r=>r.id!=='kitchen').map(r=>{const o=new T.Mesh(new T.PlaneGeometry(4.62,3.02),new T.MeshBasicMaterial({color:0x1c1524,transparent:true,opacity:.74,depthWrite:false}));o.position.set(r.x-K.x,r.y+1.62,1.68);o.renderOrder=9;root.add(o);return {id:r.id,o}});
  const board=new T.Group();board.position.set(N.x-K.x,1.75,1.80);root.add(board);const face=card(1.5,.66);face.position.z=.03;face.material.transparent=true;face.renderOrder=10;const back=new T.Mesh(new T.BoxGeometry(1.62,.78,.05),craftMaterial(0x8f5f43,'wood').clone());back.material.transparent=true;back.renderOrder=10;
  for(const s of [-1,1]){const cord=new T.Mesh(new T.CylinderGeometry(.012,.012,.95,6),new T.MeshStandardMaterial({color:0xc4a36c,transparent:true}));cord.position.set(s*.6,.84,0);cord.renderOrder=10;board.add(cord)}board.add(back,face);
  let light;house.traverse(o=>{if(o.isPointLight&&o.userData.room==='parlor')light=o});
  return {house,root,things,heap,flying,total,glow,warm,steam,marks,tiles,bowls,veils,board,face,light,tea:house.getObjectByName('physical-tea-table'),hops:[],asked:0}}
 function begin(){const s=app.state;s.introSeen=true;s.settings.paused=false;s.cares=Math.max(1,s.cares);Object.assign(s.mischief,{item:'',spot:'',lastDay:s.day,due:false});if(app.idle)app.idle.tick=()=>{};
  for(const k of ['say','answer','tellNews','announce'])if(app[k])app[k]=()=>{};app.ui.toast=()=>{};app.dispatch('focus-room','kitchen');began=true;did();note('begin')}
 function moveThings(now,dt){const k=1-Math.exp(-dt*16);
  for(const t of Object.values(b.things)){const mine=held?.drag&&held.t===t,o=b.things[t.on];if(o&&(t.on==='oven'||t.on==='set')){t.x=o.px+t.dx;t.z=(t.on==='oven'?WALL:o.pz)+t.dz;t.y=o.py+(t.on==='oven'?HOB:TOP+.012)}
   const size=S.own[t.id]?1:MINI[t.id],up_=mine?(t.id==='oven'?.02:t.id==='set'?.10:.20):0;t.up+=(up_-t.up)*(1-Math.exp(-dt*16));
   if(t.fly){const f=(now-t.fly.at)/720,e=ease(f);t.px=t.fly.x+(t.x-t.fly.x)*e;t.py=t.fly.y+(t.y-t.fly.y)*e+Math.sin(Math.PI*clamp(f,0,1))*.55;t.pz=t.fly.z+(t.z-t.fly.z)*e;t.ps=t.fly.s+(size-t.fly.s)*e;if(f>=1){t.fly=null;knock(.03);settled=now+60}}
   else{const quick=t.on&&t.on!=='floor'&&!mine?1:k;t.px+=(t.x-t.px)*quick;t.py+=(t.y-t.py)*quick;t.pz+=(t.z-t.pz)*quick;t.ps+=(size-t.ps)*k}
   const shake=t.shake?Math.max(0,1-(now-t.shake)/500):0;t.g.position.set(t.px+Math.sin(now*.05)*.016*shake,t.py+t.up,t.pz);t.g.scale.setScalar(t.ps);t.g.rotation.z=Math.sin(now*.045)*.05*shake;
   t.card.userData.write(n(PRICE[t.id]))}
  const cups=b.things.set.g.userData.cups,p=pouring();cups.visible=!p;b.things.pot.g.visible=!p}
 function moveCoins(now){b.hops=b.hops.filter(h=>{if(h.o&&now-h.at>=520){h.o.visible=false;S.shown+=h.worth;if(h.worth>0)app.audio?.introCue?.({kind:'tin'});return false}return true});
  for(const h of b.hops){if(now<h.at)continue;h.o??=b.flying.find(o=>!o.visible);if(!h.o){h.o={visible:false,position:new T.Vector3(),rotation:new T.Euler()};continue}
   const f=clamp((now-h.at)/520,0,1);h.o.visible=true;h.o.position.set(...h.from.map((v,i)=>v+(h.to[i]-v)*f));h.o.position.y+=Math.sin(Math.PI*f)*.6;h.o.rotation.set(f*9+h.spin,h.spin,0)}
  if(!b.hops.length)S.shown=S.coins;b.heap.count=clamp(S.shown,0,90);b.total.userData.write(n(Math.max(0,S.shown)));const j=b.dishAt?Math.max(0,1-(now-b.dishAt)/420):0;b.heap.position.y=Math.abs(Math.sin(now*.03))*.03*j}
 function heat(now,dt){const o=b.things.oven,on=S.own.oven&&S.lit,f=on?ease((now-S.litAt)/1400):0,flick=.86+.09*Math.sin(now*.0037)+.05*Math.sin(now*.0091);
  o.g.pane.emissiveIntensity+=(f*1.25*flick-o.g.pane.emissiveIntensity)*.2;b.glow.position.set(o.px,FLOOR+.018,-.30);b.glow.material.opacity=.8*f*flick;b.warm.position.set(o.px,1.50,-1.60);b.warm.material.opacity=.42*f*(.96+.04*flick);
  for(const m of b.marks){const near=on&&!held?.drag&&!o.fly&&now-S.litAt>1800&&Math.abs(o.px-m.x)<HEAT||m.k>.95||held?.drag&&on&&Math.abs(o.px-m.x)<HEAT;
   m.k=clamp(m.k+(near?dt/1.6:-dt/1.2),0,1);if(m.k>.95&&!S.found.has(m.id)){S.found.add(m.id);note('sign',m.id);chime(587);did()}m.o.material.opacity=.74*ease(m.k)}
  for(const t of b.tiles){t.k+=((S.down.has(t.id)?1:0)-t.k)*(1-Math.exp(-dt*18));t.g.position.z=-1.548-.026*t.k;t.base.color.set(0xeadfc6).multiplyScalar(1-.34*t.k)}
  const ready=on&&S.own.pot&&b.things.pot.on==='oven'&&!(held?.t===b.things.pot)&&!pouring();if(!ready)S.boilAt=0;else S.boilAt||=now;
  const p=b.things.pot;b.steam.root.position.set(p.px+.10,p.py+.36,p.pz);b.steam.update(app.state.elapsed,Boolean(boiling()),app.state.settings.reducedMotion);
  if(b.glazeAt)o.g.enamel.color.copy(b.glazeFrom).lerp(new T.Color(GLAZES.find(c=>c.id===S.colour).c),ease((now-b.glazeAt)/900));
  for(const c of b.bowls){c.g.visible=S.teas>0;const d=c.nod?Math.max(0,1-(now-c.nod)/360):0;c.g.position.y=BOX.top+Math.sin(Math.PI*d)*.05}}
 function rooms(now){const f=S.room?ease((now-b.roomAt)/1700):0;for(const v of b.veils)if(v.id==='parlor'){v.o.material.opacity=.74*(1-f);v.o.visible=f<1}
  globalThis.ownLamp.parlor=.02+.98*f;b.board.visible=f<.98;for(const o of b.board.children)o.material.opacity=1-f;
  b.face.userData.write(n(ROOM_PRICE));b.board.rotation.z=b.signAt?Math.sin((now-b.signAt)*.012)*.07*Math.max(0,1-(now-b.signAt)/1100):0}
 function teas(now){const a=app.state.activities.active;if(a?.phase==='served'&&!S.served){S.served=true;b.servedAt=now}
  if(a&&S.served&&!a.result?.wish&&now-b.servedAt>1500)app.leaveWork('tea');
  if(!a&&S.served){S.served=false;S.teas++;const v=S.teas===1?COINS.tea:COINS.again;setTimeout(()=>{earn(v,[b.linaX??.8,1.0,.9],'tea '+S.teas);say(fill(w().gives,{n:v}),4600)},900)}}
 function words(now){if(pouring()||!began)return '';if(S.end)return w().open;if(now<hintUntil)return hint;who='';if(app.host.dataset.focusRoom!=='kitchen')return '';
  if(!S.own.oven&&!S.own.pot)return w().first;if(S.own.oven&&!S.lit&&!S.warm)return w().light;if(boiling()&&S.own.set&&!S.teas)return w().boil;if(S.teas&&!S.glazed)return w().glaze;return now-S.since>16000&&!S.teas?w().ask:''}
 function frame(now){requestAnimationFrame(frame);if(!app.world)return;
  if(!b){const house=app.world.scene.getObjectByName('sewing-ceiling-cutaway')?.parent;if(!house)return;b=build(house);slip=document.createElement('p');slip.className='own';slip.setAttribute('role','status');slip.hidden=true;document.body.append(slip)}
  const dt=Math.min(.05,(now-(frame.was??now))/1000);frame.was=now;if(!began&&app.session.entered)begin();
  if(held?.drag&&held.point)follow();if(settled&&now>settled){settled=0;mark()}
  moveThings(now,dt);moveCoins(now);heat(now,dt);rooms(now);teas(now);
  const text=words(now),key=who+text+rtl();if(text&&slip.dataset.key!==key){slip.dataset.key=key;slip.dir=rtl()?'rtl':'ltr';slip.replaceChildren();if(who){const q=document.createElement('b');q.textContent=who+': ';slip.append(q)}slip.append(text)}slip.hidden=!text}
 window.ownState=()=>{const at=t=>screen(t.px,t.py+t.tall*t.ps*.5,t.pz);return {...S,found:[...S.found],down:[...S.down],focus:app.host.dataset.focusRoom,pouring:pouring(),boiling:Boolean(boiling()),began,words:slip?.hidden?'':slip?.textContent,
  things:Object.fromEntries(Object.values(b.things).map(t=>[t.id,{at:at(t),on:t.on,x:+t.x.toFixed(2),z:+t.z.toFixed(2),own:Boolean(S.own[t.id])}])),tiles:Object.fromEntries(b.tiles.map(t=>[t.id,screen(t.x,.475,-1.53)])),
  bowls:Object.fromEntries(b.bowls.map(o=>[o.id,screen(o.x,BOX.top+.1,BOX.z)])),spots:Object.fromEntries(PAINTED.map(([id,x])=>[id,screen(x,.6,-.68)])),hob:screen(b.things.oven.x-.23,HOB,WALL+.19),
  table:screen(b.things.set.x,TOP,b.things.set.z),floor:screen(-1.1,FLOOR,.2),dish:screen(...dishAt()),window:screen(-1.45,1.9,-1.5),wall:screen(.1,2.0,-1.6),next:screen(N.x-K.x,1.7,1.8),up:screen(0,4.6,1.7),lina:app.world.project('lina',.8)}};
 requestAnimationFrame(frame);
}
