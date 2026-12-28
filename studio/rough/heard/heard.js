// ROUGH, for a test only: what the dolls heard, second round (studio/design/2026-12-28-heard-second-round.md).
// build.mjs puts this in place of the empty debug seam of a test build; nothing in src/ knows about it, so no
// player's copy can hold it. Night 1 is the curtain, night 2 the spools, night 3 the hearth (no doll speaks).
import * as T from 'three';
import {ROOMS} from '../../../src/content.js';
import {cup,cylinder,palette} from '../../../src/render/primitives.js';
import {makeFurniture} from '../../../src/render/house.js';

const HEARD={ // [bell, steps heard or not, where, sound sentence]
 en:{10:'Ten.',11:'Eleven.',12:'Twelve.',yes:'Steps',no:'No steps',here:'in my room.',beside:'in the room beside mine.',
  above:'over my head.',below:'under my floor.',curtain:'A curtain moved.',climbed:'Something climbed.',
  crawled:'Something crawled.',nights:['','The second night','The third night'],end:'The end of this test.'},
 ar:{10:'العاشرة.',11:'الحادية عشرة.',12:'الثانية عشرة.',yes:'خطوات',no:'لا خطوات',here:'في غرفتي.',
  beside:'في الغرفة المجاورة.',above:'فوق رأسي.',below:'تحت أرض غرفتي.',curtain:'تحرّكت ستارة.',climbed:'صعد شيء.',
  crawled:'زحف شيء.',nights:['','الليلة الثانية','الليلة الثالثة'],end:'انتهت هذه التجربة.'}};
export const NIGHTS=[
 {item:'teaspoon',spot:'curtain',lina:[10,1,'here'],noor:[11,1,'below'],sami:[12,0,'below','curtain']},
 {item:'ribbon',spot:'spools',noor:[11,1,'here'],lina:[12,1,'above','climbed'],sami:[12,1,'below','crawled']},
 {item:'strainer',spot:'hearth'},
];
// Night 3: three things out of place, each one from the room before on the road (bedroom, sewing room, kitchen,
// sitting room). Room-local x, floor y, z; standing on the floor, clear of the dolls' places.
const STRANGE=[
 {room:'studio',at:[-1.42,.12,.45],by:'yarn',scale:1.15,make:g=>g.add(makeFurniture('bear'))},
 {room:'kitchen',at:[1.62,.12,.35],by:'oven',scale:1.15,make:g=>spool(g)},
 {room:'parlor',at:[-1.62,.12,.30],by:'hearth',scale:3,make:g=>cup(g,0,0,0)},
];
const SIDE={lina:1,noor:-1,sami:1},DOLLS=['lina','noor','sami'];
const css=`.heard{position:absolute;left:0;top:0;z-index:4;width:max-content;max-width:132px;display:flex;gap:6px;
 align-items:center;padding:5px 8px 5px 6px;background:#2e273bf2;color:#f3e5d2;border:1px solid #7d6577;
 border-radius:5px 14px 14px 5px;font:14px/1.25 Georgia,"Times New Roman",serif;pointer-events:none}
.heard[dir=rtl]{border-radius:14px 5px 5px 14px;font-family:Tahoma,Arial,sans-serif;padding:5px 6px 5px 8px}
.heard[hidden]{display:none}#objective-action{display:none!important}.heard svg{flex:0 0 26px;width:26px;height:26px}
.heard-night{position:fixed;inset:0;z-index:50;display:grid;place-items:center;background:#0d0a14;color:#e9dcc6;
 font:26px Georgia,serif;opacity:0;pointer-events:none}`;
const face=h=>{const a=(h%12)*Math.PI/6,x=13+5.2*Math.sin(a),y=13-5.2*Math.cos(a);
 return `<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11.5" fill="#efe1c8" stroke="#a58a63"/>`+
 `<path d="M13 13V4.6" stroke="#4b3a44" stroke-width="1.4"/><path d="M13 13L${x} ${y}" stroke="#4b3a44" stroke-width="2.6"`+
 ` stroke-linecap="round"/></svg>`};
// A spool as on the sewing room's wall, red thread and wooden ends, as tall as a doll's knee.
function spool(g){cylinder(g,0,.03,0,.17,.06,palette.wood);cylinder(g,0,.21,0,.125,.32,0xc4574f);
 for(let i=0;i<5;i++)cylinder(g,0,.09+i*.06,0,.132,.022,0xb04a44);cylinder(g,0,.39,0,.17,.06,palette.wood)}
function strangeThings(){const root=new T.Group();root.name='heard-strange-things';root.visible=false;
 for(const s of STRANGE){const r=ROOMS.find(x=>x.id===s.room),g=new T.Group();
  g.position.set(r.x+s.at[0],r.y+s.at[1],s.at[2]);g.scale.setScalar(s.scale);g.name='heard-'+s.room;g.userData.by=s.by;
  s.make(g);root.add(g)}
 return root}
export function installDebug(app){
 let heardAt={},night=0,over=-1,turning=-1,end=false,strange=null;const slips={},told=new Set(),log=window.heardLog=[];
 window.heardApp=app;
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const dark=document.createElement('div');dark.className='heard-night';document.body.append(dark);
 const words=()=>HEARD[app.state.settings.locale]??HEARD.en,on=()=>Boolean(app.session.entered&&app.state.mischief?.item);
 const text=id=>{const [bell,yes,where,sound]=NIGHTS[night][id],w=words();
  return [`${w[bell]} ${yes?w.yes:w.no} ${w[where]}`,sound?w[sound]:''].filter(Boolean).join(' ')};
 function touch(id){if(!on()||app.state.paused)return false;
  log.push([night+1,'doll',id]);
  // The third night: the dolls sleep. The touch is taken and nothing more happens.
  if(night===2)return true;
  told.add(id);heardAt[id]=performance.now();
  const where=NIGHTS[night][id][2];if(where==='beside')app.world?.glanceAt?.(id,SIDE[id]);
  app.audio.effect('search-dust');app.ui.hushPaper?.();return true}
 function lay(){const vw=innerWidth;
  for(const id of DOLLS){let s=slips[id];
   if(!s){s=slips[id]=document.createElement('p');s.className='heard';s.setAttribute('role','status');s.hidden=true;app.host.append(s)}
   const p=told.has(id)&&on()&&!app.ui.panel&&(!app.host.dataset.focusRoom||performance.now()-heardAt[id]<7000)?app.world?.project(id,1.55):null;
   const seen=p&&p.x>0&&p.x<vw&&p.y>0&&p.y<innerHeight;s.hidden=!seen;if(!seen)continue;
   const now=text(id);if(s.dataset.says!==now){s.dataset.says=now;s.dir=app.state.settings.locale==='ar'?'rtl':'ltr';
    s.innerHTML=face(NIGHTS[night][id][0])+'<span></span>';s.lastChild.textContent=now}
   const w=s.offsetWidth,h=s.offsetHeight,x=Math.max(8,Math.min(vw-w-8,p.x-w/2)),y=Math.max(8,p.y-h-4);
   s.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`}}
 function set(n){night=n;window.heardNight=n;told.clear();const s=app.state,m=s.mischief,x=NIGHTS[n];
  s.clock=130;s.dayTime=130;s.elapsed+=1;
  Object.assign(m,{nights:n+2,item:x.item,spot:x.spot,takenDay:s.day,takenAt:s.elapsed,lastDay:s.day,due:false,stirs:0,gone:''});
  for(const id of DOLLS)m.quiet[id]=0;app.dispatch('camera');app.save();app.ui.tick()}
 function frame(now){requestAnimationFrame(frame);if(!app.session.entered||!app.world)return;
  if(!strange){const house=app.world.scene.getObjectByName('sewing-ceiling-cutaway')?.parent;if(!house)return;
   strange=strangeThings();house.add(strange);set(0)}
  strange.visible=night===2;
  const bed=app.world.scene.getObjectByName('story-mended-bear');if(bed)bed.scale.setScalar(night===2?1e-4:1); // it is downstairs
  const s=app.state;s.clock=Math.min(s.clock,150);lay(); // the night of a test does not end by itself
  if(!s.mischief.item&&over<0&&turning<0&&!end){over=now;log.push([night+1,'over',s.mischief.log.at(-1)?.found])}
  if(over>=0&&now-over>4200&&!app.mischief?.busy){over=-1;turning=now;const last=night===NIGHTS.length-1;end=last;
   dark.textContent=last?words().end:words().nights[night+1];if(!last)set(night+1)}
  if(turning>=0){const t=(now-turning)/1000;dark.style.opacity=end?Math.min(1,t/.5):t<2?1:Math.max(0,1-(t-2)/.8);
   if(!end&&t>2.8)turning=-1}}
 // A thing out of place stands by a hiding place, and a touch on it looks there (from the whole house it opens the
 // room, as every touch does).
 for(const type of ['pointerdown','pointerup','click'])addEventListener(type,e=>{
  if(night!==2||!strange||e.target.tagName!=='CANVAS')return;
  for(const g of strange.children){const v=g.getWorldPosition(new T.Vector3());v.y+=.2;v.project(app.world.camera);
   if(Math.hypot((v.x+1)/2*innerWidth-e.clientX,(1-v.y)/2*innerHeight-e.clientY)<20){e.stopImmediatePropagation();
     if(type==='click'){log.push([3,'strange',g.name]);const room=g.name.slice(6);
      if(app.host.dataset.focusRoom===room)app.mischief?.search(g.userData.by);else app.dispatch('focus-room',room)}return}}},true);
 app.heard={touch};requestAnimationFrame(frame);
}
