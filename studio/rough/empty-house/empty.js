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
import {leanFraming} from '../../../src/render/lean-camera.js';
import {createSounds} from './sounds.js';
import {aimArm} from '../../../src/render/doll-acting.js';
import {createGait} from './gait.js';
import {createUpstairs,cast,fits,solution,COAT,MARK} from './upstairs.js';
import {PATCH,buildLantern,buildChair,createWall,thrown,meets,CHAIR_Z,LIGHT_Y,STOOD,CORNER,bestLight} from './guest.js';

const K=ROOMS.find(r=>r.id==='kitchen'),N=ROOMS.find(r=>r.id==='parlor');
export const PRICE={oven:18,pot:10,set:32,lantern:20},COINS={start:30,sign:10,door:20};
const WORDS={
 en:{first:'I love making tea, and this kitchen is empty. We need to buy an oven, a teapot and a tea set for two.',tag:'Oven colour',light:'Tap the oven to light it.',
  boil:'The water is boiling. Tap the table to pour the tea.',ask:'Tap Lina to ask her.',push:'The chair and the lantern can be pushed.',carry:'The cup can be carried.',gives:'Lina gives you {n}.',tea:'You poured the tea. Lina gives you {n}.',
  short:'This costs {p}. You have {n}.',glaze:'Pick a colour for the oven.',paint:'Pick a colour for the chair.',later:'This room opens later.',locked:'This room is locked.',home:'Lina is in the kitchen.',
  open:'To be continued.',
  h:{up:'Two marks, and one height.',near:'I grow taller near the lantern.',hers:'That coat was never mine.',same:'We were the same height.',dim:'Bring the lantern. It is dark up here.',oven:'An oven first. I do not drink cold tea.',found:'I had forgotten that was there.',water:'Fountain water. That is how I like it.',cold:'The oven is still cold.',boils:'The water is boiling.',pot:'Any teapot will do, if its lid closes.',
   wall:'Somebody drew on this wall once. It shows when it is warm.',move:'The oven warms only the wall behind it. It can be pushed along.',
   third:'The drawing is not whole yet. One side is cold.',tiles:'I know those signs. They are on the tiles below.',set:'Now the tea set. The one with two cups.',put:'The teapot belongs on the oven.',heat:'Not yet. It hisses before it boils.',
   key:'That one is not mine.',notyet:'Not before there is tea.',without:'Not without the second cup.',cup:'That one is not mine.',dark:'We need a light in here.',place:'It did not stand in the corner. Not in the drawing.',chair:'That chair was here before us.',picture:'A picture hung there once. That wall has gone cold.',seen:'I always pour two.'}},
 ar:{first:'أحبّ إعداد الشاي، وهذا المطبخ فارغ. نحتاج إلى شراء فرن وإبريق وطقم شاي لاثنين.',tag:'لون الفرن',light:'انقر على الفرن لإشعاله.',
  boil:'الماء يغلي. انقر على الطاولة لصبّ الشاي.',ask:'انقر على لينا لتسألها.',push:'يمكن دفع الكرسي والفانوس.',carry:'يمكن حمل الفنجان.',gives:'أعطتك لينا {n}.',tea:'صببتَ الشاي، فأعطتك لينا {n}.',
  short:'الثمن {p}، ومعك {n}.',glaze:'اختر لونًا للفرن.',paint:'اختر لونًا للكرسي.',later:'تُفتح هذه الغرفة لاحقًا.',locked:'هذه الغرفة مقفلة.',home:'لينا في المطبخ.',
  open:'يتبع.',
  h:{up:'علامتان، وطول واحد.',near:'يطول ظلّي قرب الفانوس.',hers:'لم يكن هذا المعطف لي.',same:'كنّا بطول واحد.',dim:'المكان مظلم هنا.',oven:'الفرن أولًا. لا أشرب الشاي باردًا.',found:'نسيتُ أن هذا كان هنا.',water:'ماء من النافورة. هكذا أحبّه.',cold:'ما زال الفرن باردًا.',boils:'الماء يغلي.',pot:'يكفيني أي إبريق، إن كان غطاؤه يُغلق.',
   wall:'كان على هذا الجدار رسم قديم، ويظهر حين يدفأ.',move:'لا يدفئ الفرن إلا الجدار الذي خلفه، ويمكن دفعه إلى الجانبين.',
   third:'لم يكتمل الرسم بعد. جهة منه باردة.',tiles:'أعرف هذه الرسوم. إنها على البلاط في الأسفل.',set:'بقي طقم الشاي. أريد الذي فيه فنجانان.',put:'مكان الإبريق على الفرن.',heat:'ليس بعد. يصفّر الماء قبل أن يغلي.',
   key:'هذا الفنجان ليس لي.',notyet:'ليس قبل أن يجهز الشاي.',without:'ليس بلا الفنجان الثاني.',cup:'هذا الفنجان ليس لي.',dark:'نحتاج إلى ضوء هنا.',place:'لم يكن الكرسي في الزاوية. ليس في الرسم.',chair:'كان هذا الكرسي هنا قبلنا.',picture:'كانت هنا صورة معلّقة، ثم برد الجدار.',seen:'أصبّ فنجانين دائمًا.'}}};
const css=`.own{position:fixed;z-index:4;inset-inline:92px 8px;bottom:14px;max-width:420px;margin:0;
 padding:7px 9px;box-sizing:border-box;background:linear-gradient(176deg,#f4e6cb,#ead7b4);color:#46303a;border-radius:2px 3px 2px 4px;box-shadow:0 1px 0 #fff6e2 inset,0 5px 9px #1409087a;transform:rotate(-.7deg);text-align:center;text-wrap:balance;pointer-events:none;
 font:15px/1.32 Georgia,"Times New Roman",serif;transition:opacity .4s}.own[dir=rtl]{font-family:Tahoma,Arial,sans-serif}.own[hidden]{display:none}.own b{font-weight:600}
 .own.wood{font-style:italic;transform:rotate(.5deg)}.own.wood[dir=rtl]{font-style:normal}
 #app #ui :is(.objective,.house-status,.time-tools,.camera-tools,.porter-bell,.brand,.visitor-hint,.resident-label,.resident-name,.scene-caption,.mobile-hint,.desktop-hint,#toast,.ring-key:not([data-key=house])){display:none!important}
 .own-close .key-ring-holder,.own-close .ring-key{opacity:0!important;pointer-events:none!important}
 #app #ui[data-tea-active=true] .work-dock,.tea-progress,.tea-heading{display:none!important}
 .tea-work-strip{background:linear-gradient(176deg,#f4e6cb,#ead7b4)!important;border:0!important;border-radius:2px 3px 2px 4px!important;box-shadow:0 1px 0 #fff6e2 inset,0 5px 9px #1409087a!important;transform:translateX(-50%)!important;color:#46303a!important}
 .tea-work-strip *{font-family:Georgia,Tahoma,serif!important;color:#46303a!important;font-size:15px!important;font-weight:600!important}.tea-exit *{font-size:12px!important}.tea-exit{background:none!important;border:0!important;box-shadow:none!important}`;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const DYE=new T.Color(),DOWN={leaf:0x6d9fb4,baklava:0xcf6a50,moon:0x6d9fb4},ENAMEL=0xe9d9c0,GLAZES=[{id:'cream',c:0xe9d9c0},{id:'sage',c:0x7f9f8c},{id:'indigo',c:0x46648a},{id:'pomegranate',c:0x9c3f41}];
const FLOOR=.102,SEAT=.58,O=N.x-K.x,UP=ROOMS.find(r=>r.id==='bedroom').y,LIFT=1.55,SLANT=.2417; // the sitting room beside the kitchen; how far both are raised on the screen; the camera's turn
const BOX={z:10.4,top:-.7},at=X=>X+BOX.z*SLANT; // the wooden table before the house, and a place on it as the screen shows it
const SPOTS={cup:O+at(.45),set:at(-1.88),pot:at(-.42),oven:at(.78),dish:at(2.12),bowls:at(.72),lantern:O+at(-1.0)},MINI={oven:1.38,pot:1.5,set:1.3,lantern:1.9,cup:1.6},STEP={x:O-.15,y:.02,z:2.95},IN={cup:'parlor',oven:'kitchen',pot:'kitchen',set:'kitchen',lantern:'parlor',chair:'parlor',her:'bedroom'};
const EYE=.006; // how far an eye may turn: the real game's own .005, and a hair more; it is set each frame, never added
const WALL=-1.10,HOB=1.055,TOP=.752; // where the oven stands, the height of its rings, the height of the table

// The signs, one drawing each for the wall and for the tile: moon, leaf, baklava diamond, eight-point star, cypress.
const poly=(points)=>{const s=new T.Shape();points.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));s.closePath();return s};
const wave=(n,f)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2+Math.PI/2,r=f(a,i);return [Math.cos(a)*r,Math.sin(a)*r]});
const diamond=r=>[[0,r],[r*.72,0],[0,-r],[-r*.72,0]];
const bar=(x,y,w,h)=>poly([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]]);
const SIGNS={
 lantern(){const ring=new T.Shape();ring.absarc(0,.47,.075,0,Math.PI*2);const hole=new T.Path();hole.absarc(0,.47,.038,0,Math.PI*2);ring.holes.push(hole);
  return [ring,poly([[0,.40],[.27,.16],[-.27,.16]]),bar(-.19,-.10,.055,.44),bar(0,-.10,.055,.44),bar(.19,-.10,.055,.44),bar(0,-.36,.50,.075),bar(0,-.46,.36,.07)]},
 chair(){const h=new T.Shape();h.absarc(.215,.045,.075,0,Math.PI*2);const o=new T.Path();o.absarc(.215,.045,.04,0,Math.PI*2);h.holes.push(o);
  return [bar(-.26,.02,.07,.92),bar(.12,.33,.07,.30),bar(-.07,.44,.36,.08),bar(-.07,.29,.36,.05),poly([[-.295,-.07],[.155,-.07],[.34,-.21],[-.11,-.21]]),bar(-.075,-.35,.07,.32),bar(.305,-.35,.07,.32),bar(.12,-.28,.055,.2),poly([[-.07,.12],[.16,.12],[.12,-.03],[-.03,-.03]]),h]},
 frame(){const o=poly([[-.47,-.50],[.06,-.50],[.47,-.10],[.47,.40],[-.47,.40]]);o.holes.push(new T.Path([[-.38,-.41],[-.38,.31],[.38,.31],[.38,-.06],[.02,-.41]].map(p=>new T.Vector2(...p))));return [o,poly([[-.03,.62],[.03,.62],[.26,.39],[.19,.39],[0,.57],[-.19,.39],[-.26,.39]])]},
 moon(){const s=new T.Shape();s.absarc(0,0,.47,Math.PI*.28,Math.PI*1.72,false);s.absarc(.22,0,.36,Math.PI*1.62,Math.PI*.38,true);s.closePath();return [s]},
 leaf(){const half=k=>{const s=new T.Shape();s.moveTo(k*.025,-.36);s.quadraticCurveTo(k*.46,-.02,k*.025,.5);s.closePath();return s};return [half(1),half(-1),poly([[-.025,-.34],[.025,-.34],[.025,-.52],[-.025,-.52]])]},
 baklava(){const s=poly(diamond(.5)),h=new T.Path();diamond(.34).reverse().forEach(([x,y],i)=>h[i?'lineTo':'moveTo'](x,y));h.closePath();s.holes.push(h);return [s,poly(diamond(.2))]},
 star(){return [poly(wave(16,(a,i)=>i%2?.30:.5))]},
 cypress(){const s=new T.Shape();s.moveTo(0,.52);s.quadraticCurveTo(.27,-.05,.15,-.34);s.lineTo(-.15,-.34);s.quadraticCurveTo(-.27,-.05,0,.52);return [s,poly([[-.03,-.34],[.03,-.34],[.03,-.5],[-.03,-.5]])]}};
const TILE={leaf:0x3f6072,star:0x3f6072,baklava:0x8c4a3c,cypress:0x8c4a3c,moon:0x3f6072};
const PANELS=['leaf','star','baklava','cypress','moon'],PAINTED=[['frame',.05,1.70,.40,-.09],['chair',.55,1.415,.40,0],['lantern',1.06,1.375,.30,0]],DRAWN={x:.52,y:1.60,w:1.86,h:.98},HEAT=.40;
const sign=(id,material,size)=>{const m=new T.Mesh(new T.ShapeGeometry(SIGNS[id](),20),material);m.scale.setScalar(size);return m};

function card(w,h,mine=false){const c=document.createElement('canvas');c.width=Math.round(w*400);c.height=Math.round(h*400);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.95}));let was='';
 mesh.userData.write=text=>{if(text===was)return;was=text;const x=c.getContext('2d'),H=c.height,W=c.width,r=H*.27;x.fillStyle=mine?'#4b2f31':'#f3e6cb';x.fillRect(0,0,W,H);x.strokeStyle='#b99a6b';x.lineWidth=H*.03;x.strokeRect(H*.06,H*.06,W-H*.12,H-H*.12);
  x.font=`600 ${H*.70}px Georgia,Tahoma,serif`;x.textBaseline='middle';x.textAlign='left';x.direction='ltr';const wide=x.measureText(text).width,gap=H*.16,from=(W-wide-gap-2*r)/2;
  x.fillStyle=mine?'#f6dfae':'#4a3340';x.fillText(text,from+2*r+gap,H*.55);x.beginPath();x.arc(from+r,H/2,r,0,7);x.fillStyle='#c4923f';x.fill();x.lineWidth=H*.035;x.strokeStyle='#8a5f22';x.stroke();x.beginPath();x.arc(from+r,H/2,r*.66,0,7);x.stroke();map.needsUpdate=true};
 mesh.userData.label=text=>{if(text===was)return;was=text;const x=c.getContext('2d'),H=c.height,W=c.width;x.fillStyle='#f3e6cb';x.fillRect(0,0,W,H);x.strokeStyle='#b99a6b';x.lineWidth=H*.03;x.strokeRect(H*.06,H*.06,W-H*.12,H-H*.12);x.fillStyle='#4a3340';x.font=`600 ${H*.56}px Georgia,Tahoma,serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,W/2,H*.54);map.needsUpdate=true};return mesh}
function finish(g){compactStatic(g);handmade(g);return g}
function buildOven(){const g=new T.Group(),i=new T.Group();i.position.set(-1.25,0,-WALL);g.add(i);stove(i);
 const enamel=glaze(ENAMEL).clone();enamel.color.set(ENAMEL);const pane=new T.MeshStandardMaterial({color:0x2f2a33,roughness:.4,emissive:0xff7a26,emissiveIntensity:0});
 i.traverse(o=>{if(!o.isMesh)return;const h=o.material.color?.getHex();if(h===ENAMEL)o.material=enamel;else if(h===0x2f2a33)o.material=pane});
 return Object.assign(finish(g),{enamel,pane})}
function buildPot(house){const g=house.getObjectByName('tea-aiming-pot').clone(true),out=[];g.traverse(o=>{if(o.name.startsWith('tea-hit')||o.name==='tea-spout-anchor')out.push(o)});out.forEach(o=>o.removeFromParent());
 g.position.set(0,.15,0);g.rotation.set(0,0,0);g.scale.setScalar(1.12);const r=new T.Group();r.add(g);return r}
function china(color){const g=new T.Group(),m=glaze(color).clone();m.side=T.DoubleSide;const cupG=new T.Group(),shell=new T.Mesh(new T.LatheGeometry([[.0,.012],[.042,.012],[.050,.02],[.072,.075],[.080,.135],[.074,.135],[.066,.078],[.044,.026],[0,.022]].map(p=>new T.Vector2(...p)),36),m);
 const ear=new T.Mesh(new T.TorusGeometry(.034,.0085,8,20),m);ear.position.set(.098,.078,0);const tea=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshStandardMaterial({color:0x6e3a22,roughness:.16}));tea.rotation.x=-Math.PI/2;cupG.add(shell,ear,tea);
 const dish=new T.Mesh(new T.LatheGeometry([[0,.004],[.07,.004],[.135,.020],[.138,.026],[.07,.012],[0,.012]].map(p=>new T.Vector2(...p)),36),m);for(const o of [shell,ear,dish])o.castShadow=o.receiveShadow=true;g.add(dish,cupG);
 return Object.assign(g,{cup:cupG,fill(v){tea.visible=v>.02;const y=.028+.090*v;tea.position.y=y;tea.scale.setScalar(.046+(y-.028)*.30)}})}
function buildKey(){const g=new T.Group(),m=new T.MeshStandardMaterial({color:0xd8a33f,metalness:.7,roughness:.3}),put=(geo,x,y,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,0);o.rotation.z=rz;o.castShadow=true;g.add(o)};
 put(new T.TorusGeometry(.036,.010,8,22),-.075,0);put(new T.CylinderGeometry(.009,.009,.13,10),.025,0,Math.PI/2);put(new T.BoxGeometry(.012,.036,.012),.078,-.018);put(new T.BoxGeometry(.012,.028,.012),.054,-.014);return g}
function buildLock(){const g=new T.Group(),m=new T.MeshStandardMaterial({color:0xb98a3e,metalness:.65,roughness:.36,transparent:true}),body=new T.Mesh(new T.BoxGeometry(.52,.42,.14),m),arch=new T.Mesh(new T.TorusGeometry(.17,.038,10,28,Math.PI),m),hole=new T.Mesh(new T.CircleGeometry(.045,20),new T.MeshBasicMaterial({color:0x2a1a14,transparent:true})),slit=new T.Mesh(new T.PlaneGeometry(.036,.13),hole.material);
 arch.position.y=.21;hole.position.set(0,.03,.072);slit.position.set(0,-.05,.072);g.add(body,arch,hole,slit);return Object.assign(g,{arch})}
function buildSet(){const g=new T.Group();box(g,0,.70,0,1.12,.10,.75,P.wood,true);for(const x of [-.41,.41])for(const z of [-.25,.26])box(g,x,.34,z,.06,.70,.06,P.wood);
 box(g,0,.758,0,.34,.014,.73,0xe3b6bc);finish(g);const cups=new T.Group(),plate=new T.Group();cylinder(plate,.0,.775,-.10,.12,.015,P.cream);ball(plate,0,.807,-.10,.06,.026,.06,0xb98d65);compactStatic(plate);doily(plate,0,.773,0,.69);handmade(plate);
 const hers=china(0xa3c3b0),guest=china(0xf3ead8);hers.position.set(.28,.772,-.13);guest.position.set(.05,.772,-.13);hers.fill(0);guest.fill(0);cups.add(plate,hers,guest);g.add(cups);Object.assign(g.userData,{cups,hers,guest});return g}

export function installDebug(app){
 const log=window.ownLog=[],t0=performance.now(),note=(...a)=>log.push([Math.round((performance.now()-t0)/1000),...a]);window.ownApp=app;
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const S={coins:COINS.start,shown:COINS.start,own:{},lit:false,litAt:0,warm:false,found:new Set(),down:new Set(),solved:false,wrong:0,teas:0,served:false,boilAt:0,colour:'cream',glazed:0,room:false,since:0,lina:-.98,end:false,key:'',seen:0,cup:false,meet:0,painted:0};
 let b=null,held=null,slip,hint='',hintUntil=0,who='',settled=0,began=false;globalThis.ownLamp={kitchen:1,parlor:.02,studio:.02,bedroom:.02};globalThis.ownLift=LIFT;const snd=createSounds(app);
 globalThis.ownEffect=k=>k==='porcelain'?(snd.china(.6),true):k==='mint-tin'?(snd.glass(.35),true):false;
 const mark=()=>{globalThis.ownMark=(globalThis.ownMark??0)+1},ray=new T.Raycaster(),V=new T.Vector3(),plane=new T.Plane();
 const rtl=()=>app.state.settings.locale==='ar',w=()=>WORDS[rtl()?'ar':'en'],n=v=>app.ui.n?.(v)??String(v);
 const coins=v=>rtl()?`${n(v)} ${v>2&&v<11?'قطع نقدية':'قطعة نقدية'}`:`${v} ${v===1?'coin':'coins'}`,fill=(t,o)=>t.replace(/\{(\w)\}/g,(_,k)=>coins(o[k]));
 const canvas=()=>app.world.renderer.domElement,pouring=()=>Boolean(app.state.activities.active);
 const focus=()=>({kitchen:'kitchen',parlor:S.room?'parlor':'',bedroom:S.up?'bedroom':''})[app.host.dataset.focusRoom]||'',base=()=>focus()==='parlor'||focus()==='bedroom'?O:0,upper=()=>focus()==='bedroom',lvl=()=>upper()?UP:0,near=t=>IN[t.id]===focus();
 const here=()=>b&&began&&focus()&&!pouring()&&!app.panelOpen&&!app.manualPause;
 const aim=(x,y)=>{const r=canvas().getBoundingClientRect();ray.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),app.world.camera);return ray};
 const screen=(x,y,z,room=K)=>{const r=canvas().getBoundingClientRect();V.set(room.x+x,room.y+y,z);b.house.localToWorld(V).project(app.world.camera);return [r.left+(V.x+1)/2*r.width,r.top+(1-V.y)/2*r.height]};
 const cut=(x,y,normal,at)=>{plane.set(normal,-at);const p=aim(x,y).ray.intersectPlane(plane,V);return p?[V.x-b.house.position.x-K.x,V.y-b.house.position.y,V.z-b.house.position.z]:null};
 const onFloor=(x,y,h=FLOOR)=>cut(x,y,new T.Vector3(0,1,0),b.house.position.y+lvl()+h),onWall=(x,y,z)=>cut(x,y,new T.Vector3(0,0,1),b.house.position.z+z);
 const sound=k=>app.audio?.effect?.(k),knock=v=>snd.wood(Math.min(.9,v*24)),chime=()=>snd.phrase();
 const say=(text,ms=5200,name='')=>{hint=text;who=name;hintUntil=performance.now()+ms*1.45};
 const did=()=>{S.since=performance.now()};
 // Coins are things: they hop from where they were earned into the dish, and out of it to what is paid for.
 function hop(from,to,count,sign,gap=70){const shown=Math.min(count,14);for(let i=0;i<shown;i++)b.hops.push({from,to,at:performance.now()+i*gap,worth:sign*(Math.floor(count*(i+1)/shown)-Math.floor(count*i/shown)),spin:i*1.7})}
 const dishAt=()=>[SPOTS.dish+b.front.position.x,BOX.top+.12,BOX.z];
 function earn(v,from,why,gap){S.coins+=v;hop(from,dishAt(),v,1,gap);note('earn',why,v,'now '+S.coins);did()}
 function pay(v,to,why){S.coins-=v;hop(dishAt(),to,v,-1);note('pay',why,v,'left '+S.coins);did()}
 const thing=id=>b.things[id];
 function buy(id){const t=thing(id);if(S.own[id])return false;if(S.coins<PRICE[id]){say(fill(w().short,{p:PRICE[id],n:S.coins}),4200);t.shake=performance.now();knock(.014);note('cannot',id,S.coins);return false}
  S.own[id]=true;pay(PRICE[id],[SPOTS[id],BOX.top+.2,BOX.z],id);hintUntil=0;t.card.visible=false;Object.assign(t,home(id));t.fly={at:performance.now(),x:t.px,y:t.py,z:t.pz,s:t.ps};
  S.lina=id==='set'?.35:S.lina;look(id==='lantern'?O:t.x-.2,2600);return true}
 // What Lina does with her body: she turns to a thing (its x in the room, or behind her), and holds her hands to the heat.
 // Her acts, one after another: walk to where the hand can be, plant the feet, touch, let go. `hand` is a point of the kitchen's own space.
 const acts=[],near_=(p,q,d)=>Math.hypot(p[0]-q[0],p[1]-q[1])<d;
 const act=o=>acts.push(o);
 const wayTo=(from,to)=>{const t=S.own.set&&!thing('set').fly&&thing('set');if(!t||(from[1]<t.z)===(to[1]<t.z)&&!(Math.abs(from[1]-t.z)<.5&&Math.abs(to[0]-from[0])>.7))return [to];let s=from[0]<t.x?-1:1;if(Math.abs(t.x+s*.84)>1.72)s=-s;const x=t.x+s*.84;return [[x,from[1]],[x,to[1]],to]};
 // Asked where it is still cold, she lifts her arm to that part of the wall.
 const pointing=(v,now)=>{const o=b.points,k=b.pointK=(b.pointK??0)+((o&&now<o.until&&v.room==='kitchen'?1:0)-(b.pointK??0))*.09;if(k<.02||!o)return;const P=b.house.position,j=o.x>(b.linaX??0)?1:0;hold_(v,v.ownYaw>0?0:j,[P.x+K.x+o.x,P.y+K.y+1.62,P.z-1.6],ease(k),.02)};
 const place=()=>S.behind&&S.own.set?[thing('set').x+.15,thing('set').z-.53]:null;
 const goal=()=>{const a=acts[0]?.stand?.()??(b.keyFly?[1.70,.80]:place());if(!a)return null;const k=a.map(v=>v.toFixed(2)).join();if(b.wayKey!==k){b.wayKey=k;b.way=wayTo([b.linaX??-.98,b.linaZ??.88],a)}while(b.way.length>1&&near_(b.way[0],[b.linaX,b.linaZ],.05))b.way.shift();return b.way[0]};
 // From room to room she goes on foot: out over the front edge, round the post and in. The wall between them has no door.
 const STONE=.03,trek=()=>{const from=[b.linaX??-.98,b.linaZ??.88];b.trek={way:[...wayTo(from,[1.70,1.05]).map(([x,z])=>[K.x+x,z]),[-.56,2.12],[.56,2.12],[N.x-1.86,.88]],v:0}};
 // Upstairs the way is the stair outside: she takes the lantern, goes out to it, and comes in above from that side.
 const trekUp=()=>{const l=thing('lantern'),x=K.x+l.px,z=l.pz;b.trek={way:[[N.x+.22,.75],[x-.34,z],[x+.35,2.12],[5.45,2.12]],v:.3,top:1.45,lamp:l,from:3}};
 const lampBy=(l,x,y,z)=>{l.x=l.px=x-K.x+.27;l.y=l.py=y;l.z=l.pz=z+.10};
 const treks=(v,dt)=>{const q=b.trek,p=q.at??=[v.root.position.x,v.ownZ??.88],z=p[1],h=Math.min(dt,.1);let far=0,a=p;for(const w_ of q.way){far+=Math.hypot(w_[0]-a[0],w_[1]-a[1]);a=w_}q.v=Math.min(q.v+h*2.6,q.top??1.15,.25+far*1.6);let left=q.v*h;
  while(left>0&&q.way.length){const [X,Z]=q.way[0],d=Math.hypot(X-p[0],Z-p[1]);if(d<=left){p[0]=X;p[1]=Z;left-=d;q.way.shift()}else{p[0]+=(X-p[0])*left/d;p[1]+=(Z-p[1])*left/d;left=0}}
  v.root.position.set(p[0],STONE+(.12-STONE)*(1-ease((p[1]-1.58)/.26)),p[1]);v.ownZ=p[1];v.ownRoom=v.room;b.linaX=p[0]-K.x;b.linaZ=p[1];if(q.lamp&&q.way.length<q.from){if(!q.took){q.took=1;snd.wood(.07,1.4)}q.lift=Math.min(1,(q.lift??0)+h*4);lampBy(q.lamp,p[0],v.root.position.y+.16*q.lift,p[1])}if(q.lamp&&!q.way.length)return p[1]-z;if(!q.way.length){b.trek=null;note('walked','to the next room')}return p[1]-z};
 globalThis.ownDepth=(v,dt)=>{if(v.id!=='lina'||!b)return 0;if(b.trek)return treks(v,dt);if(v.ownRoom!==v.room){if(v.ownRoom==='kitchen'&&v.room==='parlor')v.root.position.x=N.x-1.86;v.ownRoom=v.room;v.ownZ=.88}const was=v.ownZ??=.88,g=v.room==='kitchen'?goal():null,to=v.room==='parlor'&&b.tidy?thing('chair').pz+.02:g?g[1]:.88,max=.55*Math.min(dt,.1);v.ownZ+=clamp((to-was)*(1-Math.exp(-dt*5)),-max,max);if(Math.abs(to-v.ownZ)<.004)v.ownZ=to;b.linaX=v.root.position.x-K.x;b.linaZ=v.ownZ;v.root.position.z=v.ownZ;return v.ownZ-was};
 const spot=new T.Vector3(),tip=new T.Vector3();
 // The hand goes to a point of the world; the wrist stops short of it by the length of the hand.
 const hold_=(v,j,p,k,short=.07)=>{if(k<=0)return;v.root.updateMatrixWorld(true);spot.set(...p);v.body.worldToLocal(spot);const s=v.arms[j].position,d=tip.copy(spot).sub(s),l=d.length();d.multiplyScalar(Math.max(.05,l-short)/l).add(s);aimArm(v.arms[j],d.toArray(),k);v.arms[j].hand.rotation.set(0,0,0)};
 function acting(v,now){const A=acts[0];if(!A||v.room!=='kitchen')return;const a=A.stand();if(!A.at){if(near_(a,[b.linaX,b.linaZ],.045)||now-(A.from??=now)>9000){A.at=now;snd.cloth()}else return}
  const e=(now-A.at)/1000,p=A.hand(),k=ease(e/.55)*(1-ease((e-.75-(A.stay??0))/.5));S.face={x:p[0],z:p[2],until:now+400};
  hold_(v,A.arm??1,[K.x+p[0],b.house.position.y+K.y+p[1],p[2]].map((q,i)=>i===0?q+b.house.position.x:i===2?q+b.house.position.z:q),k);v.body.rotation.x=.10*k;v.head.rotation.x+=.20*k;
  if(e>.58&&!A.done){A.done=true;v.arms[A.arm??1].hand.getWorldPosition(tip);b.house.worldToLocal(tip);note('hand',A.name,'off by '+Math.max(0,Math.hypot(tip.x-K.x-p[0],tip.y-K.y-p[1],tip.z-p[2])-.07).toFixed(3));A.touch()}
  if(e>1.25+(A.stay??0)){acts.shift();b.wayKey=''}}
 const knob=()=>[thing('oven').x-.285,.855,-.665],setAt=(x,y=.80)=>[thing('set').x+x,y,thing('set').z-.13],stands=(x)=>()=>[thing('set').x+x-.13,thing('set').z-.53];
 const turnKnob=()=>act({name:'knob',stand:()=>[knob()[0]-.21,-.40],hand:knob,arm:1,touch(){snd.knob();b.flare=performance.now()}});
 // The second cup stands beside hers; she takes it and sets it across.
 const setSecond=()=>{act({name:'takes the cup',stand:stands(.05),hand:()=>setAt(.05),touch(){S.two='hand';snd.china(.3,1.15)}});act({name:'sets the cup',stand:stands(-.27),hand:()=>setAt(-.27),touch(){S.two='set';snd.china(.6)},stay:.15})};
 const gait=createGait((...a)=>note(...a));
 const look=(x,ms,behind=false)=>{S.face={x,until:performance.now()+ms,behind}},warmHands=ms=>{S.hands=performance.now()+ms};
 const minds=now=>{if(acts.length||S.drinks||b.tidy||S.hands_||b.metAt||b.ev)return;const m=b.marks.find(m=>!S.found.has(m.id)&&m.k>.12),t=held?.drag&&held.t;if(m&&S.lit)S.face={x:m.x,until:now+900,behind:true};else if(t&&t.id!=='her')S.face={x:t.px-(base()?O:0),until:now+900}};
 globalThis.ownPose=(v,dt)=>{if(v.id!=='lina'||!b)return;minds(performance.now());const now=performance.now(),r0=v.room==='kitchen'?K.x:N.x,f=S.face&&now<S.face.until?S.face:null,x=v.root.position.x-r0;
  // She faces where she walks. Her head goes first, the body follows on small steps, and settles.
  v.halo.visible=false;const went=dt>0&&v.ownX!==undefined?(x-v.ownX)/dt:0;v.ownX=x;const wz=dt>0&&v.ownPz!==undefined?(v.root.position.z-v.ownPz)/dt:0;v.ownPz=v.root.position.z;v.ownWz=(v.ownWz??0)+((Math.abs(wz)<3?wz:0)-(v.ownWz??0))*(1-Math.exp(-dt*9));v.ownWent=(v.ownWent??0)+((Math.abs(went)<3?went:0)-(v.ownWent??0))*(1-Math.exp(-dt*9));
  const speed=Math.hypot(v.ownWent,v.ownWz),walks=speed>.10;let aim=walks?Math.abs(v.ownWz)<.06?Math.sign(v.ownWent)*1.38:Math.atan2(v.ownWent,v.ownWz):f?f.behind?(f.x>x?1.32:-1.32):f.z!==undefined?Math.atan2(f.x-x,f.z-v.root.position.z):clamp(Math.atan2(f.x-x,.75),-1.2,1.2):0;aim+=Math.PI*2*Math.round(((v.ownYaw??0)-aim)/(Math.PI*2));if(v.ownWant===undefined||Math.abs(aim-v.ownWant)>.12&&now-(v.ownSince??0)>(walks?260:650)){v.ownWant=aim;v.ownSince=now}const yaw=v.ownAim=v.ownWant;v.ownUp=(v.ownUp??0)+((f?.behind&&!walks?1:0)-(v.ownUp??0))*(1-Math.exp(-dt*3.2));
  let left=Math.min(dt,.6);v.ownYaw??=0;v.ownSpin??=0;while(left>0){const h=Math.min(left,.016);left-=h;const late=v.ownLate=(v.ownLate??0)+(yaw-(v.ownLate??0))*(1-Math.exp(-h*4.6));v.ownSpin+=((late-v.ownYaw)*17-v.ownSpin*7.4)*h;v.ownYaw+=v.ownSpin*h}
  v.root.rotation.y=v.ownYaw;const steps=gait(v,dt,app.state.settings.reducedMotion);if(steps)snd.step();const spin=walks||v.ownStride>.05?0:clamp(Math.abs(v.ownSpin)/1.6,0,1);v.ownBeat=(v.ownBeat??0)+Math.min(dt,.1)*(5+6*spin);
  if(spin>.03){v.legs.forEach((leg,j)=>{const up=Math.max(0,Math.sin(v.ownBeat+j*Math.PI))*spin;leg.position.y+=up*.030;leg.rotation.x-=up*.20;leg.shin.rotation.x+=up*.34});v.body.rotation.z+=Math.sin(v.ownBeat)*.028*spin;v.body.position.y-=.008*spin}
  if(b.tidy&&v.room==='parlor'){if(!walks){v.ownWant=1.35;const k=ease((now-b.tidy-1900)/700)*(1-ease((now-(b.turnAt??1e12)-1300)/900)),c=thing('cup'),P=b.house.position;hold_(v,1,[P.x+K.x+c.px-.10,P.y+K.y+c.py+.07,P.z+c.pz+.03],k);v.head.rotation.x+=.18*k;v.body.rotation.z-=.04*k}}
  const holds=S.two==='hand'||S.carry;if(holds||S.drinks)v.tea.visible=true;if(holds)aimArm(v.arms[1],[.13,.70,.20],1);
  acting(v,now);pointing(v,now);{const l=b.trek?.took?b.trek.lamp:b.enters&&!b.lampDown?thing('lantern'):null;if(l){const P=b.house.position;hold_(v,1,[P.x+K.x+l.px,P.y+l.py+l.tall*.92*l.ps,P.z+l.pz],1,.03)}}
  // In her hand: the second cup on its way, or her own; she drinks with small sips and looks over at the other cup between them.
  const cup_=v.ownCup??=(()=>{const c=china(0xa3c3b0);for(const o of v.tea.children)if(o.name!=='tea-steam')o.visible=false;c.children[0].visible=false;c.fill(.85);c.name='own-held-cup';v.tea.add(c);return c})();
  cup_.scale.setScalar(1/(v.tea.scale.x*v.tea.parent.getWorldScale(tip).x));{const u=thing('set').g.userData,m=(S.two==='hand'?u.guest:u.hers).cup.children[0].material;cup_.cup.children[0].material=cup_.cup.children[1].material=m} // the very glaze of the cup it is
  if(S.drinks){b.sips??=now;const e=(now-b.sips)/1000,s=S.sip=Math.max(ease((e-.9)/.6)*(1-ease((e-2.1)/.5)),ease((e-4.2)/.6)*(1-ease((e-5.4)/.5)));aimArm(v.arms[1],[.13-.075*s,.70+.17*s,.20-.03*s],1);v.head.rotation.x+=.10*s;if(e>2.7&&e<4)S.face={x:thing('set').x-.27,until:now+200}}else{S.sip=0;b.sips=null}
  if(v.room==='bedroom'&&b.things.her)upHer(v,now,dt);
  v.ownHands=(v.ownHands??0)+((now<(S.hands??0)?1:0)-(v.ownHands??0))*(1-Math.exp(-dt*5));if(v.ownHands>.01)v.arms.forEach((a,j)=>{a.rotation.x+=(-1.12-a.rotation.x)*v.ownHands;a.rotation.z+=((j?-.10:.10)-a.rotation.z)*v.ownHands});if(v.ownHands>.01)v.body.rotation.x=.07*v.ownHands;else if(v.body.rotation.x&&!acts.length)v.body.rotation.x=0};
 // Upstairs she stands where the finger puts her; carried, her feet hang.
 const upHer=(v,now,dt)=>{const t=b.things.her,P_=b.over.pocketAt(),H_=S.hands_?(now-S.hands_)/1000:-1;if(b.enters){const l=thing('lantern'),put=()=>{b.lampDown=true;Object.assign(l,{x:b.lampTo[0],z:b.lampTo[1],y:UP+FLOOR})};if(held?.t===l)b.lampDown=true;if(held?.t===t||S.hands_){if(!b.lampDown)put();b.enters=null}else{t.x=Math.max(b.enters,t.x-1.2*Math.min(dt,.1));t.px=t.x;if(!b.lampDown){if(t.x<=b.lampTo[0]-.27){put();snd.wood(.09,1.3)}else lampBy(l,K.x+t.x,UP+FLOOR+.16,t.z)}if(t.x<=b.enters)b.enters=null}}if(H_>7.6&&!S.corner_done){const to=[P_[0]-.27,P_[2]+.24],m=.55*Math.min(dt,.1);t.x+=clamp(to[0]-t.x,-m,m);t.z+=clamp(to[1]-t.z,-m,m);t.px=t.x;t.pz=t.z;if(near_(to,[t.x,t.z],.02))b.atCoat??=now}
  const up_=held?.t===t&&held.drag,k=1-Math.exp(-dt*14);v.root.position.x=N.x+t.px-O;v.root.position.z=t.pz;t.lift=(t.lift??0)+((up_?.16:0)-(t.lift??0))*k;v.root.position.y=N.y+UP+.12+t.lift;
  if(t.lift>.01){const s=t.lift/.16;v.legs.forEach((leg,j)=>{leg.rotation.x+=(.18+.10*Math.sin(now*.006+j*2))*s})}
  const h=H_,a=v.arms[1],q=h<0?0:ease((h-.4)/1.0)*(1-ease((h-7.0)/.6));if(b.atCoat){const e=(now-b.atCoat)/1000,k=ease(e/.6)*(1-ease((e-1.7)/.7)),P=b.house.position,rise=.10*ease((e-.8)/.7);S.face=null;v.ownWant=v.ownAim=1.95;hold_(v,1,[P.x+K.x+P_[0]-.02,P.y+K.y+P_[1]+.02+rise,P.z+P_[2]+.03],k);v.head.rotation.x+=.20*k;v.ownAimHand=0}
  if(q>0){a.rotation.z+=(.95-a.rotation.z)*q*.8;a.rotation.x+=(-.25-a.rotation.x)*q;const d=ease((h-3.6)/.8);v.head.rotation.x+=.26*d;v.ownAimHand=.55*d}};
 globalThis.ownHead=(v,dt)=>{if(v.id!=='lina'||!b)return;const want=clamp((v.ownAim??0)-(v.ownYaw??0),-.62,.62);v.ownLead=(v.ownLead??0)+(want+(v.room==='bedroom'?v.ownAimHand??0:0)-(v.ownLead??0))*(1-Math.exp(-dt*5.5));v.head.rotation.y+=v.ownLead;v.head.rotation.x-=.24*(v.ownUp??0);{const far=clamp((v.ownAim??0)-(v.ownYaw??0)-v.ownLead,-1,1);v.ownEye=(v.ownEye??0)+(far*EYE-(v.ownEye??0))*(1-Math.exp(-dt*16));for(const y of v.eyes)y.iris.position.x=v.ownEye}wear(v,feels(performance.now()),dt)};
 // What her face does: the smile, the brows (below nought they lift), how far the eyes are open.
 const feels=now=>{if(S.up){const h=S.hands_?(now-S.hands_)/1000:-1;return h<0?(S.filled_?[.15,-.5,1]:[0,-.1,1]):h<3.4?[.5,-.6,1]:h<6.5?[.45,.35,.42]:[.8,0,.7]}const e=S.seen?(now-b.seenAt)/1000:-1;if(e>=0)return e<.7?[0,0,1]:e<5.2?[0,-.6,1]:e<7.6?[-.1,.35,.9]:e<8.6?[.35,.2,.15]:[.85,0,.85];if(S.offer)return [-.4,.6,.82];if(base())return S.own.lantern?[0,-.2,1]:[-.25,.5,1];
  if(b.foundAt&&now-b.foundAt<2600)return [.35,-.6,1];if(S.drinks)return [.45,0,1-.9*(S.sip??0)];if(b.teaAt&&now-b.teaAt<4200)return [.8,0,1];if(now<(S.hands??0))return [.6,0,.4];return [.18,0,1]};
 const wear=(v,to,dt)=>{const m=v.ownFace??=[.18,0,1],k=1-Math.exp(-Math.min(dt,.2)*4.5);to.forEach((x,i)=>{m[i]+=(x-m[i])*k});for(const o of v.face??[]){const d=o.morphTargetDictionary??{},t=o.morphTargetInfluences;if(d.smile!==undefined)t[d.smile]=m[0];if(d.brow!==undefined)t[d.brow]=m[1];if(d.blink!==undefined)t[d.blink]=Math.max(t[d.blink],(1-m[2])/.88*1.13)}};
 function home(id){if(id==='lantern')return {x:O+1.0,y:FLOOR,z:.92};if(id==='oven')return {x:PAINTED[1][1],y:0,z:WALL};if(id==='set')return {x:-.53,y:0,z:.10};
  return S.own.oven?burner(-.23,.19):{on:'floor',...clearFloor(-1.0,.2)}}
 const burner=(dx,dz)=>({on:'oven',dx:dx<0?-.23:.23,dz:dz<0?-.22:.19,x:0,y:HOB,z:0});
 const clearFloor=(x,z)=>{x=clamp(x,-2.0,2.0);z=clamp(z,-.42,.52);const t=S.own.set&&thing('set');if(t&&Math.abs(x-t.x)<.78&&Math.abs(z-t.z)<.60)x=t.x+(x<t.x?-1:1)*(t.x*(x<t.x?-1:1)>1?-.8:.8);return {x,y:FLOOR,z}};
 // Where the pot goes under a finger: a ring of the oven, the table, or the floor.
 const WELL=[-1.0,2.92];
 function potSpot(x,y){const o=thing('oven'),s=thing('set');
  {const p=onFloor(x,y,.05);if(p&&Math.hypot(p[0]-WELL[0],(p[2]-WELL[1])*.8)<.62)return {on:'well',x:WELL[0]+.30,y:.0,z:WELL[1]+.14}}
  if(S.own.oven){const p=onFloor(x,y,HOB);if(p&&Math.abs(p[0]-o.x)<.55&&Math.abs(p[2]-WALL)<.62)return burner(p[0]-o.x,p[2]-WALL)}
  if(S.own.set){const p=onFloor(x,y,TOP);if(p&&Math.abs(p[0]-s.x)<.62&&Math.abs(p[2]-s.z)<.46)return {on:'set',dx:clamp(p[0]-s.x,-.40,.40),dz:clamp(p[2]-s.z,-.20,.20),x:0,y:TOP,z:0}}
  const p=onFloor(x,y);return p?{on:'floor',...clearFloor(p[0],p[2])}:null}
 const deep=z=>held.from?held.from.z+(z-held.from.at)*1.9:z;
 function follow(){const t=held.t,[x,y]=held.point;
  if(t.id==='oven'){const p=onWall(x,y,-.68);if(p)t.x=clamp(p[0]+held.off[0],-1.78,1.30)}
  else if(t.id==='chair'){const p=onFloor(x,y);if(p)t.x=clamp(p[0]+held.off[0],O-.6,O+1.55)}
  else if(t.id==='lantern'){const p=onFloor(x,y);if(p){t.x=clamp(p[0]+held.off[0],O-(upper()?1.5:1.0),O+(upper()?2.05:1.85));t.z=clamp(deep(p[2]),upper()?.45:.55,upper()?1.5:1.35)}}
  else if(t.id==='her'){const p=onFloor(x,y);if(p){t.x=clamp(p[0]+held.off[0],O-1.7,O+1.95);t.z=clamp(deep(p[2]),-1.18,.95);if(Math.abs(t.x-O-COAT.x)<.48&&t.z<COAT.z+.45)t.x=O+COAT.x+(t.x<O+COAT.x?-.48:.48)}}
  else if(t.id==='cup'){const p=onFloor(x,y,SEAT);if(p){t.on='hand';t.x=clamp(p[0]+held.off[0],O-1.9,O+1.9);t.y=SEAT;t.z=clamp(p[2]+held.off[1],-.6,3)}}
  else if(t.id==='set'){const p=onFloor(x,y);if(p){t.x=clamp(p[0]+held.off[0],-1.66,1.66);t.z=clamp(p[2]+held.off[1],-.20,.62)}}
  else{const s=potSpot(x,y);if(s)Object.assign(t,s)}}
 function grab(t,x,y){held.t=t;held.drag=true;held.hot=t.id==='pot'&&boiling()&&{on:t.on,dx:t.dx,dz:t.dz,x:t.x,y:t.y,z:t.z};const p=t.id==='oven'?onWall(held.x,held.y,-.68):onFloor(held.x,held.y);held.off=t.id==='pot'||t.id==='cup'||!p||held.fresh?[0,0]:[t.x-p[0],t.z-p[2]];held.from=p&&!held.fresh?{z:t.z,at:p[2]}:null;sound('search-dust');globalThis.ownHeld=[t.g];mark();held.point=[x,y]}
 // Let go over the chair, the cup stands on it; anywhere else it goes back to the table before the house.
 const rest=t=>{const c=thing('chair');if(Math.abs(t.x-c.px)<.62&&t.z<1.1){t.on='chair';snd.china(.7)}else Object.assign(t,{on:'tray',...STEP})};
 function touched(x,y){const T_=Object.values(b.things).filter(t=>near(t)&&t.g.visible),hit=aim(x,y).intersectObjects(T_.map(t=>t.g),true)[0];
  if(hit)for(let o=hit.object;o;o=o.parent){const t=T_.find(q=>q.g===o);if(t)return t}
  let best=null,far=26;for(const t of T_)for(const h of [.25,.7]){const p=screen(t.px,t.py+t.tall*t.ps*h,t.pz),d=Math.hypot(p[0]-x,p[1]-y);if(d<far){far=d;best=t}}return best}
 const panelAt=(x,y)=>{if(base())return null;const p=onWall(x,y,-1.54);if(!p||p[1]<.20||p[1]>.78)return null;const t=b.tiles.find(q=>Math.abs(q.x-p[0])<.37);return t&&!(S.own.oven&&Math.abs(p[0]-thing('oven').x)<.46)?t:null};
function press(t){did();t.back=performance.now();snd.china(.3);note('tile',t.id)}
 // What the wall kept: each sign found lets go of a few coins; the third opens the way to the tea set.
 function foundSign(m){S.found.add(m.id);b.foundAt=performance.now();note('sign',m.id);chime([330,392,440][S.found.size-1]);look(m.x,2400,true);did();const v=COINS.sign;S.coming=(S.coming??0)+v;if(S.found.size===1)say(w().h.found,4200,app.ui.t('lina'));setTimeout(()=>{S.coming-=v;earn(v,[m.x,m.o.position.y,-1.45],'sign',150)},700);
  if(S.found.size===3){S.solved=true;setTimeout(()=>snd.whole(2),900)}}
 const boiling=()=>S.boilAt&&performance.now()-S.boilAt>3500;
 function pour(){const t=thing('set');if(S.teas){snd.china(.5);return ask()}if(!boiling()){sound('porcelain');return ask()}
  TEA_TABLE.x=t.x;TEA_TABLE.z=t.z;b.tea.position.set(K.x+t.x,K.y+TEA_TABLE.y,t.z);hintUntil=0;note('pour',S.teas+1);did();S.served=false;app.dispatch('begin-activity','tea')}
 // Chair and light are right and only the cup is missing: then it is the cup she speaks of, and the cup alone that stirs.
 const lacksCup=()=>base()&&S.own.lantern&&!S.seen&&S.meet>.42&&thing('cup').on==='tray';
 function advice(){const h=w().h;if(lacksCup()){look(thing('cup').px,4200,true);return h.cup}if(upper())return b.asked++%2?h.near:h.up;if(base())return !S.own.lantern?h.dark:thing('chair').x-O>.85?(b.asked++%2?h.picture:h.place):b.asked++%2?h.picture:h.chair;if(!S.own.oven)return h.oven;if(!S.lit)return h.cold;if(!S.solved&&S.found.size===0)return h.wall;
  {const m=!S.solved&&S.found.size&&b.marks.find(m=>!S.found.has(m.id));if(m&&!acts.length){b.points={x:m.x,until:performance.now()+4200};look(m.x,4200,true)}}
  if(!S.solved&&S.found.size===2)return b.asked++%2?h.move:h.third;if(!S.solved)return b.asked++%2?h.wall:h.move;if(!S.own.pot)return h.pot;if(!S.own.set)return h.set;
  if(thing('pot').on!=='oven')return h.put;if(!boiling())return h.heat;return S.teas?h.cup:h.boils}
 function ask(){b.told=true;app.world.greet?.('lina');const line=advice();say(line,6500,app.ui.t('lina'));note('lina',line);did()}
 function tap(t){const id=t.id;note('tap',id,S.own[id]?'':'for sale');if(!S.own[id])return void buy(id);did();
  if(id==='cup'){t.shake=performance.now();snd.china(.35);return}
  if(id==='chair'){const c=thing('cup');if(S.own.cup&&c.on==='tray'){c.fly={at:performance.now(),x:c.px,y:c.py,z:c.pz,s:c.ps};c.on='chair';snd.china(.7);note('move','cup','chair','by a tap')}else{t.shake=performance.now();knock(.02)}return}if(id==='lantern'){t.shake=performance.now();snd.glass(.4);return}
  if(id==='oven'){hintUntil=0;if(S.lit){b.flare=performance.now();snd.knob();return}S.lit=true;S.litAt=performance.now();snd.knob();look(t.x,5200);setTimeout(()=>warmHands(3400),900);
   S.warm=true}
  else if(id==='pot'){t.shake=performance.now();sound('mint-tin')}
  else pour()}
function dip(o){did();o.nod=performance.now();sound('search-dust');hintUntil=0;const c=base()?thing('chair').g.paint:thing('oven').g.enamel;note('glaze',base()?'chair':'oven',o.id);if(base())S.painted++;else{S.glazed++;S.colour=o.id}
  b.dyes=(b.dyes??[]).filter(d=>d.m!==c);b.dyes.push({m:c,at:performance.now(),from:c.color.clone(),to:new T.Color(o.c)})}
 const stop=e=>{e.stopImmediatePropagation();e.preventDefault()};
 addEventListener('pointerdown',e=>{if(!here()||e.target!==canvas())return;if(held){if(e.pointerId!==held.id)stop(e);return}app.audio?.wake?.();const {clientX:x,clientY:y}=e;
  const front=onFloor(x,y,BOX.top),bowl=b.bowls.find(o=>{const p=screen(o.x+b.front.position.x,BOX.top+.1,o.z);return b.bowlSet.visible&&Math.hypot(p[0]-x,p[1]-y)<24});
  if(S.offer||S.key==='shown'){const p=screen(...takeAt());const T_=S.offer&&focus()?thing('set'):null,q=T_&&screen(T_.px+.06,.80,T_.pz),wide=q&&Math.abs(screen(T_.px+.62,.80,T_.pz)[0]-q[0]);if(Math.hypot(p[0]-x,p[1]-y)<58||q&&Math.abs(q[0]-x)<wide&&Math.abs(q[1]-y)<62){stop(e);return S.offer?takeCup():takeKey()}}if((b.ev&&focus())||b.near&&!b.seenOver){stop(e);if(S.offer){b.ringAt=performance.now();snd.china(.35,1.2);note('missed','the cup',Math.round(x),Math.round(y))}return}
  const her=app.world.project?.('lina',.8),lina=!bowl&&y<screen(0,BOX.top+2.1,BOX.z)[1]&&app.world.dollAt?.(x,y)&&(!her||Math.abs(her.x-x)<(panelAt(x,y)?9:20)),t=bowl?null:touched(x,y),tile=bowl||t?null:panelAt(x,y);
  if(upper()){if(S.corner==='shown'){const q=screen(...b.over.pocketAt());stop(e);if(Math.hypot(q[0]-x,q[1]-y)<90)takeCorner();return}if(S.hands_||b.fits){stop(e);return}
   const f=screen(O+COAT.x,UP+.75,COAT.z);if(S.filled_){stop(e);return}if(t?.id==='lantern'&&!(lina&&t.pz<thing('her').pz)){held={id:e.pointerId,x,y,t,drag:false};stop(e);return}if(lina){held={id:e.pointerId,x,y,t:thing('her'),lina:true,drag:false};stop(e);return}
   if(Math.hypot(f[0]-x,(f[1]-y)*.6)<30){stop(e);b.sway=performance.now();snd.wood(.16,1.5);say(w().h.hers,4200,app.ui.t('lina'));note('tap','coat')}return}
  if(b.fits){stop(e);return}
  // Lina before the oven: a tap is hers, a push is the oven's.
  if(b.keyFly||b.upKey){stop(e);return}
  if(lina&&t&&S.own[t.id]&&t.id!=='set'){held={id:e.pointerId,x,y,t,lina:true,drag:false};stop(e);return}
  if(lina&&t?.id!=='set'&&!(t&&!S.own[t.id])&&(!t||t.pz<.8))return;
  const p=screen(...dishAt()),dish=!bowl&&!t&&Math.hypot(p[0]-x,p[1]-y)<30,card=!t&&!bowl&&!dish&&front&&front[2]>BOX.z-1.2&&front[2]<BOX.z+2.7?Object.values(b.things).find(q=>near(q)&&!S.own[q.id]&&Math.abs(SPOTS[q.id]-front[0]+(front[2]-BOX.z)*SLANT)<.55):null;
  if(!bowl&&!t&&!tile&&!dish&&!card)return;held={id:e.pointerId,x,y,bowl,t:t??card,tile,dish,drag:false};stop(e)},true);
 addEventListener('pointermove',e=>{if(!held||e.pointerId!==held.id)return;stop(e);if(!held.t)return;const {clientX:x,clientY:y}=e;
  if(!held.drag&&!held.no&&Math.hypot(x-held.x,y-held.y)>9){if(!S.own[held.t.id]){if(!buy(held.t.id)){held.no=true;return}held.fresh=true;held.t.fly=null}grab(held.t,x,y)}
  if(held.drag)held.point=[x,y]},true);
 const up=e=>{if(!held||e.pointerId!==held.id)return;stop(e);const h=held;
  if(h.drag){follow();held=null;if(h.t.id==='cup')rest(h.t);if(h.t.id==='pot'&&h.t.on==='oven'&&S.lit&&!S.turned){S.turned=true;turnKnob()}if(h.t.id==='pot'&&h.t.on==='well'&&!S.filled){S.filled=true;note('pot','filled');snd.play('pour',{volume:.5,rate:.9,from:.35,length:1.2});app.world.stirWater?.(app.state.elapsed);say(w().h.water,4600,app.ui.t('lina'))}globalThis.ownHeld=null;settled=performance.now()+280;h.t.moves=(h.t.moves??0)+1;knock(h.t.id==='pot'?.012:.026);did();
   // Nearly right is right: the lantern settles the last bit by itself.
   if(focus()==='parlor'&&S.own.lantern&&!S.seen){const c=thing('chair'),L=thing('lantern');if(meets(thrown(L.x-O,L.z,c.x-O))>.42){const g=bestLight(c.x-O);if(g.x<1.85&&g.x>-1){L.x=O+g.x;L.z=g.z;note('settles',g.x.toFixed(2),g.z.toFixed(2))}}}
  note('move',h.t.id,h.t.on??'',h.t.x.toFixed(2),h.t.z.toFixed(2),'time '+h.t.moves);
   // A boiling pot carried to the cups pours; the pouring view has its own pot, so this one waits on the oven.
   if(h.hot&&S.own.set&&!S.teas){const s=thing('set'),q=screen(s.px,TOP,s.pz),w_=Math.abs(screen(s.px+.75,TOP,s.pz)[0]-q[0]);if(h.t.on==='set'||Math.abs(q[0]-h.point[0])<w_&&Math.abs(q[1]-h.point[1])<62){Object.assign(h.t,h.hot);h.t.px=h.t.x;h.t.py=h.t.y;h.t.pz=h.t.z;S.boilAt=performance.now()-9999;note('carried','to the cups');pour()}}
   return}
  held=null;if(e.type!=='pointerup'||h.no)return;if(h.lina)ask();else if(h.bowl)dip(h.bowl);else if(h.tile)press(h.tile);else if(h.dish){b.dishAt=performance.now();sound('mint-tin');note('dish')}else if(h.t)tap(h.t)};
 addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);let point=[0,0];addEventListener('pointerup',e=>{point=[e.clientX,e.clientY]},true);
// The second cup. Lina turns to the oven; behind her it is emptied, moves a little, and a key lies under it.
 const guestAt=()=>{const t=thing('set');return [t.x-.27,.772,t.z-.13]},saucerAt=()=>{const c=thing('cup');return [c.px+.055,c.py+.045,c.pz+.06]},takeAt=()=>S.key==='shown'?saucerAt():guestAt();
 function secondCup(now){const e=(now-b.ev.t)/1000,ev=b.ev,once=(k,at,f)=>{if(e>=at&&!ev[k]){ev[k]=1;f()}};
  once('close',0,()=>{const t=thing('set'),h=b.house.position;globalThis.ownClose=(w_,h_)=>leanFraming(w_,h_,[h.x+K.x+t.x,h.y+K.y+.98,h.z+t.z-.2],[1.35,1.0],.96,(_,H)=>({top:H*.16,bottom:H*.34}));app.dispatch('focus-room','kitchen');note('close','the table')});
  ev.steam=1.15;once('looks',1.5,()=>{look(thing('set').x-.27,2300);S.offer=true});once('door',3.9,()=>look(2.2,2200));once('again',6.4,()=>look(thing('set').x-.27,60000))}
 function takeCup(){S.own.cup=true;S.offer=false;did();note('cup','taken');snd.china(.8);b.ev=null;S.face=null;{const P=b.house.position;globalThis.ownClose=(w_,h_)=>leanFraming(w_,h_,[P.x+K.x+2.25,P.y+1.55,P.z+.8],[4.3,3.0],.98,(_,q)=>({top:q*.16,bottom:q*.24}))}app.dispatch('focus-room','kitchen');b.keyFly={t:performance.now()+900,from:[b.linaX??.35,1.0,1.1],to:[O+.02,1.62,1.98]}}
 function keyFlies(now){const f=b.keyFly;if(!f)return;const e=(now-f.t)/1000,k=ease(e/1.5);b.key.visible=e>0&&e<2.3;if(e>0&&!f.go){f.go=1;snd.key();trek()}b.key.position.set(...f.from.map((v,i)=>v+(f.to[i]-v)*k));b.key.position.y+=Math.sin(Math.PI*clamp(e/1.5,0,1))*.9;b.key.scale.setScalar(1.6+1.6*k);b.key.rotation.set(-Math.PI/2*(1-k),0,k*(-Math.PI/2)+ease((e-1.6)/.4)*1.5);
  if(e>1.55&&!f.click){f.click=1;snd.lock()}b.lock.arch.position.y=.21+.10*ease((e-1.95)/.2);if(e>2.3&&!S.room){S.room=true;b.roomAt=now;b.key.visible=false;did()}if(e>3.1){b.keyFly=null;globalThis.ownClose=null;S.behind=false;app.dispatch('focus-room','parlor');note('room','open');setTimeout(()=>earn(COINS.door,[O+.02,1.62,1.9],'the door'),900)}}
 // The key in the empty cup's saucer goes up, and a window lights where nobody has been yet.
 function takeKey(){S.key='taken';did();note('key','taken');snd.key();const from=saucerAt();{const P=b.house.position;globalThis.ownClose=(w_,h_)=>leanFraming(w_,h_,[P.x+K.x+O-.1,P.y+3.0,P.z+.8],[4.2,5.6],.98,(_,q)=>({top:q*.12,bottom:q*.16}))}b.seenOver=true;app.dispatch('focus-room','parlor');b.tidy=null;trekUp();b.upKey={t:performance.now()+650,from,to:[O+.02,4.95,1.98]}}
 function keyUp(now){const f=b.upKey;if(!f)return;const e=(now-f.t)/1000,k=ease(e/1.7);b.key.visible=e<2.5;b.key.position.set(...f.from.map((v,i)=>v+(f.to[i]-v)*k));b.key.scale.setScalar(1.3+2*k);b.key.rotation.set(-Math.PI/2*(1-k),0,k*(-Math.PI/2)+ease((e-1.8)/.4)*1.5);
  if(e>1.75&&!f.click){f.click=1;snd.lock()}if(e>2.5&&!f.sung){f.sung=1;snd.phrase('A4 1.5 D5 4',.085)}const lit=ease((e-2.3)/1.6);globalThis.ownLamp.bedroom=.02+.30*lit;for(const v of b.veils)if(v.id==='bedroom')v.o.material.opacity=.74-.45*lit;if(e>3.0&&!S.up){S.up=true;b.upKey=null;b.key.visible=false;b.tidy=null;S.face=null;IN.lantern='bedroom';const l=thing('lantern');Object.assign(l,{x:O-.42,y:UP+FLOOR,z:1.10});b.trek=null;{const h=thing('her');b.enters=h.x;b.lampTo=[l.x,l.z];b.lampDown=false;h.x=h.px=O+2.05;lampBy(l,K.x+h.x,UP+FLOOR+.16,h.z)}globalThis.ownClose=null;app.dispatch('focus-room','bedroom');note('bedroom','open');snd.phrase('D4 2 F4 2',.06);did()}}
 function bedroom(now,dt){if(!S.up)return;const L=thing('lantern'),H=thing('her'),flame=1+.05*Math.sin(now*.0061)+.03*Math.sin(now*.0157),u=b.over;b.glow2=(b.glow2??0)+(1-(b.glow2??0))*(1-Math.exp(-dt*1.8));
  globalThis.ownLamp.bedroom=.08+.62*b.glow2*flame;for(const v of b.veils)if(v.id==='bedroom'){v.o.material.opacity=.30*(1-b.glow2)+.06;v.o.visible=v.o.material.opacity>.01}if(b.light2)b.light2.position.set(N.x+L.px-O,N.y+UP+L.py-UP+LIGHT_Y+.25,L.pz+.1);
  const c=cast(L.px-O,L.pz,COAT.x,COAT.z),a=cast(L.px-O,L.pz,H.px-O,H.pz),mc=fits(c,MARK.r),close=S.hands_||S.filled_?1:clamp(1-Math.hypot((c.x-MARK.r)/1.15,(c.top-MARK.y)/.62),0,1),ma=fits(a,MARK.l),busy=held?.drag;S.fitCoat=mc;S.fitHer=ma;const h=S.hands_?(now-S.hands_)/1000:-1;
  b.fill_=(b.fill_??0)+((h>=0||S.filled_||mc>.5?1:close*close*.55)-(b.fill_??0))*(1-Math.exp(-dt*2.6));b.nearly=(b.nearly??0)+(close-(b.nearly??0))*(1-Math.exp(-dt*5));u.show(b.nearly,S.filled_?1:0);if(mc>.5&&!S.filled_&&!busy&&b.lampDown){S.filled_=now;const k=c.k;b.goes={x:O+(MARK.l+(L.px-O)*(k-1))/k,z:COAT.z,at:now+1500};note('coat','stands up');snd.creak();snd.phrase('D4 1.5 F4 1.5 A4 3',.075);did()}
  if(b.goes&&!S.hands_&&now>b.goes.at){const g=b.goes,d=Math.hypot(g.x-H.x,g.z-H.z),m=Math.min(d,.5*Math.min(dt,.1));if(d>.004){H.x+=(g.x-H.x)/d*m;H.z+=(g.z-H.z)/d*m;H.px=H.x;H.pz=H.z}else b.there??=now}
  if(!S.hands_&&b.there&&!busy){b.both??=now;if(now-b.both>650){S.hands_=now;note('hands','held',(L.px-O).toFixed(2),L.pz.toFixed(2),(H.px-O).toFixed(2),H.pz.toFixed(2));did()}}else if(!S.hands_)b.both=null;
  const once=(k,at,f)=>{if(h>=at&&!b[k]){b[k]=now;f()}},P=b.house.position,shot=(x,y,z,W_,H_,top=.12,bottom=.26)=>{globalThis.ownClose=(w_,h_)=>leanFraming(w_,h_,[P.x+N.x+x,P.y+N.y+UP+y,P.z+z],[W_,H_],.98,(_,q)=>({top:q*top,bottom:q*bottom}));app.dispatch('focus-room','bedroom')};
  once('h1',.2,()=>shot(.30,1.02,-1.2,2.5,2.1,.12,.24));once('h2',1.4,()=>{snd.whole(1)});once('h3',5.0,()=>shot(H.px-O+.15,.80,H.pz,1.5,1.35));once('h4',5.6,()=>{b.sameAt=now});
  once('h5',8.6,()=>shot(COAT.x-.10,.72,COAT.z,1.25,1.10));if(b.atCoat&&now-b.atCoat>800)once('h6',0,()=>{S.corner='shown';note('corner','shown');snd.wood(.16,1.7)});
  const s=S.corner==='shown'?ease((now-b.h6)/900):0;if(S.corner==='shown'){const [x,y,z]=u.pocketAt();u.corner.visible=true;u.corner.scale.setScalar(.30);u.corner.position.set(x,y-.075+.080*s,z);u.corner.rotation.set(-.05,.30,2.45+Math.sin(now*.004)*.04*s)}
  u.update({lx:L.px-O,lz:L.pz,x:H.px-O,z:H.pz,light:b.glow2,filled:b.fill_,hold:h<0?0:ease((h-.5)/1.1),time:now/1000,sway:S.corner==='shown'?.3*(1-s):0})}
 // The corner goes down to where the picture hung, and belongs.
 function takeCorner(){S.corner='taken';note('corner','taken');did();snd.play('wood2',{volume:.2,rate:1.6,low:2600});const P=b.house.position;b.fits={at:performance.now()};globalThis.ownClose=(w_,h_)=>leanFraming(w_,h_,[P.x+K.x+O+PATCH.x,P.y+PATCH.y-.05,P.z-1.6],[1.75,1.6],.98,(_,q)=>({top:q*.16,bottom:q*.26}));app.dispatch('focus-room','parlor')}
 function cornerFits(now){if(!b.fits)return;const e=(now-b.fits.at)/1000,k=ease((e-1.2)/1.4),c=b.over.corner,to=[O+PATCH.x+.267,PATCH.y-.320,-1.632];c.visible=e>.9;c.scale.setScalar(1.3-.3*k);c.position.set(to[0]+.28*(1-k)+.10*Math.sin(k*5)*(1-k),to[1]+.95*(1-k),to[2]+.35*(1-k));c.rotation.set(0,0,-.09-.7*(1-k));
  if(e>2.6&&!b.fits.in){b.fits.in=true;snd.wood(.35,1.3);snd.phrase('A4 1.5 D5 4',.085);note('corner','fits')}if(e>5.4&&!b.wide){b.wide=true;globalThis.ownClose=null;app.dispatch('camera')}if(e>7.8&&!S.end){S.end=true;note('end')}}
 function nextRoom(){if(S.room){app.dispatch('focus-room','parlor');return}if(b.keyFly)return;note('door','locked');b.signAt=performance.now();snd.lock();say(S.teas?w().h.without:w().h.notyet,4600,app.ui.t('lina'))}
 app.rough={pick(d){if(!b||!began||pouring())return;const focused=app.host.dataset.focusRoom,to=d.roomTap??(!focused&&(d.dollTo?.room??d.roomTouch));app.audio?.wake?.();
  if(d.doll)return focused?ask():void app.dispatch('focus-room','kitchen');if(d.dollTo)return;
  if(S.up&&(to==='bedroom'||to==='parlor')){return void app.dispatch('focus-room',to)}if(to==='parlor')return nextRoom();if(to==='kitchen'){note('open','kitchen');return void app.dispatch('focus-room','kitchen')}
  if(to){say(w().later,3200);knock(.02);note('later',to);return}
  if(d.thing==='fountain'){note('fountain');return void app.dispatch('touch-thing','fountain')}if(!focus())return;const p=onWall(...point,-1.6);if(!p)return;note('touch',p.slice(0,2).map(v=>+v.toFixed(1)).join(' '));
  if(focus()==='kitchen'&&S.lit&&!S.solved&&Math.abs(p[0]-DRAWN.x)<DRAWN.w/2&&Math.abs(p[1]-DRAWN.y)<DRAWN.h/2)return ask();
  if(focus()==='parlor'&&S.own.lantern&&!S.seen&&Math.abs(p[0]-O-PATCH.x)<.6&&Math.abs(p[1]-PATCH.y)<.6){knock(.012);return say(w().h.picture,5200,app.ui.t('lina'))}
  if(p[1]>1.1&&Math.abs(p[0]+1.45)<.95){sound('moon-bed');app.world.stirCurtain?.(app.state.elapsed)}
  else if(base()&&p[0]<O-.9&&p[1]>.1)sound('door-locked');else knock(p[1]>.15?.016:.009)}};
 globalThis.ownAside=(room,x)=>{if(room==='bedroom'&&b?.things.her)return b.things.her.px-O;if(room==='parlor'&&b)return b.tidy?thing('chair').px-O-.44:-1.42+(x-.80)*.2;if(room!=='kitchen'||!b)return x;const g=goal();if(g)return g[0];let at=S.lina+(x-.80)*.35;const t=S.own.set&&thing('set');if(t&&Math.abs(at-t.x)<.88){const side=[t.x-.88,t.x+.88].filter(v=>Math.abs(v)<1.75).sort((p,q)=>Math.abs(p-at)-Math.abs(q-at));at=side[0]??at}
  else if(!t&&S.own.oven){const o=thing('oven').x;if(Math.abs(at-o)<.68)at=o-.68>-1.75?o-.68:o+.68}return clamp(at,-1.75,1.75)};
 function build(house){const root=new T.Group();root.name='empty-house';root.position.set(K.x,K.y,0);root.userData.noBatch=true;house.add(root);
  const wood=craftMaterial(0x7c5140,'wood'),front=new T.Group();front.userData.noBatch=true;root.add(front);
  const shade=(parent,x,z,w_,d_)=>{const o=new T.Mesh(new T.PlaneGeometry(w_,d_),new T.MeshBasicMaterial({map:softTexture(),color:0x140a0c,transparent:true,opacity:.62,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.set(x,BOX.top+.004,z);o.renderOrder=1;parent.add(o);return o};const dishShade=shade(front,SPOTS.dish,BOX.z,.95,.95);
  const dish=new T.Mesh(new T.LatheGeometry([[.05,0],[.20,.012],[.27,.05],[.30,.085],[.285,.088],[.25,.056],[.02,.03]].map(p=>new T.Vector2(...p)),40),new T.MeshStandardMaterial({color:0xb9853f,metalness:.7,roughness:.36,side:T.DoubleSide}));
  const plate=new T.Group();plate.position.set(SPOTS.dish,BOX.top+.12,BOX.z);plate.rotation.x=.52;plate.scale.setScalar(1.55);dish.position.set(0,0,0);dish.castShadow=dish.receiveShadow=true;plate.add(dish);front.add(plate);
  const gold=new T.MeshStandardMaterial({color:0xe0ab4a,metalness:.62,roughness:.34}),disc=new T.CylinderGeometry(.062,.062,.017,20);
  const heap=new T.InstancedMesh(disc,gold,90);heap.castShadow=heap.receiveShadow=true;heap.frustumCulled=false;plate.add(heap);const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
  for(let i=0;i<90;i++){const layer=Math.floor(i/8),k=i%8,a=k*.785+layer*.52,r=(k?.115:.0)*(1-layer*.05)+((i*37)%7)*.004;e.set(((i*13)%5-2)*.05,a,((i*29)%5-2)*.05);
   m.compose(new T.Vector3(Math.cos(a)*r*1.25,.045+layer*.019,Math.sin(a)*r*1.2),q.setFromEuler(e),new T.Vector3(1,1,1));heap.setMatrixAt(i,m)}
  const flying=Array.from({length:18},()=>{const o=new T.Mesh(disc,gold);o.visible=false;o.castShadow=true;root.add(o);return o});
  const total=card(.92,.38,true);total.position.set(SPOTS.dish+2.0*SLANT,BOX.top+.13,BOX.z+2.0);total.rotation.x=-.25;front.add(total);
  const make=(id,g,tall)=>{g.name='own-'+id;g.userData.noBatch=true;root.add(g);const c=card(.86,.37);c.rotation.x=-.25;c.position.set(SPOTS[id]+2.0*SLANT,BOX.top+.13,BOX.z+2.0);root.add(c);const sh=shade(root,SPOTS[id],BOX.z,id==='set'?2.2:id==='oven'?2.0:1.5,1.6);
   return {id,g,tall,sh,card:c,x:SPOTS[id],y:BOX.top,z:BOX.z,px:SPOTS[id],py:BOX.top,pz:BOX.z,ps:MINI[id],up:0}};
  const things={oven:make('oven',buildOven(),1.1),pot:make('pot',buildPot(house),.42),set:make('set',buildSet(),.9),lantern:make('lantern',buildLantern(),.7)};
  const chairG=buildChair();chairG.userData.noBatch=true;chairG.name='own-chair';root.add(chairG);things.chair={id:'chair',g:chairG,tall:1,x:O+CORNER,y:FLOOR,z:CHAIR_Z,px:O+CORNER,py:FLOOR,pz:CHAIR_Z,ps:1,up:0};S.own.chair=true;
  const wallS=createWall(root,O),gift=china(0xf3ead8);gift.fill(1);{const g=new T.Group();g.name='own-cup';g.userData.noBatch=true;gift.scale.setScalar(1.25);g.add(gift);g.visible=false;root.add(g);things.cup={id:'cup',g,tall:.25,on:'tray',...STEP,px:STEP.x,py:STEP.y,pz:STEP.z,ps:MINI.cup,up:0}}const key=buildKey();key.visible=false;key.rotation.x=-Math.PI/2;root.add(key);
  const glow=new T.Mesh(new T.PlaneGeometry(1.9,1.2),new T.MeshBasicMaterial({map:softTexture(),color:0xff9a4a,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));glow.rotation.x=-Math.PI/2;glow.renderOrder=3;root.add(glow);
  const warm=new T.Mesh(new T.PlaneGeometry(1.7,1.9),glow.material.clone());warm.renderOrder=3;root.add(warm); // the heat on the wall behind it
  const steam=createKettleSteam(root);steam.root.scale.setScalar(.8);const cupSteam=createKettleSteam(root);cupSteam.root.scale.setScalar(.34);
  // The oven comes on wheels, with two brass rails that run out along the wall when it lands: one sees that it slides, and how far.
  const rail=new T.Group(),brass=new T.MeshStandardMaterial({color:0xb98a45,metalness:.72,roughness:.38}),wheels=[],size=new T.Box3().setFromObject(things.oven.g),scale=things.oven.g.scale.x,low=(size.min.y-things.oven.g.position.y)/scale,face=(size.max.z-things.oven.g.position.z)/scale;rail.name='own-rail';rail.userData.noBatch=true;rail.visible=false;root.add(rail);
  for(const z of [WALL+face-.34,WALL+face+.012]){const bar=new T.Mesh(new T.BoxGeometry(4.0,.030,.040),brass);bar.position.set(-.22,FLOOR+.017,z);bar.castShadow=bar.receiveShadow=true;rail.add(bar)}
  for(const x of [-2.22,1.78]){const end=new T.Mesh(new T.BoxGeometry(.05,.10,.42),brass);end.position.set(x,FLOOR+.05,WALL+face-.164);end.castShadow=true;rail.add(end)}
  for(const x of [-.32,.32]){const w_=new T.Group();w_.userData.noBatch=true;const tyre=new T.Mesh(new T.CylinderGeometry(.062,.062,.036,22),brass);tyre.rotation.x=Math.PI/2;tyre.castShadow=true;w_.add(tyre);
   for(let i=0;i<4;i++){const s=new T.Mesh(new T.CylinderGeometry(.009,.009,.012,8),new T.MeshStandardMaterial({color:0x4a2d22,roughness:.7}));s.rotation.x=Math.PI/2;s.position.set(Math.cos(i*Math.PI/2)*.034,Math.sin(i*Math.PI/2)*.034,.020);w_.add(s)}
   w_.position.set(x,FLOOR+.094,face+.012);things.oven.g.add(w_);wheels.push(w_)}note('oven box',low.toFixed(3),face.toFixed(3),(size.max.x-size.min.x).toFixed(2))
  const paint=()=>new T.MeshStandardMaterial({color:0x7d4630,roughness:1,transparent:true,opacity:0,depthWrite:false});
  // One old drawing of a room: its outline is worn but there from the start; what stood in it comes back with the warmth.
  {const c=document.createElement('canvas'),s=200;c.width=DRAWN.w*s;c.height=DRAWN.h*s;const q=c.getContext('2d'),w_=DRAWN.w*s,h_=DRAWN.h*s,l=(...p)=>{q.beginPath();q.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2){const x=p[i],y=p[i+1],a=p[i-2],b_=p[i-1];q.quadraticCurveTo((a+x)/2+(i%4?2.5:-2.5),(b_+y)/2+(i%4?-2:2.5),x,y)}q.stroke()};
   q.strokeStyle='#7d4630';q.lineCap='round';q.lineJoin='round';q.lineWidth=5;l(12,h_-14,10,60,30,26,w_*.5,12,w_-34,27,w_-11,62,w_-13,h_-12,12,h_-14);q.lineWidth=3.4;l(26,h_-16,28,h_*.40,66,h_*.40,68,h_-16);l(47,h_*.41,47,h_-18);for(const x of [41,53]){q.beginPath();q.arc(x,h_*.64,3.6,0,7);q.stroke()}
   const m_=new T.CanvasTexture(c);m_.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(DRAWN.w,DRAWN.h),new T.MeshStandardMaterial({map:m_,transparent:true,opacity:.40,roughness:1,depthWrite:false}));o.position.set(DRAWN.x,DRAWN.y,-1.646);o.renderOrder=3;o.receiveShadow=true;root.add(o);globalThis.ownDrawn=o}
  const marks=PAINTED.map(([id,x,y,size,turn])=>{const o=sign(id,paint(),size);o.position.set(x,y,-1.645);o.rotation.z=turn;o.renderOrder=4;o.receiveShadow=true;root.add(o);return {id,x,o,k:0}});
  const tiles=PANELS.map((id,i)=>{const g=new T.Group(),x=-1.94+i*.77;g.position.set(x,.475,-1.548);root.add(g);const base=glaze(0xeadfc6).clone();base.color.set(0xeadfc6);
   const slab=new T.Mesh(new T.BoxGeometry(.47,.41,.036),base);slab.castShadow=slab.receiveShadow=true;g.add(slab);const s=sign(id,new T.MeshStandardMaterial({color:TILE[id],roughness:.6}),.33);s.position.z=.0195;g.add(s);return {id,x,g,base,ink:s.material,k:0}});
  const bowlSet=new T.Group();bowlSet.visible=false;front.add(bowlSet);const bowls=GLAZES.map((c,i)=>{const g=new T.Group(),z=BOX.z+(i>1?1.5:-.6);g.position.set(SPOTS.bowls+(i%2?.36:-.36)+(z-BOX.z)*SLANT,BOX.top,z);g.rotation.x=.52;g.scale.setScalar(1.75);bowlSet.add(g);const pot=new T.Mesh(new T.LatheGeometry([[.05,0],[.13,.01],[.17,.07],[.165,.13],[.15,.13],[.145,.075],[.02,.05]].map(p=>new T.Vector2(...p)),30),craftMaterial(0xb9805d,'fabric').clone());pot.material.side=T.DoubleSide;
   const wet=new T.Mesh(new T.CircleGeometry(.148,30),glaze(c.c));wet.rotation.x=-Math.PI/2;wet.position.y=.105;pot.castShadow=true;g.add(pot,wet);return {...c,g,x:g.position.x,z}});
  const tag=card(1.5,.34);tag.rotation.x=-.25;tag.position.set(SPOTS.bowls+2.9*SLANT,BOX.top+.13,BOX.z+2.9);bowlSet.add(tag);
  const veils=ROOMS.filter(r=>r.id!=='kitchen').map(r=>{const o=new T.Mesh(new T.PlaneGeometry(4.62,3.02),new T.MeshBasicMaterial({color:0x1c1524,transparent:true,opacity:.74,depthWrite:false}));o.position.set(r.x-K.x,r.y+1.62,1.68);o.renderOrder=9;root.add(o);return {id:r.id,o}});
  const board=new T.Group();board.position.set(N.x-K.x,1.75,1.80);root.add(board);const lock=buildLock();lock.position.set(0,-.12,.10);const back=new T.Mesh(new T.BoxGeometry(.9,.16,.05),craftMaterial(0x8f5f43,'wood').clone());back.position.y=.28;back.material.transparent=true;
  for(const s of [-1,1]){const cord=new T.Mesh(new T.CylinderGeometry(.012,.012,.95,6),new T.MeshStandardMaterial({color:0xc4a36c,transparent:true}));cord.position.set(s*.36,.80,0);board.add(cord)}board.add(back,lock);board.traverse(o=>{o.renderOrder=10});
  let light,light2;house.traverse(o=>{if(o.isPointLight&&o.userData.room==='parlor')light=o;if(o.isPointLight&&o.userData.room==='bedroom')light2=o});const over=createUpstairs(root,O,UP);{const g=new T.Group();root.add(g);things.her={id:'her',g,tall:1.3,x:O-1.25,y:UP+FLOOR,z:.80,px:O-1.25,py:UP+FLOOR,pz:.80,ps:1,up:0};S.own.her=true}
  return {rail,wheels,house,root,things,heap,flying,total,glow,warm,steam,marks,tiles,bowls,veils,board,lock,light,light2,over,front,bowlSet,dish,dishShade,tag,wallS,gift,key,cupSteam,tea:house.getObjectByName('physical-tea-table'),hops:[],asked:0}}
 function begin(){const s=app.state;s.introSeen=true;s.settings.paused=false;s.cares=Math.max(1,s.cares);Object.assign(s.mischief,{item:'',spot:'',lastDay:s.day,due:false});if(app.idle)app.idle.tick=()=>{};
  for(const k of ['say','answer','tellNews','announce'])if(app[k])app[k]=()=>{};app.ui.toast=()=>{};snd.ready();app.dispatch('focus-room','kitchen');began=true;did();note('begin')}
 // After ten still seconds one thing that can be moved rocks where it stands, each time another one.
 function rocking(now){if(!here()||held||b.ev||b.keyFly||b.upKey||b.fits||S.hands_||S.seen&&!S.up||acts.length||S.drinks||now-S.since<(!S.lit||boils()?2600:6000)){return b.rock&&now-b.rockAt<900?b.rock:null}
  if(b.rock&&now-b.rockAt<900)return b.rock;if(now-(b.rockAt??0)<(!S.lit||boils()?3200:6500))return null;const can=upper()?S.filled_?[]:['lantern']:base()?lacksCup()?['cup']:S.own.lantern?['chair','lantern','cup']:[]:!S.lit?['oven']:boils()?['set']:!S.solved?['oven']:S.own.pot&&thing('pot').on!=='oven'?['pot']:[],q=can.filter(id=>S.own[id]);if(!q.length)return null;
  b.rock=thing(q[(b.rocked=(b.rocked??-1)+1)%q.length]);b.rockAt=now;if(b.rock.id==='set'){b.ringAt=now;snd.china(.22,1.1)}else if(b.rock.id==='oven'&&!S.lit)snd.knob();else snd.wood(.07,1.5);note('rocks',b.rock.id);return b.rock}
 function moveThings(now,dt){const k=1-Math.exp(-dt*16),rocks=rocking(now);
  for(const t of Object.values(b.things)){const mine=held?.drag&&held.t===t,o=b.things[t.on];if(t.on==='chair'&&o){t.x=o.px+.02;t.y=SEAT;t.z=o.pz+.03}if(o&&(t.on==='oven'||t.on==='set')){t.x=o.px+t.dx;t.z=(t.on==='oven'?WALL:o.pz)+t.dz;t.y=o.py+(t.on==='oven'?HOB:TOP+.012)}
   const size=S.own[t.id]&&t.on!=='tray'?1:MINI[t.id]??1,up_=mine?(t.id==='oven'||t.id==='chair'||t.id==='lantern'?.02:t.id==='set'?.10:.20):0;t.up+=(up_-t.up)*(1-Math.exp(-dt*16));
   if(t.fly){const f=(now-t.fly.at)/720,e=ease(f);t.px=t.fly.x+(t.x-t.fly.x)*e;t.py=t.fly.y+(t.y-t.fly.y)*e+Math.sin(Math.PI*clamp(f,0,1))*.55;t.pz=t.fly.z+(t.z-t.fly.z)*e;t.ps=t.fly.s+(size-t.fly.s)*e;if(f>=1){t.fly=null;knock(.03);settled=now+60;if(t.id==='set'){S.behind=true;setSecond()}}}
   else{const quick=t.on&&t.on!=='floor'&&!mine?1:k;t.px+=(t.x-t.px)*quick;t.py+=(t.y-t.py)*quick;t.pz+=(t.z-t.pz)*quick;t.ps+=(size-t.ps)*k}
   const shake=t.shake?Math.max(0,1-(now-t.shake)/500):0;t.g.position.set(t.px+Math.sin(now*.05)*.016*shake,t.py+t.up,t.pz);t.g.scale.setScalar(t.ps);{// What is carried hangs back behind the finger, swings once or twice and settles; heavy things lean a little.
    const gain={pot:.20,cup:.20,lantern:.07,chair:.055,set:.018,oven:.012}[t.id]??0,vx=dt>0?(t.px-(t.wasX??t.px))/dt:0;t.wasX=t.px;let left=Math.min(dt,.1);const to=t.fly?0:clamp(-vx*gain,-.34,.34);t.sw??=0;t.sv??=0;while(left>0){const h=Math.min(left,.016);left-=h;t.sv+=((to-t.sw)*120-t.sv*7.5)*h;t.sw+=t.sv*h}
    const r=rocks===t?Math.sin((now-b.rockAt)*.017)*Math.max(0,1-(now-b.rockAt)/900):0;t.g.rotation.z=Math.sin(now*.045)*.05*shake+t.sw+r*(t.id==='oven'||t.id==='set'?.018:.075);t.g.position.x+=r*.03}
   if(t.id==='cup')t.g.visible=Boolean(S.own.cup&&S.room&&focus()&&(t.on!=='tray'||!globalThis.ownClose));if(!t.card)continue;t.card.userData.write(n(PRICE[t.id]));{const k=t.afford=(t.afford??1)+((S.coins>=PRICE[t.id]?1:.34)-(t.afford??1))*.1;t.card.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=k}})}const shown=Boolean(focus())&&!globalThis.ownClose&&!S.own[t.id]&&near(t);t.g.visible=S.own[t.id]||shown;t.card.visible=shown;t.sh.visible=shown}
  {const o=b.things.oven,on=S.own.oven&&!o.fly;b.railK=(b.railK??0)+((on?1:0)-(b.railK??0))*(1-Math.exp(-dt*5));b.rail.visible=b.railK>.02;b.rail.scale.x=Math.max(.02,b.railK);b.rail.position.x=o.px*(1-b.railK);for(const w_ of b.wheels){w_.visible=on;w_.rotation.z=-o.px/.062}}
  const u=b.things.set.g.userData,p=pouring();{const a=b.arch??=app.world.scene.getObjectByName('kitchen-arch');if(a)a.visible=!p}u.cups.visible=!p;b.things.pot.g.visible=!p;if(S.wasDrinks&&!S.drinks&&!S.carry){S.carry=true;act({name:'puts her cup down',stand:stands(.28),hand:()=>setAt(.28),touch(){S.carry=false;snd.china(.35,1.1)}})}S.wasDrinks=S.drinks;u.hers.cup.visible=!S.drinks&&!S.carry;{const j=b.ringAt?Math.max(0,1-(now-b.ringAt)/600):0;u.guest.visible=S.two!=='hand'&&!S.own.cup;u.guest.position.x=S.two==='set'?-.27:.05;u.guest.position.y=.772+Math.abs(Math.sin(now*.02))*.035*j;u.guest.rotation.z=Math.sin(now*.04)*.10*j}b.front.visible=Boolean(focus())&&!upper()&&!globalThis.ownClose;b.front.position.x+=(base()-b.front.position.x)*(app.host.dataset.focusRoom?1-Math.exp(-dt*7):0)}
 function moveCoins(now){b.hops=b.hops.filter(h=>{if(h.o&&now-h.at>=520){h.o.visible=false;S.shown+=h.worth;if(h.worth>0||b.hops.length%3===0)snd.coin();return false}return true});
  for(const h of b.hops){if(now<h.at)continue;h.o??=b.flying.find(o=>!o.visible);if(!h.o){h.o={visible:false,position:new T.Vector3(),rotation:new T.Euler()};continue}
   const f=clamp((now-h.at)/520,0,1);h.o.visible=true;h.o.position.set(...h.from.map((v,i)=>v+(h.to[i]-v)*f));h.o.position.y+=Math.sin(Math.PI*f)*.6;h.o.rotation.set(f*9+h.spin,h.spin,0)}
  if(!b.hops.length)S.shown=S.coins;b.heap.count=clamp(S.shown,0,90);b.total.userData.write(n(Math.max(0,S.shown)));b.total.visible=S.shown>0;{const w_=S.shown>0||b.hops.length||Object.values(b.things).some(q=>PRICE[q.id]&&!S.own[q.id]&&near(q));b.dishK=(b.dishK??1)+((w_?1:0)-(b.dishK??1))*.12;for(const o of [b.dish,b.heap,b.dishShade])if(o){o.visible=b.dishK>.02;if(o===b.dish)o.scale.setScalar(Math.max(.02,b.dishK))}}const j=b.dishAt?Math.max(0,1-(now-b.dishAt)/420):0;b.heap.position.y=Math.abs(Math.sin(now*.03))*.03*j}
 function heat(now,dt){const o=b.things.oven,on=S.own.oven&&S.lit,f=(on?ease((now-S.litAt)/1400):0)*(1+.5*(b.flare?Math.max(0,1-(now-b.flare)/700):0)),flick=.86+.09*Math.sin(now*.0037)+.05*Math.sin(now*.0091);
  o.g.pane.emissiveIntensity+=(f*1.25*flick-o.g.pane.emissiveIntensity)*.2;b.glow.position.set(o.px,FLOOR+.018,-.30);b.glow.material.opacity=.8*f*flick;b.warm.position.set(o.px,1.50,-1.60);b.warm.material.opacity=.42*f*(.96+.04*flick);
  for(const m of b.marks){const off=Math.abs(o.px-m.x),warm=on&&!o.fly&&now-S.litAt>1800,want=S.found.has(m.id)?1:!warm?S.found.size?.46:0:off<HEAT?1:Math.max(S.found.size?.46:0,.52*clamp(1-(off-HEAT)/.55,0,1));
   m.k=m.k<want?Math.min(want,m.k+dt/1.6):Math.max(want,m.k-dt/1.2);if(m.k>.95&&!S.found.has(m.id))foundSign(m);m.o.material.opacity=.86*ease(m.k)}
  for(const t of b.tiles){t.k+=((S.down.has(t.id)?1:0)-t.k)*(1-Math.exp(-dt*18));const h=t.back?clamp((now-t.back)/420,0,1):1,dent=h<1?Math.sin(Math.PI*h):0;t.g.position.z=-1.548-.028*t.k-.016*dent;t.g.position.x=t.x+(h<1?Math.sin(h*26)*.012*(1-h):0);t.base.color.set(0xeadfc6).lerp(DYE.set(DOWN[t.id]??0xeadfc6),t.k);t.ink.color.set(TILE[t.id]).lerp(DYE.set(0xf6ead0),t.k)}
  const ready=on&&S.own.pot&&b.things.pot.on==='oven'&&!(held?.drag&&held.t===b.things.pot)&&!pouring();if(!ready)S.boilAt=0;else S.boilAt||=now;
  const p=b.things.pot;b.steam.root.position.set(p.px+.10,p.py+.36,p.pz);b.steam.root.scale.setScalar(S.filled?1.25:.8);b.steam.update(app.state.elapsed,Boolean(boiling()),app.state.settings.reducedMotion);
  for(const d of b.dyes??[])d.m.color.copy(d.from).lerp(d.to,ease((now-d.at)/900));b.bowlSet.visible=Boolean(!pouring()&&!b.ev&&!base()&&S.lit&&!(b.once_||=Boolean(S.boilAt))&&!S.teas);b.tag.userData.label(w().tag);
  snd.score(b.ev||b.keyFly||S.key==='shown'||b.metAt||S.seen||S.cup?'quiet':S.room?'dark':boiling()||pouring()||S.teas?'water':S.solved?'signs':S.lit?'warm':'empty');if(snd.running())snd.hold('running',pouring()?0:base()?.010:.026,{as:'fountain',rate:.80,from:0,to:7});snd.hold('hush',base()?.0065:.0045,{as:'air',from:.5,to:7.5});snd.hold('stove',S.lit&&!S.seen?(base()?.008:.045):0,{as:'fire',from:.5,to:13.5,high:420});
  const boil=S.boilAt?clamp((now-S.boilAt)/3500,0,1):0;snd.hold('kettle',(S.teas?.02:pouring()?.035:.11)*boil*boil*(base()?0:1),{rate:1.12+.1*boil,from:3,to:9.5,high:480});
  const cups=app.state.activities.active?.cups??[],full=cups.reduce((a,c)=>a+c.fill,0),runs=pouring()&&full>(b.full??0)+1e-5;b.full=full;if(runs)b.runs=now;const c0=cups.find(c=>c.id===app.state.activities.active?.aimedCup)??cups[0];snd.hold('running',now-(b.runs??-9e9)<130?1.15:0,{as:'pour',rate:.92+.26*(c0?.fill??0),from:0,to:7});
  for(const c of b.bowls){const d=c.nod?Math.max(0,1-(now-c.nod)/360):0;c.g.position.y=BOX.top+Math.sin(Math.PI*d)*.05}}
 function rooms(now,dt){const f=S.room?ease((now-b.roomAt)/1700):0,L=b.things.lantern,lit=S.own.lantern&&!L.fly&&IN.lantern==='parlor';b.glim=(b.glim??0)+((lit||b.fits?1:0)-(b.glim??0))*(1-Math.exp(-dt*2.2));
  for(const v of b.veils)if(v.id==='parlor'){v.o.material.opacity=.74*(1-f)+f*(.04+.76*(1-b.glim));v.o.visible=v.o.material.opacity>.01}
  const flame=1+.05*Math.sin(now*.0061)+.03*Math.sin(now*.0157);globalThis.ownLamp.parlor=.02+.02*f+.66*b.glim*flame;L.g.pane.emissiveIntensity=Math.max(b.glim,b.glow2??0)*1.5*flame;if(b.light&&b.glim>.01&&IN.lantern==='parlor'){b.light.position.set(N.x-0+L.px-O,N.y+L.py+LIGHT_Y+.25,L.pz+.1)}
  b.board.visible=f<.98;b.board.traverse(o=>{if(o.material)o.material.opacity=1-f});b.board.rotation.z=b.signAt?Math.sin((now-b.signAt)*.012)*.07*Math.max(0,1-(now-b.signAt)/1100):0;
  if(!S.room)return;const c=b.things.chair,cup=b.things.cup,s=thrown(L.px-O,L.pz,c.px-O),m=lit?meets(s):0,set=cup.on==='chair'&&!cup.fly&&!(held?.t===cup);S.meet=m;
  if(m>.85&&set&&!held?.drag){b.metAt??=now;if(now-b.metAt>900&&!S.seen){S.seen=1;b.seenAt=now;note('seen',c.px.toFixed(2),L.px.toFixed(2),L.pz.toFixed(2));look(-.2,60000,true);snd.whole();did()}}else if(!S.seen)b.metAt=null;
  // The shadow is right but there is no cup: somebody sits down, lifts an empty hand, and is gone again. The player did nothing here, so Lina's 13 seconds go on.
  if(m>.85&&!set&&!S.seen&&!held?.drag){b.wants??=now;if(!b.wantSaid&&now-b.wants>700){b.wantSaid=true;snd.creak();note('empty hand');look(-.2,3200,true)}if(now-b.wants>9500){b.wants=now;b.wantSaid=false}}else if(!S.seen){b.wants=null;b.wantSaid=false}
  {const w_=lit&&!S.seen&&Math.abs(L.px-O-b.wallS.patch.position.x+O)<.46&&L.pz<.86;b.old=clamp((b.old??0)+(w_?dt/1.7:-dt/7),0,1);if(b.old>.9&&!b.oldSeen){b.oldSeen=true;note('old picture');snd.phrase('D4 2 F4 2',.07);S.oldAt=now;did()}b.wallS.old.material.opacity=S.seen?0:.62*ease(b.old)}
  const e=S.seen?(now-b.seenAt)/1000:-1,once=(k,at,f)=>{if(e>=at&&!b[k]){b[k]=now;f()}},there=e<0?0:ease(e/1.3)*(1-ease((e-7.2)/1.4));
  once('near',2.0,()=>{const h=b.house.position;globalThis.ownClose=(w_,h_)=>leanFraming(w_,h_,[h.x+K.x+O-.40,h.y+1.14,h.z+c.pz],[2.95,2.4],.98,(_,H)=>({top:H*.14,bottom:H*.24}));app.dispatch('focus-room','parlor')});
  if(e>0)b.gift.fill(1-ease((e-3.6)/2.2));once('clink',6.2,()=>{S.cup=true;snd.china(.5,1.1);note('cup','is empty')});once('face',7.2,()=>{const h=b.house.position,p=app.world.scene?.position;look(-1.0,3400);globalThis.ownClose=(w_,h_)=>leanFraming(w_,h_,[h.x+N.x-1.40,h.y+N.y+.93,h.z+.88],[1.15,1.05],.98,(_,H)=>({top:H*.16,bottom:H*.26}));app.dispatch('focus-room','parlor')});
  once('says',7.9,()=>{b.cupAt=now;});once('back',9.9,()=>{b.tidy=now;S.face=null;const h=b.house.position;globalThis.ownClose=(w_,h_)=>leanFraming(w_,h_,[h.x+K.x+c.px-.30,h.y+.80,h.z+c.pz+.2],[1.75,1.4],.97,(_,H)=>({top:H*.16,bottom:H*.28}));app.dispatch('focus-room','parlor')});
  once('turns',12.6,()=>{b.turnAt=now;snd.china(.25,1.2)});if(b.turnAt)b.things.cup.g.rotation.y=-.85*ease((now-b.turnAt)/900);
  once('sits',.45,()=>snd.creak());once('lifts',2.8,()=>snd.china(.22,1.25));
  once('keyAt_',14,()=>{S.key='shown';note('key','shown');snd.glass(.25)});if(S.key==='shown'){b.key.visible=true;b.key.scale.setScalar(1.3);b.key.position.set(...saucerAt());const k=(e-14)%5;b.key.rotation.set(-Math.PI/2,0,.5+(k<.5?Math.sin(k*38)*.16*(1-k*2):0))}
  const g_=b.wants&&!S.seen?(now-b.wants)/1000-.7:-1,wants=g_>0&&g_<5.2?[ease(g_/1.1)*(1-ease((g_-4.1)/1.0)),ease((g_-1.4)/.9)*(1-ease((g_-3.3)/.6))]:null;
  const ghost=S.seen||!lit?0:.46*Math.pow(m,1.4)*(set?1.25:1);b.wallS.floor.material.opacity=S.up?0:.95*b.glim*clamp(1.35-Math.abs(L.px-O-STOOD)/1.0,0,1);if(m>.5&&!b.half&&!S.seen&&lit){b.half=true;snd.phrase();note('the shadow begins')}
  b.wallS.update({lx:L.px-O,lz:L.pz,cx:c.px-O,seated:wants?Math.max(wants[0],ghost):S.seen?there:ghost,empty:!S.seen,cup:set,sip:wants?wants[1]:clamp((e-2.6)/1.0,0,1)*(1-clamp((e-6.0)/.6,0,1)),time:now/1000,light:b.fits?0:b.glim});keyUp(now)}
 function teas(now){const a=app.state.activities.active;if(a?.phase==='served'&&!S.served){S.served=true;b.servedAt=now}
  if(a&&S.served&&!a.result?.wish&&now-b.servedAt>1500)app.leaveWork('tea');
  S.drinks=app.state.dolls.find(d=>d.id==='lina')?.action==='tea';
  if(!a&&S.served){S.served=false;S.teas++;b.teaAt=now;thing('set').g.userData.guest.fill(1);}
  if(b.teaAt&&!S.own.cup&&!b.ev&&!acts.length&&!S.carry&&now-b.teaAt>2600&&(!S.drinks||!app.host.dataset.focusDoll||now-b.teaAt>9000))b.ev={t:now};if(b.ev)secondCup(now);keyFlies(now);
  const [x,y,z]=guestAt(),c=thing('cup'),table=b.teaAt&&!S.own.cup&&!pouring(),at_=c.g.visible&&!S.cup,k=at_?Math.sqrt(1.25*c.ps):1;
  if(table)b.cupSteam.root.position.set(x+.03,y+.10,z);else if(at_)b.cupSteam.root.position.set(c.px+.03,c.py+.15*c.ps,c.pz);b.cupSteam.root.scale.setScalar(.34*k);b.cupSteam.update(app.state.elapsed,Boolean(table||at_),app.state.settings.reducedMotion)}
 function words(now){if(pouring()||!began)return '';if(S.end){who='';return w().open}if(S.up){if(b.sameAt&&now-b.sameAt<3800){who=app.ui.t('lina');return w().h.same}if(now<hintUntil)return hint;who='';if(b.fits||S.hands_||!upper())return '';who=app.ui.t('lina');return now-S.since>14000?w().h.near:now-(b.upAt??=now)<7000?w().h.up:''}if(S.seen){who=app.ui.t('lina');return b.cupAt&&now-b.cupAt<3600?w().h.seen:''}if(now<hintUntil)return hint;who='';if(!app.host.dataset.focusRoom)return b.keyFly||S.room||b.teaAt?'':w().home;if(b.ev&&now-b.ev.t>6500){who=app.ui.t('lina');return w().h.key}if(b.ev||!focus())return '';
  if(base()){if(!S.own.lantern){who=app.ui.t('lina');return w().h.dark}return now-S.since>11000?lacksCup()||thing('chair').x-O<=.85&&thing('cup').on==='tray'&&S.meet>.12?w().carry:w().push:''}
  if(!S.own.oven&&!S.own.pot){who=app.ui.t('lina');return w().first}if(S.own.oven&&!S.lit)return w().light;if(boils())return w().boil;return now-S.since>16000&&!S.teas&&!b.told?w().ask:''}
 const boils=()=>boiling()&&S.own.set&&!S.teas;
 function frame(now){requestAnimationFrame(frame);if(!app.world)return;
  if(!b){const house=app.world.scene.getObjectByName('sewing-ceiling-cutaway')?.parent;if(!house)return;b=build(house);slip=document.createElement('p');slip.className='own';slip.setAttribute('role','status');slip.hidden=true;document.body.append(slip)}
  const dt=Math.min(.6,(now-(frame.was??now))/1000);frame.was=now;if(!began&&app.session.entered)begin();
  if(held?.drag&&held.point)follow();if(settled&&now>settled){settled=0;mark()}
  moveThings(now,dt);moveCoins(now);heat(now,dt);rooms(now,dt);bedroom(now,dt);cornerFits(now);teas(now);
  if(S.room&&b.visit!==focus()&&focus()){b.visit=focus();app.world.setVisit?.(S.up?{id:'lina',room:'bedroom'}:b.visit==='parlor'?{id:'lina',room:'parlor'}:null)}
  document.body.classList.toggle('own-close',Boolean(globalThis.ownClose));
  // With nothing on the table the house comes down into its place.
  {const f=focus(),bare=f&&f!=='bedroom'&&!b.hops.length&&!(S.shown>0)&&!Object.values(b.things).some(q=>PRICE[q.id]&&!S.own[q.id]&&near(q))?.62:LIFT;if(f&&bare!==globalThis.ownLift&&!globalThis.ownClose&&!pouring()&&!held){if(b.lower!==bare){b.lower=bare;b.lowerAt=now}else if(now-b.lowerAt>700){globalThis.ownLift=bare;app.dispatch('focus-room',f)}}}
  const text=words(now),key=who+text+rtl();if(text&&slip.dataset.key!==key){slip.dataset.key=key;slip.dir=rtl()?'rtl':'ltr';slip.replaceChildren();if(who){const q=document.createElement('b');q.textContent=who+': ';slip.append(q)}slip.append(text);slip.classList.toggle('wood',!who)}slip.hidden=!text}
 window.ownPlace=(x,z,tall)=>{const t=thing('lantern');return screen(O+x,lvl()+FLOOR+(tall??t.tall*.5),z)};window.ownAnswer=solution;
 window.ownState=()=>{const at=t=>screen(t.px,t.py+t.tall*t.ps*.5,t.pz);return {...S,found:[...S.found],down:[...S.down],focus:app.host.dataset.focusRoom,pouring:pouring(),boiling:Boolean(boiling()),began,words:slip?.hidden?'':slip?.textContent,
  things:Object.fromEntries(Object.values(b.things).map(t=>[t.id,{at:at(t),on:t.on,x:+t.x.toFixed(2),z:+t.z.toFixed(2),own:Boolean(S.own[t.id])}])),tiles:Object.fromEntries(b.tiles.map(t=>[t.id,screen(t.x,.475,-1.53)])),
  bowls:Object.fromEntries(b.bowls.map(o=>[o.id,screen(o.x+b.front.position.x,BOX.top+.1,o.z)])),takeAt:screen(...takeAt()),cupOn:b.things.cup.on,chairAt:screen(b.things.chair.px,SEAT,b.things.chair.pz),event:Boolean(b.ev),tilesDown:[...S.down],spots:Object.fromEntries(PAINTED.map(([id,x])=>[id,screen(x,.6,-.68)])),hob:screen(b.things.oven.x-.23,HOB,WALL+.19),
  table:screen(b.things.set.x,TOP,b.things.set.z),floor:screen(-1.1,FLOOR,.2),dish:screen(...dishAt()),window:screen(-1.45,1.9,-1.5),wall:screen(.1,2.0,-1.6),well:screen(WELL[0],.05,WELL[1]),next:screen(N.x-K.x,1.7,1.8),up:screen(0,4.6,1.7),lina:app.world.project('lina',.8),herAt:screen(b.things.her.px,UP+.62,b.things.her.pz),her:[+(b.things.her.px-O).toFixed(2),+b.things.her.pz.toFixed(2)],corner_:screen(...b.over.pocketAt()),coat:screen(O+COAT.x,UP+.75,COAT.z)}};
 requestAnimationFrame(frame);
}
