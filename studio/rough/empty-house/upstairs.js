// ROUGH: the bedroom. A small coat hangs on a stand; on the wall are two pencil marks of one height. The lantern throws
// two shadows, the coat's and Lina's, each larger the nearer it stands to the light. When both reach their marks the two
// children on the wall hold hands. The solution follows from the drawing below; nothing is placed by rule of thumb.
import * as T from 'three';
import {box,cylinder,ball} from '../../../src/render/primitives.js';
import {craftMaterial} from '../../../src/render/textiles.js';
import {compactStatic} from '../../../src/render/batching.js';
import {handmade} from '../../../src/render/surface-noise.js';
import {CUT} from './guest.js';
export const COAT={x:.72,z:-1.05},MARK={l:-.33,r:.55,y:1.71},TALL=1.38,FLOOR=.10,LIGHT=.36,WALL=-1.60;
const W=4.4,H=2.75,MID=1.44,PX=90,INK='#7d4630',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),soft=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
// The shadow of somebody at (x,z) for a lantern at (lx,lz): where its middle falls, how much larger it is, where the head ends.
export function cast(lx,lz,x,z){const k=(lz-WALL)/Math.max(.12,lz-z);return {k,x:x+(x-lx)*(k-1),top:FLOOR+LIGHT+(TALL-LIGHT)*k}}
export const fits=(s,x)=>clamp(2.4*(1-Math.abs(s.x-x)/.27),0,1)*clamp(2.4*(1-Math.abs(s.top-MARK.y)/.17),0,1);
export function solution(){const k=(MARK.y-FLOOR-LIGHT)/(TALL-LIGHT),lz=(k*COAT.z-WALL)/(k-1),lx=COAT.x-(MARK.r-COAT.x)/(k-1);return {lx,lz,x:(MARK.l+lx*(k-1))/k,z:COAT.z}}

function buildCoat(){const g=new T.Group(),wool=craftMaterial(0x3f6072,'fabric').clone(),wood=0x7c5140;wool.side=T.DoubleSide;
 cylinder(g,0,.02,0,.20,.04,wood);cylinder(g,0,.50,0,.022,.98,wood);ball(g,0,1.0,0,.04,.04,.04,wood);box(g,0,.80,0,.30,.03,.03,wood);compactStatic(g);handmade(g);
 const coat=new T.Group();g.add(coat);const put=(geo,m,x,y,z,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;coat.add(o);return o};
 const body=put(new T.LatheGeometry([[.262,.33],[.250,.345],[.215,.52],[.180,.68],[.172,.77],[.135,.825],[.070,.850],[.062,.845]].map(p=>new T.Vector2(...p)),40),wool,0,0,0);body.scale.z=.62;
 for(const s of [-1,1]){const arm=put(new T.CapsuleGeometry(.050,.27,6,14),wool,s*.215,.63,.0,s*.26);arm.scale.z=.9;put(new T.TorusGeometry(.046,.012,8,20),craftMaterial(0x2f4a59,'fabric'),s*.257,.475,.0,0).rotation.set(Math.PI/2,s*-.26,0)}
 const trim=craftMaterial(0x2f4a59,'fabric'),gold=new T.MeshStandardMaterial({color:0xd8a33f,metalness:.6,roughness:.35});
 for(const s of [-1,1]){const o=put(new T.BoxGeometry(.085,.045,.018),trim,s*.055,.815,.090,s*-.5);o.rotation.x=-.45}
 put(new T.BoxGeometry(.008,.44,.008),trim,.022,.575,.132).rotation.x=-.10;
 for(let i=0;i<4;i++)put(new T.SphereGeometry(.014,14,10),gold,-.008,.74-i*.10,.112+i*.010);
 const pocket=put(new T.BoxGeometry(.120,.022,.014),trim,.105,.560,.150);pocket.rotation.y=.30;put(new T.BoxGeometry(.112,.125,.010),wool,.105,.495,.150).rotation.y=.30;return Object.assign(g,{coat})}

// The lost corner of the picture: two small hands, one holding the other.
export function buildCorner(){const c=document.createElement('canvas');c.width=c.height=240;const x=c.getContext('2d');x.beginPath();CUT.forEach(([u,v],i)=>x[i?'lineTo':'moveTo'](Math.min(236,(u-116)*240/104),Math.min(236,(v-116)*240/104)));x.lineTo(236,236);x.closePath();
 x.fillStyle='#ecd9b6';x.fill();x.save();x.clip();x.strokeStyle='#8a5a34';x.lineWidth=12;x.beginPath();x.moveTo(228,0);x.lineTo(228,228);x.lineTo(0,228);x.stroke();x.strokeStyle=INK;x.lineCap='round';x.lineWidth=17;x.beginPath();x.moveTo(96,150);x.quadraticCurveTo(124,182,160,186);x.stroke();x.beginPath();x.moveTo(222,84);x.quadraticCurveTo(212,160,174,186);x.stroke();
 x.fillStyle=INK;x.beginPath();x.ellipse(168,187,17,13,.2,0,7);x.fill();x.strokeStyle='#ecd9b6';x.lineWidth=2.4;for(const d of [-6,1,8]){x.beginPath();x.moveTo(163+d,177);x.lineTo(160+d,190);x.stroke()}x.restore();
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(.53,.53),new T.MeshStandardMaterial({map,roughness:.95,transparent:true,alphaTest:.4,side:T.DoubleSide}));m.castShadow=true;return m}

export function createUpstairs(root,x0,y0){
 const at=new T.Group();at.position.set(x0,y0,0);at.userData.noBatch=true;root.add(at);const stand=buildCoat();stand.position.set(COAT.x,FLOOR,COAT.z);at.add(stand);
 const canvas=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w*PX;c.height=h*PX;return c},show=canvas(),black=canvas(),map=new T.CanvasTexture(show);map.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:0}));mesh.position.set(0,MID,WALL+.075);mesh.renderOrder=5;at.add(mesh);
 // The marks: one pencil line each, a small scribbled head above it, plaits on the left and a short cut on the right.
 const m=canvas(2.0*2,.62*2),q=m.getContext('2d');q.scale(PX*2,PX*2);q.strokeStyle=INK;q.fillStyle=INK;q.lineCap='round';const mid=1.0,X=v=>mid+v-(MARK.l+MARK.r)/2;
 for(const [x,plaits] of [[MARK.l,true],[MARK.r,false]]){const u=X(x);q.lineWidth=.028;q.beginPath();q.moveTo(u-.23,.50);q.quadraticCurveTo(u,.485,u+.24,.505);q.stroke();q.save();q.translate(u,.46);q.scale(1.02,1.02);q.translate(-u,-.38);q.lineWidth=.024;q.beginPath();q.ellipse(u,.25,.095,.105,0,0,7);q.stroke();
  if(plaits){for(const s of [-1,1]){q.beginPath();q.moveTo(u+s*.09,.22);q.bezierCurveTo(u+s*.17,.26,u+s*.11,.33,u+s*.17,.40);q.stroke()}q.beginPath();q.moveTo(u-.09,.20);q.quadraticCurveTo(u,.10,u+.09,.20);q.stroke()}
  else{q.beginPath();q.moveTo(u-.12,.34);q.quadraticCurveTo(u-.14,.10,u,.11);q.quadraticCurveTo(u+.14,.10,u+.12,.34);q.stroke()}
  for(const s of [-1,1]){q.beginPath();q.arc(u+s*.035,.25,.011,0,7);q.fill()}q.restore()}
 const mm=new T.CanvasTexture(m);mm.colorSpace=T.SRGBColorSpace;const marks=[0,1].map(i=>{const g=new T.PlaneGeometry(1.0,.62),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,(uv.getX(k)+i)/2);const o=new T.Mesh(g,new T.MeshStandardMaterial({map:mm,roughness:1,transparent:true,opacity:.7,depthWrite:false}));o.position.set((MARK.l+MARK.r)/2+i-.5,MARK.y+.19,-1.644);o.renderOrder=4;o.receiveShadow=true;at.add(o);return o});
 // The coat's mark grows dark, like a line gone over twice, as its shadow comes near; the other waits until she stands there.
 const show_=(near,hers)=>{[hers,near].forEach((k,i)=>{const m=marks[i].material;m.opacity=.58+.42*k;m.color.setRGB(1-.62*k,1-.70*k,1-.72*k)})};
 const corner=buildCorner();corner.visible=false;root.add(corner);
 const PXX=v=>(v+W/2)*PX,PY=v=>(MID+H/2-v)*PX;let was='';
 function figure(c,s,kind,f,hold,sway){const P=(x,y)=>[PXX(s.x+(x+sway*(y-.5)*.05)*s.k),PY(FLOOR+LIGHT+(y-LIGHT)*s.k)],u=s.k*PX,go=(n,...a)=>c[n](...a.flatMap((v,i)=>i%2?[]:P(v,a[i+1])));
  const blob=(x,y,rx,ry)=>{const [a,b]=P(x,y);c.beginPath();c.ellipse(a,b,rx*u,ry*u,0,0,7);c.fill()},stroke=(w,...p)=>{c.lineWidth=w*u;c.beginPath();go('moveTo',p[0],p[1]);if(p.length>4)go('quadraticCurveTo',p[2],p[3],p[4],p[5]);else go('lineTo',p[2],p[3]);c.stroke()};
  c.lineCap='round';c.lineJoin='round';const side=kind==='lina'?1:-1,arm=(d,k)=>{const x0=d*.150,y0=.790,rest=[d*.262,.505];if(!k)return stroke(.078,x0,y0,d*.225,.66,...rest);
   const [mx,my]=[(( MARK.l+MARK.r)/2-s.x)/s.k,.560],tx=rest[0]+(mx-rest[0])*k,ty=rest[1]+(my-rest[1])*k;stroke(.074,x0,y0,(x0+tx)/2+d*.02,(y0+ty)/2-.03,tx,ty);blob(tx,ty,.040,.036)};
  if(kind==='lina'){for(const d of [-1,1]){stroke(.082,d*.098,.40,d*.098,.06);blob(d*.112,.040,.072,.040)}
   c.beginPath();go('moveTo',-.10,.860);go('quadraticCurveTo',-.165,.840,-.160,.77);go('quadraticCurveTo',-.120,.69,-.130,.64);go('quadraticCurveTo',-.215,.50,-.285,.335);go('quadraticCurveTo',0,.290,.285,.335);go('quadraticCurveTo',.215,.50,.130,.64);go('quadraticCurveTo',.120,.69,.160,.77);go('quadraticCurveTo',.165,.840,.10,.860);c.closePath();c.fill();
   blob(0,1.135,.205,.243);blob(0,.985,.150,.110);for(const d of [-1,1]){stroke(.090,d*.160,1.03,d*.205,.92,d*.185,.76);blob(d*.188,.705,.046,.058)}arm(-1,0);arm(1,hold)}
  else{c.beginPath();go('moveTo',-.075,.855);go('quadraticCurveTo',-.180,.830,-.176,.75);go('lineTo',-.262,.33);go('lineTo',.262,.33);go('lineTo',.176,.75);go('quadraticCurveTo',.180,.830,.075,.855);c.closePath();c.fill();
   stroke(.044,0,1.0,0,.03);stroke(.040,-.19,.02,.19,.02);arm(1,0);arm(-1,hold);if(f<.02)blob(0,1.0,.040,.040);
   if(f>.02){c.save();c.globalAlpha=f;for(const d of [-1,1]){stroke(.080,d*.090,.40,d*.090,.06);blob(d*.105,.040,.070,.040)}blob(0,.90,.070,.08);blob(0,1.120,.188,.225);
    c.beginPath();go('moveTo',-.215,.955);go('bezierCurveTo',-.265,1.18,-.17,1.385,0,1.380);go('bezierCurveTo',.17,1.385,.265,1.18,.215,.955);go('quadraticCurveTo',0,1.02,-.215,.955);c.closePath();c.fill();stroke(.022,.02,1.36,.05,1.425,.10,1.415);c.restore()}}}
 function draw(a,o,f,hold,time){const c=black.getContext('2d');c.clearRect(0,0,black.width,black.height);c.fillStyle=c.strokeStyle='#000';figure(c,o,'coat',f,hold,Math.sin(time*.8)*f);if(a)figure(c,a,'lina',1,hold,0);
  const d=show.getContext('2d');d.clearRect(0,0,show.width,show.height);const n=10,blur=.012*o.k*o.k*PX*.5;d.globalAlpha=.17;for(let i=0;i<n;i++){const t=i*2.4,r=Math.sqrt((i+.5)/n)*blur;d.drawImage(black,Math.cos(t)*r,Math.sin(t)*r)}
  d.globalAlpha=1;d.globalCompositeOperation='source-in';d.fillStyle='#2b1720';d.fillRect(0,0,show.width,show.height);d.globalCompositeOperation='source-over';map.needsUpdate=true}
 const pocketAt=()=>[x0+COAT.x+.105,y0+FLOOR+.58,COAT.z+.128];
 return {stand,marks,show:show_,corner,mesh,pocketAt,update({lx,lz,x,z,light,filled,hold,time,sway=0}){stand.coat.rotation.z=Math.sin(time*9)*.05*sway;mesh.material.opacity=.80*light;if(light<.01)return;
  const key=[lx.toFixed(3),lz.toFixed(3),x.toFixed(3),z.toFixed(3),filled.toFixed(2),hold.toFixed(2),filled>.02?time*12|0:0].join();if(key===was)return;was=key;draw(lz-z>.14?cast(lx,lz,x,z):null,cast(lx,lz,COAT.x,COAT.z),filled,hold,time)}}}
