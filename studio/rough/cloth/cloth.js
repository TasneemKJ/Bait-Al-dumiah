// ROUGH, for a test only: "The unfinished cloth" (studio/design/2026-12-29-the-unfinished-cloth.md). build.mjs puts this in
// place of the empty debug seam of a test build; nothing in src/ knows of it, so no player's copy can hold it.
import * as T from 'three';
import {ROOMS} from '../../../src/content.js';
import {box,ball,cylinder,line,ring,palette,finished} from '../../../src/render/primitives.js';
import {seatHeight} from '../../../src/render/sofa.js';
import {buildItem} from '../../../src/render/mischief-art.js';
import {hanging,TABLE} from '../supper/supper.js';
import {createBoard,THREAD,THINGS} from './board.js';
const WORDS={
 en:{open:"Three dolls live here. In their portrait, a fourth chair is empty. Last night Noor's quilt was torn.",
  card:"This morning the quilt is mended, and none of the three did it. In the night four lamps ran dry. Beside one of them, someone sat and sewed. When you know which, light it again.",
  lina:'I left my wool stretched across the sofa, end to end. In the morning it had not moved.',
  noor:'We each sewed a row for Sami once. He keeps that cloth on the drawers by the machine.',
  sami:'A stitch leans toward the hand that pulls it. I set my lamp on the other side, or I sew in my own shadow.',
  turn:'Touch a cloth to turn it over.',back:'Back',light:'Light it for the night',leave:'Not this one',
  burned:'The lamp burned until morning. Nobody came. Whoever sits on this chair has the light on their left.',
  burnedWool:"The lamp burned until morning. Nobody came. Lina's wool still lay across the whole sofa.",lift:'Lift the tablecloth.',
  moon:'Three marks are sewn. The moon is only drawn. Which thread is it waiting for?',again:'Look at the two cloths',rub:'Run your finger over the moon.',
  undone:'In the morning the moon was unpicked, and the thread wound back on its spool.',things:'The small things this house had lost, back in one row.',knock:'Two knocks on the closed door, from inside.',end:'The end of this chapter.'},
 ar:{open:'تسكن هنا ثلاث دمى. وفي صورتها كرسيّ رابع خالٍ. وفي الليلة الماضية كان لحاف نور ممزّقًا.',
  card:'في هذا الصباح وجدوا اللحاف مرتوقًا، ولم يرتقه أحد من الثلاثة. ونفد في الليل زيت أربعة مصابيح. قرب واحد منها جلس من خاط. حين تعرف أيّها هو، أشعله من جديد.',
  lina:'تركتُ صوفي ممدودًا على الأريكة من طرف إلى طرف. وفي الصباح لم يكن قد تحرّك.',
  noor:'خاط كلّ منّا مرّة صفًّا لسامي، وهو يحتفظ بذلك القماش على الأدراج قرب الماكينة.',
  sami:'تميل الغرزة إلى جهة اليد التي تسحبها. وأضع مصباحي في الجهة الأخرى، لئلّا أخيط في ظلّ يدي.',
  turn:'انقر على القماش لتقلبه.',back:'رجوع',light:'أشعله هذه الليلة',leave:'ليس هذا',
  burned:'ظلّ المصباح مضاءً حتى الصباح، ولم يأتِ أحد. من يجلس على هذا الكرسيّ يأتيه الضوء من يساره.',
  burnedWool:'ظلّ المصباح مضاءً حتى الصباح، ولم يأتِ أحد. وكان صوف لينا ما زال ممدودًا على الأريكة كلّها.',lift:'ارفع غطاء الطاولة.',
  moon:'خيطت ثلاث علامات، والقمر مرسوم فقط. أيّ خيط ينتظر؟',again:'انظر إلى القماشين',rub:'مرّر إصبعك على القمر.',
  undone:'في الصباح كان القمر منقوضًا، والخيط ملفوفًا على بكرته.',things:'عادت الأشياء الصغيرة التي فقدها البيت، في صفّ واحد.',knock:'دقّتان على الباب المغلق، من الداخل.',end:'نهاية هذا الفصل.'}};
const DOLLS=['lina','noor','sami'],START={lina:'kitchen',noor:'bedroom',sami:'studio'};
// The four lamps, in the house's own measures of each room.
const LAMPS={kitchen:[-1.00,.772,.20],parlor:[-1.00,.56,-.36],studio:[-1.22,.832,-.48],bedroom:[-.84,.56,1.00]},RIGHT='kitchen';
const CLOSE={'supper-table':{at:[-2.4-.53,.36,.4],size:[.86,.62,.5],room:'kitchen'},'closed-door':{at:[-.14,1.16,-1.27],size:[.42,.60,.2],room:'parlor'}};
const css=`.objective,.house-status,.time-tools,.porter-bell,.visitor-hint,.object-ribbon,.resident-name,.scene-caption,
.scene-response,.object-controls,.toast,.key-ring .ring-key:not([data-key=house]){display:none!important}
.clo{position:absolute;z-index:4;background:#2e273bf2;color:#f3e5d2;border:1px solid #7d6577;pointer-events:none;margin:0;
 font:16px/1.4 Georgia,"Times New Roman",serif;box-sizing:border-box}
.clo[dir=rtl]{font-family:Tahoma,Arial,sans-serif}.clo[hidden]{display:none!important}
.clo-card{top:max(16px,env(safe-area-inset-top));inset-inline:16px;max-width:380px;padding:11px 14px;border-radius:4px 14px 14px 4px;font-size:15px}
.clo-slip{inset-inline:16px;bottom:max(92px,calc(env(safe-area-inset-bottom) + 92px));max-width:380px;padding:9px 13px;font-size:14.5px;line-height:1.35;border-radius:12px}
.clo-slip.high{bottom:auto;top:max(16px,env(safe-area-inset-top))}
.clo-slip.low{bottom:max(76px,calc(env(safe-area-inset-bottom) + 76px))}
.clo-slip span{display:block}.clo-slip span+span{margin-top:6px}.clo-slip b{color:#e8b7a4;font-weight:600}
.clo-ask{position:absolute;z-index:5;inset-inline:0;bottom:max(18px,calc(env(safe-area-inset-bottom) + 18px));display:flex;gap:10px;justify-content:center;pointer-events:none}
.clo-ask button{pointer-events:auto;min-height:48px;padding:0 18px;border-radius:12px;border:1px solid #7d6577;background:#f3e5d2;color:#3b2f45;font:600 16px Georgia,serif}
.clo-ask button.no{background:#2e273bf2;color:#f3e5d2}.clo-ask[dir=rtl] button{font-family:Tahoma,Arial,sans-serif}.clo-ask[hidden]{display:none}
.clo-pad{position:absolute;inset:0;z-index:3;touch-action:none;pointer-events:auto!important}.clo-pad[hidden]{display:none}
.near .key-ring{visibility:hidden}
.clo-dark{position:fixed;inset:0;z-index:50;display:grid;place-items:center;background:#0d0a14;color:#e9dcc6;padding:34px;
 font:22px/1.55 Georgia,serif;text-align:center;opacity:0;pointer-events:none}.clo-dark span{max-width:420px}.clo-dark[dir=rtl]{font-family:Tahoma,Arial,sans-serif}`;
const NIGHT=160;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const at=(root,id,[x,y,z])=>{const r=ROOMS.find(a=>a.id===id),g=new T.Group();g.position.set(r.x+x,r.y+y,z);root.add(g);return g};
// A small oil lamp: brass foot, a glass chimney gone black inside, no oil. Lit, it has a flame and a warm glass.
function oilLamp(g,k=1){g.scale.setScalar(k);cylinder(g,0,.015,0,.085,.03,palette.gold);cylinder(g,0,.075,0,.070,.09,0xb98b57,.75);cylinder(g,0,.130,0,.045,.022,palette.gold);
 const glass=new T.MeshStandardMaterial({color:0x5a4d4a,roughness:.35,transparent:true,opacity:.78}),chimney=new T.Mesh(new T.LatheGeometry([[.036,0],[.058,.06],[.052,.11],[.032,.17],[.030,.23]].map(p=>new T.Vector2(...p)),18),glass);
 glass.side=T.DoubleSide;chimney.position.y=.14;g.add(chimney);const flame=ball(g,0,.215,0,.019,.043,.019,0xffd98a);flame.material=new T.MeshBasicMaterial({color:0xffe0a0});flame.castShadow=false;flame.visible=false;
 const glow=new T.PointLight(0xffb667,0,3.4,1.5);glow.position.set(0,.26,.10);g.add(glow);
 return {g,set(k){flame.visible=k>0;flame.scale.y=.043*(1+.10*Math.sin(performance.now()/90));glow.intensity=k*2.6;glass.color.set(k>0?0xffd9a0:0x5a4d4a);glass.opacity=k>0?.35:.78;glass.emissive.setRGB(k*.5,k*.30,k*.10)}}}
// The closed door's two brass rings, over the door's own: struck from inside, they jump from the wood and swing back.
const KNOCKS=[2.7,3.45];
function doorRings(root){const g=[-1,1].map(s=>{const o=new T.Group();o.position.set(s*.11,1.244,-1.282);root.add(o);ring(o,0,-.044,0,.045,.0105,palette.gold);return o});
 return t=>{const since=t-(t>=KNOCKS[1]?KNOCKS[1]:KNOCKS[0]),k=since<0?0:Math.exp(-since*3.2)*Math.abs(Math.cos(since*8.5));g.forEach((o,i)=>{o.rotation.x=-k*(i?1.05:1.25);o.updateMatrix();o.updateMatrixWorld(true)})}}
function dressRooms(root){
 const lamps={};for(const id of Object.keys(LAMPS))lamps[id]=oilLamp(at(root,id,LAMPS[id]),1.25);
 for(const [room,x,z] of [['parlor',-1.00,-.36],['bedroom',-.84,1.00]]){const stool=at(root,room,[x,.12,z]);cylinder(stool,0,.41,0,.17,.05,palette.wood);for(let i=0;i<3;i++)line(stool,[Math.cos(i*2.1)*.12,.40,Math.sin(i*2.1)*.12],[Math.cos(i*2.1)*.15,0,Math.sin(i*2.1)*.15],.018,palette.wood)}
 // Lina's wool, one thread from the ball on the left to the far end of the sofa.
 const wool=at(root,'parlor',[0,0,0]),pts=[];for(let i=0;i<=26;i++){const x=-.30+i*.062,z=-.40+.05*Math.sin(i*.9);pts.push(new T.Vector3(x,seatHeight(x,z)+.022,z))}
 const strand=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),90,.013,6),finished(0x4f8a78,'knit'));strand.castShadow=true;wool.add(strand);
 ball(wool,1.30,seatHeight(1.24,-.40)+.075,-.40,.085,.08,.085,finished(0x4f8a78,'knit'));
 // The mend on the quilt, and Sami's cloth hanging over the drawers beside the machine.
 // The quilt hangs over the foot of the bed, the mended place in front.
 const mend=at(root,'bedroom',[-.06,.83,.735]);box(mend,0,0,0,.96,.52,.022,finished(0x9d8099,'knit'),true);box(mend,0,.262,-.11,.96,.022,.24,finished(0x9d8099,'knit'),true);
 box(mend,0,-.02,.012,.84,.22,.012,finished(0xc98a94,'linen'),true);
 for(const y of [.09,-.13])for(let i=0;i<8;i++)line(mend,[-.35+i*.10+.022,y-.042,.022],[-.35+i*.10-.022,y+.042,.022],.011,THREAD.blue);
 const cloth=at(root,'studio',[1.50,.51,-.205]);box(cloth,0,0,0,.60,.46,.016,finished(0xe9d9c2,'linen'),true);box(cloth,0,.235,-.09,.60,.016,.20,finished(0xe9d9c2,'linen'),true);
 [['red',.13],['green',0],['gold',-.13]].forEach(([c,y])=>{ball(cloth,-.22,y,.012,.030,.030,.010,THREAD[c]);for(let i=0;i<7;i++)line(cloth,[-.13+i*.055-.012,y-.035,.014],[-.13+i*.055+.012,y+.035,.014],.009,THREAD[c])});
 return lamps}
function supperTable(root){
 const {w,d,top}=TABLE,g=at(root,'kitchen',[TABLE.x,0,TABLE.z]);box(g,0,top,0,w,.012,d,0xf1e4cf);
 const front=hanging(w,.4);front.position.z=d/2;g.add(front);const back=hanging(w,2);back.position.z=-d/2;back.rotation.y=Math.PI;g.add(back);
 for(const s of [-1,1]){const side=hanging(d,1+s);side.position.x=s*w/2;side.rotation.y=s*Math.PI/2;g.add(side)}
 g.traverse(o=>{if(o.material?.vertexColors)o.material.emissive=new T.Color(0xffa24d),o.material.emissiveIntensity=0});
 const cloths=[];g.traverse(o=>{if(o.fold)cloths.push(o)});
 const under=new T.Group();g.add(under);ball(under,.16,.19,-.04,.27,.075,.20,finished(0xb0708a,'velvet'));
 const linen=box(under,.16,.268,-.02,.30,.022,.24,finished(0xe9d9c2,'linen'),true);linen.rotation.y=.18;for(const [x,z,c] of [[.07,-.08,'green'],[.24,-.10,'blue'],[.25,.05,'red']])ball(under,x,.284,z,.028,.008,.028,THREAD[c]);
 const lamp=new T.Group();lamp.position.set(-.33,.135,.02);under.add(lamp);const lit=oilLamp(lamp,1.35);
 THINGS.forEach((id,i)=>{const item=buildItem(id),b=new T.Box3().setFromObject(item),z=b.getSize(new T.Vector3()),k=.10/Math.max(z.x,z.y,z.z),h=new T.Group();h.position.set(-.18+i*.098,.126,.30);
  item.scale.multiplyScalar(k);item.position.set(-(b.min.x+b.max.x)/2*k,-b.min.y*k,-(b.min.z+b.max.z)/2*k);h.add(item);under.add(h)});
 under.visible=false;return {front,under,lit,cloths}}
export function installDebug(app){
 let phase='wait',since=0,built=null,point=[0,0],night='',wrong=0,threads=0,asked='',word='',wordUntil=0,down=null,last=performance.now();
 const told={},seen={patch:false,sampler:false},log=window.clothLog=[],t0=performance.now(),note=(...a)=>log.push([Math.round((performance.now()-t0)/1000),...a]);
 window.supperClose=CLOSE;window.theCloth=app;
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const make=(cls,tag='p')=>{const e=document.createElement(tag);e.className=cls;e.hidden=true;app.host.append(e);return e};
 const dark=document.createElement('div');dark.className='clo-dark';dark.append(document.createElement('span'));document.body.append(dark);
 let card,slips,ask,pad,board;const rtl=()=>app.state.settings.locale==='ar',w=()=>WORDS[rtl()?'ar':'en'];
 const say=(el,text)=>{const show=Boolean(text);el.hidden=!show;if(show&&el.textContent!==text){el.textContent=text;el.dir=rtl()?'rtl':'ltr'}};
 const tell=(key,ms=5200)=>{word=key;wordUntil=performance.now()+ms};
 const go=p=>{phase=p;since=performance.now();note('phase',p)},focused=()=>app.host.dataset.focusRoom;
 const V=new T.Vector3(),screen=(x,y,z)=>{V.set(x,y,z);built.house.localToWorld(V).project(app.world.camera);return [(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight]};
 const spot=(room,[x,y,z])=>{const r=ROOMS.find(a=>a.id===room);return screen(r.x+x,r.y+y,z)};
 const on=(room,a,b,slop=10)=>{const p=spot(room,a),q=spot(room,b);return point[0]>Math.min(p[0],q[0])-slop&&point[0]<Math.max(p[0],q[0])+slop&&point[1]>Math.min(p[1],q[1])-slop&&point[1]<Math.max(p[1],q[1])+slop};
 const nearLamp=room=>{const [x,y,z]=LAMPS[room],[px,py]=spot(room,[x,y+.2,z]);return Math.hypot(px-point[0],(py-point[1])*.8)};
 for(const type of ['pointerdown','pointerup'])addEventListener(type,e=>{point=[e.clientX,e.clientY]},true);
 // Two buttons at most, under the thumb.
 function choices(list){const key=JSON.stringify(list.map(a=>a[0]))+rtl();if(ask.dataset.key===key)return;ask.dataset.key=key;ask.hidden=!list.length;ask.dir=rtl()?'rtl':'ltr';
  ask.replaceChildren(...list.map(([text,act,no])=>{const b=document.createElement('button');b.type='button';b.textContent=text;if(no)b.className='no';b.addEventListener('click',()=>{app.audio?.wake?.();act()});return b}))}
 const open=id=>{seen[id]=true;board.show(seen.patch&&seen.sampler?'both':id);app.audio.effect('search-dust');note('cloth',id,seen.patch&&seen.sampler?'both':'one')};
 function pick(d){
  if(!built||phase==='wait'||phase==='open'||board.open)return true;app.audio?.wake?.();const room=focused();note('touch',room||'house',...point.map(Math.round));
  if(phase==='night')return true;
  if(phase==='door'){if(performance.now()-since>5200)go('end');return true}
  if(phase==='glow'){if(room==='kitchen'&&on('kitchen',[-1.2,.1,.5],[.12,.8,.5])){app.world.closeTo('supper-table');app.audio.effect('moon-bed');go('under')}else if(room!=='kitchen')app.dispatch('focus-room','kitchen');return true}
  if(phase==='under'){if(performance.now()-since>2600){go('moon');board.show('moon')}return true}
  if(phase!=='look')return true;
  if(word.startsWith('burned'))word=''; // the answer to a wrong lamp stays until it has been touched away
  if(room){asked='';
   if(room==='bedroom'&&on('bedroom',[-.54,.57,.74],[.42,1.10,.74],4)){open('patch');return true}
   if(room==='studio'&&on('studio',[1.20,.27,-.2],[1.80,.76,-.2],14)){open('sampler');return true}
   if(nearLamp(room)<34){asked=room;app.audio.effect('mint-tin');note('lamp',room);return true}}
  if(d.doll){told[d.doll]=performance.now();app.audio.effect('search-dust');app.world?.greet?.(d.doll);note('doll',d.doll);return true}
  const to=d.roomTap||(!room&&ROOMS.find(r=>{const p=screen(r.x-2.2,r.y+2.9,.9),q=screen(r.x+2.2,r.y+.1,.9);return point[0]>p[0]&&point[0]<q[0]&&point[1]>p[1]&&point[1]<q[1]})?.id);
  if(to&&to!==room){app.dispatch('focus-room',to);note('open',to)}else note('nothing',room||'house');return true}
 function light(room){asked='';night=room;choices([]);app.audio.effect('moon-bed');note('lit',room,room===RIGHT);if(room!==RIGHT)wrong++;go('night')}
 function lay(){const lines=DOLLS.filter(id=>told[id]),show=lines.length&&phase==='look'&&!word,key=lines.join()+rtl()+board.open;slips.hidden=!show;slips.classList.toggle('low',board.open);slips.classList.toggle('high',!board.open&&Boolean(focused()));if(!show||slips.dataset.key===key)return;slips.dataset.key=key;slips.dir=rtl()?'rtl':'ltr';
  slips.replaceChildren(...lines.filter(id=>!board.open||id==='sami').map(id=>{const l=document.createElement('span'),n=document.createElement('b');n.textContent=app.ui.t(id)+': ';l.append(n,w()[id]);return l}));if(!slips.childElementCount)slips.hidden=true}
 function build(house){const root=new T.Group();root.name='unfinished-cloth';root.userData.noBatch=true;house.add(root);const lamps=dressRooms(root),table=supperTable(root);
  const shades=ROOMS.map(r=>{const o=new T.Mesh(new T.PlaneGeometry(4.62,3.02),new T.MeshBasicMaterial({color:0x0d0a18,transparent:true,opacity:0,depthWrite:false}));o.position.set(r.x,r.y+1.62,1.70);o.renderOrder=9;o.userData.room=r.id;o.visible=false;root.add(o);return o});
  return {house,root,lamps,shades,rings:doorRings(root),...table}}
 function begin(){const s=app.state,m=s.mischief;s.introSeen=true;s.settings.paused=false;s.clock=60;s.dayTime=60;s.elapsed+=1;Object.assign(m,{item:'',spot:'',lastDay:s.day,due:false});
  for(const id of DOLLS)Object.assign(s.dolls.find(d=>d.id===id),{room:START[id],action:'idle'});if(app.idle)app.idle.tick=()=>{};app.ui.toast=()=>{};app.dispatch('camera');go('open')}
 // The cloth is left, and something answers from behind the closed door (owner, 29 December: the two knocks).
 function atTheDoor(){const tune=app.audio.tick;app.audio.tick=function(...a){if(phase!=='door'&&phase!=='end')tune.apply(this,a)}; // the tune falls silent, so that the knock is heard
  go('door');dark.firstChild.textContent=''}
 function finish(){const right=board.chosen==='gold';threads++;note('sewn',board.chosen,right);if(!right)wrong++;go(right?'dawn':'unpick')}
 function paper(){pad=make('clo-pad','div');pad.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];pad.setPointerCapture?.(e.pointerId);app.audio?.wake?.()});
  pad.addEventListener('pointermove',e=>{if(!down||phase!=='moon')return;const k=board.rub(e.clientX,e.clientY);if(k<0)return;if(!pad.at||performance.now()-pad.at>150){pad.at=performance.now();app.audio.effect('stitch')}if(k>=1){down=null;setTimeout(finish,900);phase='sewn'}});
  pad.addEventListener('pointerup',e=>{if(!down)return;const far=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(far>14)return;
   if(phase==='look'||phase==='moon'&&board.kind==='both'){const id=board.tap(e.clientX,e.clientY);if(id){app.audio.effect('search-dust');note('turn',id,JSON.stringify(board.facing));seen.turned=true}}
   else if(phase==='moon'&&board.tap(e.clientX,e.clientY)==='spool'){app.audio.effect('mint-tin');note('spool',board.chosen)}
   else if(phase==='morning'&&board.tap(e.clientX,e.clientY)==='thing'){app.audio.effect('mint-tin');note('thing')}})}
 const dusky=t=>phase!=='night'||night===RIGHT||t<5.4;
 function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;if(!app.session.entered||!app.world)return;
  if(!built){const house=app.world.scene.getObjectByName('sewing-ceiling-cutaway')?.parent;if(!house)return;
   paper();card=make('clo clo-card');slips=make('clo clo-slip');ask=make('clo-ask','div');built=build(house);board=createBoard();window.clothBoard=board;window.clothDraw=v=>board.draw(v,window.clothDt||.016);begin()}
  window.clothDt=dt;const s=app.state,t=(now-since)/1000,b=built;s.clock=['night','glow','under'].includes(phase)&&dusky(t)?NIGHT:Math.min(s.clock,80);s.mischief.lastDay=s.day;if(word&&now>wordUntil)word='';
  if(phase==='open'){dark.firstChild.textContent=w().open;dark.dir=rtl()?'rtl':'ltr';dark.style.pointerEvents=t<6?'auto':'none';dark.style.opacity=t<6?1:Math.max(0,1-(t-6)/.9);if(t>6.9)go('look')}
  // A night: the house goes dark but for one lamp. A wrong one burns till morning; the right one is taken under the cloth.
  const right=night===RIGHT,dusk=phase==='night'?(right?ease(t/1.6):ease(t/1.6)*(1-ease((t-5.2)/1.4))):['glow','under'].includes(phase)?1:0;
  const taken=right&&(phase!=='night'||t>3.4);
  b.shades.forEach(o=>{const here=o.userData.room===(night||'kitchen');o.material.opacity=dusk*(here?.40:.74);o.visible=o.material.opacity>.004});
  for(const id in b.lamps){const l=b.lamps[id],lit=phase==='night'&&id===night;l.set(lit&&!taken?dusk:0);l.g.visible=!(id===RIGHT&&taken&&['night','glow','under'].includes(phase))}
  const glow=taken&&['night','glow','under'].includes(phase)?(phase==='night'?ease((t-3.6)/1.2):1):0;b.under.visible=glow>0;b.lit.set(glow);
  const lift=phase==='under'?ease((t-.5)/1.7):0;b.front.fold(lift);b.cloths.forEach(o=>{o.material.emissiveIntensity=glow*.55*(o===b.front?1-lift*.6:1)});
  if(phase==='night'&&!b.took&&right&&t>3.4){b.took=true;app.audio.introCue?.({kind:'wood',volume:.03})}
  if(phase==='night'){if(right&&t>5.2)go('glow');if(!right&&t>6.6){const sofa=night==='parlor';night='';go('look');tell(sofa?'burnedWool':'burned',1e9)}}
  if(phase==='under'&&t>16){go('moon');board.show('moon')}
  // Sewn: a dark night, then the morning says it with the cloth itself.
  if(phase==='unpick'||phase==='dawn'){dark.firstChild.textContent='';dark.style.opacity=t<1.2?ease(t/1.2):t<2.4?1:Math.max(0,1-(t-2.4)/1);
   if(t>1.4&&!b.turned){b.turned=true;board.show(phase==='dawn'?'morning':'moon')}if(t>3.4){b.turned=false;if(phase==='dawn')go('morning');else{go('moon');tell('undone',6500)}}}
  if(phase==='morning'&&t>45)atTheDoor();
  if(phase==='door'){dark.style.opacity=t<.5?ease(t/.5):t<1?1:Math.max(0,1-(t-1)/.7);
   if(t>.5&&board.open){board.hide();app.dispatch('focus-room','parlor');app.world.closeTo('closed-door')}
   if(!b.hits&&t>=KNOCKS[0]){b.hits=2; // both on the sound's own clock: a slow frame cannot push them together
    app.audio.introCue?.({kind:'wood',volume:.10});app.audio.introCue?.({kind:'wood',volume:.085},KNOCKS[1]-KNOCKS[0])}if(t>16)go('end')}
  b.rings(phase==='door'?t:0);
  if(phase==='end'){dark.firstChild.textContent=w().end;dark.dir=rtl()?'rtl':'ltr';dark.style.opacity=Math.min(1,t/1.2)}
  pad.hidden=!board.open;app.host.classList.toggle('near',board.open||!ask.hidden);
  say(card,phase==='look'?(word?w()[word]:board.open?(seen.turned?'':w().turn):focused()&&!slips.hidden?'':w().card):phase==='glow'&&t>7?w().lift:phase==='door'&&t>4.4?w().knock:phase==='moon'?(board.kind==='both'?w().turn:word?w()[word]:board.chosen?w().rub:w().moon):phase==='morning'?w().things:'');
  choices(phase==='moon'?[board.kind==='both'?[w().back,()=>{board.show('moon');note('back')},1]:[w().again,()=>{board.show('both');note('look back')},1]]:phase==='morning'&&t>3.5?[[w().back,atTheDoor,1]]:phase==='look'&&board.open?[[w().back,()=>{board.hide();note('back')},1]]:phase==='look'&&asked&&focused()===asked?[[w().light,()=>light(asked)],[w().leave,()=>{asked=''},1]]:[]);lay()}
 window.clothJump=p=>{board.show(p==='morning'?'morning':p);go(p)};app.supper={pick};window.clothState=()=>({phase,wrong,threads,asked,night,room:focused(),board:board?.open?board.kind:'',facing:board?.facing,told:Object.keys(told),
  lamp:Object.fromEntries(Object.keys(LAMPS).map(id=>[id,spot(id,[LAMPS[id][0],LAMPS[id][1]+.2,LAMPS[id][2]])])),quilt:spot('bedroom',[-.06,.83,.74]),cloth:spot('studio',[1.5,.51,-.2]),table:spot('kitchen',[-.53,.45,.53]),
  dolls:Object.fromEntries(DOLLS.map(id=>[id,app.world.project(id,.7)])),rooms:Object.fromEntries(ROOMS.map(r=>[r.id,screen(r.x+.2,r.y+2.2,.9)]))});
 requestAnimationFrame(frame);
}
