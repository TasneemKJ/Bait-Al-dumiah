// ROUGH: the sitting room. A lantern on the floor throws the shadow of an empty chair on the wall; where the pale patch of
// a lost picture is, somebody small is sitting in that shadow. The shadow is worked out from the lantern's place each time.
import * as T from 'three';
import {box,cylinder,ring,ball,palette as P} from '../../../src/render/primitives.js';
import {compactStatic} from '../../../src/render/batching.js';
import {handmade} from '../../../src/render/surface-noise.js';
export const CUT=[[222,120],[196,146],[180,158],[150,190],[120,222]]; // where the picture's corner broke off, in the patch's own 220 dots
export const PATCH={x:-.64,y:1.60,w:1.12,h:1.12},CHAIR_Z=-.30,LIGHT_Y=.36,STOOD=.45,CORNER=1.42; // where the chair stood, and where it waits now
const WALL=-1.60,W=4.3,H=2.7,MID=1.42,PX=96,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),soft=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function buildLantern(){const g=new T.Group(),brass=0xb08a4a;
 cylinder(g,0,.03,0,.17,.06,brass);cylinder(g,0,.085,0,.14,.05,brass);
 const glass=new T.MeshStandardMaterial({color:0xf3cf9a,roughness:.35,emissive:0xff9a3c,emissiveIntensity:0,transparent:true,opacity:.92});
 const pane=new T.Mesh(new T.CylinderGeometry(.115,.135,.34,6,1),glass);pane.position.y=.28;pane.name='lantern-pane';
 for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6*0,post=new T.Mesh(new T.CylinderGeometry(.011,.011,.36,6),new T.MeshStandardMaterial({color:brass,metalness:.55,roughness:.4}));post.position.set(Math.sin(a)*.127,.28,Math.cos(a)*.127);g.add(post)}
 const roof=new T.Mesh(new T.ConeGeometry(.16,.15,6),new T.MeshStandardMaterial({color:brass,metalness:.55,roughness:.42}));roof.position.y=.53;g.add(roof);ball(g,0,.62,0,.03,.03,.03,brass);ring(g,0,.69,0,.055,.010,brass);
 compactStatic(g);handmade(g);pane.castShadow=false;g.add(pane);g.pane=glass;return g}
export function buildChair(){const g=new T.Group(),paint=new T.MeshStandardMaterial({color:0x9a7455,roughness:.75});
 const put=(x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),paint);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m)};
 put(0,.45,0,.46,.055,.42);for(const s of [-1,1]){put(s*.20,.22,.17,.045,.44,.045);put(s*.20,.41,-.18,.045,.82,.045)}
 put(0,.77,-.18,.40,.07,.035);put(0,.60,-.18,.40,.04,.03);for(const x of [-.1,0,.1])put(x,.68,-.18,.022,.13,.02);put(0,.18,.17,.38,.03,.03);g.paint=paint;return g}
// Where the shadow of the chair lies for a lantern at (lx, lz): its middle, its size, and how high the head would be.
export function thrown(lx,lz,cx){const k=(lz-WALL)/(lz-CHAIR_Z);return {k,x:cx+(cx-lx)*(k-1),y:v=>LIGHT_Y+(v-LIGHT_Y)*k,head:LIGHT_Y+(1.0-LIGHT_Y)*k}}
export const meets=s=>clamp(2.2*(1-Math.abs(s.x-PATCH.x)/.42),0,1)*clamp(3*(1-Math.abs(s.head-PATCH.y-.10)/.46),0,1);
// Where the lantern has to stand so that the shadow of a chair at cx sits in the pale patch.
export function bestLight(cx){const k=(PATCH.y+.10-LIGHT_Y)/(1.0-LIGHT_Y);return {x:cx-(PATCH.x-cx)/(k-1),z:(-WALL+CHAIR_Z*k)/(k-1)}}
export function createWall(root,x0){
 const canvas=()=>{const c=document.createElement('canvas');c.width=W*PX;c.height=H*PX;return c},show=canvas(),chair=canvas(),map=new T.CanvasTexture(show);map.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:0}));mesh.position.set(x0,MID,WALL+.075);mesh.renderOrder=5;root.add(mesh);
 const pale=document.createElement('canvas');pale.width=220;pale.height=220;const q=pale.getContext('2d');// Where a picture hung the paint has not faded: the wall's old sprigs are still there, a line of dust around them, the nail above.
 q.fillStyle='rgba(96,62,50,.30)';q.fillRect(5,5,210,210);q.fillStyle='#e9bfae';q.fillRect(10,10,200,200);
 for(let r=0;r<6;r++)for(let n=0;n<6;n++){const x=26+n*36+(r%2?18:0),y=30+r*35;if(x>200)continue;q.strokeStyle='#a86257';q.lineWidth=1.6;q.beginPath();q.moveTo(x,y+9);q.quadraticCurveTo(x-3,y,x+1,y-8);q.stroke();
  q.fillStyle='#b56a5e';for(const [u,v,t] of [[-5,1,.7],[5,-1,-.7],[1,-10,0]]){q.save();q.translate(x+u,y+v);q.rotate(t);q.beginPath();q.ellipse(0,0,2.6,5,0,0,7);q.fill();q.restore()}}
 const edge=q.createLinearGradient(0,10,0,210);edge.addColorStop(0,'rgba(90,50,44,.22)');edge.addColorStop(.12,'rgba(90,50,44,0)');edge.addColorStop(1,'rgba(255,240,220,.10)');q.fillStyle=edge;q.fillRect(10,10,200,200);q.fillStyle='#4a332c';q.beginPath();q.arc(110,22,3.4,0,7);q.fill();
 // One corner of the picture was gone before it was taken down: the wall there has faded with the rest.
 {const way=()=>{q.beginPath();CUT.forEach(([x,y],i)=>q[i?'lineTo':'moveTo'](x,y))};way();q.lineTo(222,222);q.closePath();q.globalCompositeOperation='destination-out';q.fill();q.globalCompositeOperation='source-over';way();q.strokeStyle='rgba(96,62,50,.42)';q.lineWidth=5;q.stroke()}
 const pm=new T.CanvasTexture(pale);pm.colorSpace=T.SRGBColorSpace;const patch=new T.Mesh(new T.PlaneGeometry(PATCH.w,PATCH.h),new T.MeshStandardMaterial({map:pm,roughness:1,transparent:true,opacity:.72,depthWrite:false}));patch.position.set(x0+PATCH.x,PATCH.y,-1.642);patch.rotation.z=-.09;patch.renderOrder=3;patch.receiveShadow=true;root.add(patch);
 const X=v=>(v+W/2)*PX,Y=v=>(MID+H/2-v)*PX;let was='';
 function draw(s,seated,time,cup,sipping,empty=false){const c=chair.getContext('2d'),k=s.k,r=(x,y,w,h)=>c.fillRect(X(s.x+(x-w/2)*k),Y(s.y(y+h/2)),w*k*PX,h*k*PX);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,chair.width,chair.height);c.fillStyle='#000';
  r(0,.45,.46,.055);for(const e of [-1,1]){r(e*.20,.22,.05,.44);r(e*.20,.64,.05,.36)}r(0,.77,.40,.07);r(0,.60,.40,.04);for(const x of [-.1,0,.1])r(x,.68,.022,.13);r(0,.18,.38,.03);
  // The cup on the seat throws its own shadow, until somebody lifts it.
  if(cup&&sipping<.02){const at=(x,y)=>[X(s.x+x*k),Y(s.y(y))];c.beginPath();[[-.075,.60],[.085,.60],[.055,.485],[-.045,.485]].forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](...at(x,y)));c.closePath();c.fill();r(0,.482,.24,.014);c.lineWidth=.014*k*PX;c.strokeStyle='#000';c.beginPath();c.arc(...at(.095,.55),.03*k*PX,0,7);c.stroke()}
  if(seated>0){const sip=soft(sipping),nod=Math.sin(time*.9-.3)*.012,at=(x,y)=>[X(s.x+x*k),Y(s.y(y))];c.save();c.beginPath();c.rect(X(PATCH.x-PATCH.w/2+.05),Y(PATCH.y+PATCH.h/2-.05),(PATCH.w-.1)*PX,(PATCH.h-.1)*PX);c.clip();c.globalAlpha=seated;
   // Somebody small, seen from the side as in an old paper portrait: hair cut at the chin, a small nose, a cup coming up to it now and then.
   const go=(m,...a)=>c[m](...a.flatMap((v,i)=>i%2?[]:at(v-.02,a[i+1]))),lean=.012*sip,H=(...a)=>a.flatMap((v,i)=>i%2?[]:[v+lean,a[i+1]+nod]);
   c.beginPath();go('moveTo',-.16,.44);go('bezierCurveTo',-.17,.66,-.15,.80,-.045,.835);go('lineTo',.035,.835);go('bezierCurveTo',.105,.80,.125,.66,.13,.44);c.closePath();c.fill();
   c.beginPath();go('moveTo',-.045,.80);go('lineTo',...H(-.055,.90));go('bezierCurveTo',...H(-.125,.93,-.145,.985,-.138,1.04));go('bezierCurveTo',...H(-.125,1.125,-.055,1.165,.010,1.160));go('bezierCurveTo',...H(.075,1.152,.108,1.105,.103,1.050));
   go('quadraticCurveTo',...H(.099,1.030,.108,1.018));go('lineTo',...H(.142,.984));go('quadraticCurveTo',...H(.140,.970,.112,.968));go('lineTo',...H(.123,.952));go('lineTo',...H(.111,.943));go('lineTo',...H(.119,.928));go('quadraticCurveTo',...H(.104,.918,.108,.905));go('quadraticCurveTo',...H(.098,.878,.035,.882));go('lineTo',.035,.80);c.closePath();c.fill();
   const [bx,by]=at(-.180+lean,1.045+nod),u=k*PX;c.beginPath();c.arc(bx,by,.046*u,0,7);c.fill();
   const hand=[.215-.025*sip,.735+.135*sip];c.lineWidth=.048*u;c.lineCap='round';c.lineJoin='round';c.beginPath();go('moveTo',.03,.74);go('lineTo',.165,.625+.05*sip);go('lineTo',...hand);c.stroke();
   if(empty){c.beginPath();c.arc(...at(...hand),.040*u,0,7);c.fill();c.restore();}else{const [ux,uy]=at(hand[0]-.045,hand[1]+.050);c.save();c.translate(ux,uy);c.rotate(-.5*sip);c.beginPath();c.moveTo(-.045*u,-.036*u);c.lineTo(.045*u,-.036*u);c.lineTo(.028*u,.036*u);c.lineTo(-.028*u,.036*u);c.closePath();c.fill();c.restore();c.restore()}}
  const d=show.getContext('2d');d.clearRect(0,0,show.width,show.height);const n=12,blur=.010*k*k*PX*.55;d.globalAlpha=.15;for(let i=0;i<n;i++){const a=i*2.4,f=Math.sqrt((i+.5)/n)*blur;d.drawImage(chair,Math.cos(a)*f,Math.sin(a)*f)}
  d.globalAlpha=1;d.globalCompositeOperation='source-in';d.fillStyle='#2b1720';d.fillRect(0,0,show.width,show.height);d.globalCompositeOperation='source-over';map.needsUpdate=true}
 // What hung there, as the warmth brings it back: the same small person, in the brown of the kitchen's old signs.
 draw(thrown(1.55,.95,.55),1,0,false,0);const was_=document.createElement('canvas');was_.width=was_.height=300;{const o=was_.getContext('2d');o.drawImage(chair,X(PATCH.x-PATCH.w/2),Y(PATCH.y+PATCH.h/2),PATCH.w*PX,PATCH.h*PX,0,0,300,300);o.globalCompositeOperation='source-in';o.fillStyle='#7d4630';o.fillRect(0,0,300,300)}
 // Where the chair stood for years the sun did not fade the floor and its feet wore it, and it was once pulled away from there. Seen only in the lantern's light.
 const worn=document.createElement('canvas');worn.width=512;worn.height=160;{const w=worn.getContext('2d'),at=(x,z)=>[(x+.45)*230,(z+.35)*230];w.fillStyle='#8a4c3a';for(let i=0;i<4;i++){w.globalAlpha=.20;w.fillRect(...at(-.30+i*.014,-.28+i*.014),(.60-i*.028)*230,(.56-i*.028)*230)}w.strokeStyle='#4a241b';w.fillStyle='#2c1712';w.lineCap='round';
  for(const [x,z] of [[-.2,-.18],[.2,-.18],[-.2,.17],[.2,.17]]){const [u,v]=at(x,z);w.globalAlpha=.9;w.beginPath();w.ellipse(u,v,14,12,0,0,7);w.fill();for(let i=0;i<3;i++){w.globalAlpha=.50-.12*i;w.lineWidth=10-2*i;w.beginPath();w.moveTo(u+4,v+i*3-3);w.quadraticCurveTo(u+90+i*22,v+i*4-10,u+190+i*34,v+i*5-2);w.stroke()}}}
 const wm=new T.CanvasTexture(worn);wm.colorSpace=T.SRGBColorSpace;const floor=new T.Mesh(new T.PlaneGeometry(512/230,160/230),new T.MeshBasicMaterial({map:wm,transparent:true,opacity:0,depthWrite:false}));floor.rotation.x=-Math.PI/2;floor.position.set(x0+STOOD-.45+256/230,.124,CHAIR_Z-.35+80/230);floor.renderOrder=3;root.add(floor);
 const om=new T.CanvasTexture(was_);om.colorSpace=T.SRGBColorSpace;const old=new T.Mesh(new T.PlaneGeometry(PATCH.w,PATCH.h),new T.MeshStandardMaterial({map:om,roughness:1,transparent:true,opacity:0,depthWrite:false}));old.position.set(x0+PATCH.x,PATCH.y,-1.640);old.rotation.z=-.09;old.renderOrder=4;root.add(old);
 return {patch,old,mesh,floor,update({lx,lz,cx,seated,time,light,cup=false,sip=0,empty=false}){mesh.material.opacity=.86*light;if(light<.01)return;const key=[lx.toFixed(3),lz.toFixed(3),cx.toFixed(3),seated.toFixed(2),seated>.01?(time*24|0):0,cup,empty,sip.toFixed(2)].join();if(key===was)return;was=key;draw(thrown(lx,lz,cx),seated,time,cup,sip,empty)}};
}
