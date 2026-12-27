import * as T from 'three';
import {ROOMS} from '../content.js';
import {countHouse} from './reflection-probe.js';

// Contact shadows (owner, 2026-12-27: "contact shadows"): the thin dark line where a thing meets the floor. The lamp's
// own shadow is soft and falls to one side; this one is tight, all round the foot, and gone a hand's width away.
// Nothing is guessed: each room is looked at once from under its own floor, straight up, and whatever stands lower than
// `reach` darkens the boards round it, the more the nearer. Worked out again only when something in the house changes;
// after that the floor reads one picture, once.
export const CONTACT={reach:.16,fall:.045,wide:[4.72,3.44],floor:.1185,spread:.085,dark:.96,color:0x3a2430,
 px:[592,432],sill:1.56};
// Legs are let into the floor by up to a tenth, so the eye lies below their ends. It sees undersides only: the boards
// and the rugs face up and are not there for it.
export const EYE=-.03;
const HOUSE_Y=.26,SUNK=CONTACT.floor-EYE,VIEW=[CONTACT.wide[0]/2,CONTACT.wide[1]/2],n=x=>x.toFixed(4);
const see=`varying float up;void main(){
 vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 p=modelViewMatrix*p;up=max(0.,-p.z-${n(SUNK)});gl_Position=projectionMatrix*p;}`;
const near=`varying float up;void main(){
 gl_FragColor=vec4(exp(-up/${n(CONTACT.fall)})*step(up,${n(CONTACT.reach)}));}`;
const whole='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
// How dark each spot of the floor is: the nearest foot counts, not the average, so a thin leg grounds as a chest does.
// Nothing is laid where the foot itself stands (a flat brass foot lies lower than the carpet), nor beyond the sill,
// where the floor ends.
const settle=`varying vec2 vUv;uniform sampler2D feet;
void main(){
 vec2 room=floor(vUv*2.),low=room*.5+.0015,high=low+.497;float own=texture2D(feet,vUv).r,dark=own,all=0.;
 for(int j=1;j<9;j++){float r=float(j)*.021;
  for(int i=0;i<20;i++){float a=(float(i)+.5*mod(float(j),2.))*.314159;
   vec2 at=vUv+vec2(cos(a),sin(a))*r*vec2(${n(.5/CONTACT.wide[0])},${n(.5/CONTACT.wide[1])});at=clamp(at,low,high);
   float f=texture2D(feet,at).r;dark=max(dark,f*exp(-r/${n(CONTACT.spread)}));all+=f/160.;}}
 float z=(fract(vUv.y*2.)-.5)*${n(CONTACT.wide[1])};
 float on=1.-step(.98,own);
 gl_FragColor=vec4(on*(1.-(1.-dark)*(1.-.7*all))*smoothstep(${n(CONTACT.sill)},${n(CONTACT.sill-.14)},z));
}`;
const lay='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const shade=`varying vec2 vUv;uniform sampler2D laid;uniform vec3 color;void main(){
 gl_FragColor=vec4(color,texture2D(laid,vUv).r*${n(CONTACT.dark)});
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
// A flat sheet over all four floors; each quarter of the picture is one room.
export function floorSheet(){
 const [w,d]=CONTACT.wide,at=[],uv=[],index=[];
 ROOMS.forEach((room,i)=>{const u=i%2/2,v=Math.floor(i/2)/2,k=i*4;
  for(const [x,z] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
   at.push(room.x+x*w/2,room.y+CONTACT.floor,z*d/2);uv.push(u+(x+1)/4,v+(1+z)/4)}
  index.push(k,k+1,k+2,k,k+2,k+3)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeBoundingSphere();return g;
}
export function createGroundContact({renderer,scene,house,hidden}){
 const [w,h]=CONTACT.px,even={minFilter:T.LinearFilter,magFilter:T.LinearFilter};
 const picture=()=>new T.WebGLRenderTarget(w*2,h*2,even);
 const feet=picture(),laid=picture(),look=new T.ShaderMaterial({vertexShader:see,fragmentShader:near});
 const page=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:whole,fragmentShader:settle,
  uniforms:{feet:{value:feet.texture}},depthTest:false,depthWrite:false}));page.frustumCulled=false;
 const desk=new T.Scene();desk.add(page);
 const sheet=new T.Mesh(floorSheet(),new T.ShaderMaterial({vertexShader:lay,fragmentShader:shade,transparent:true,
  depthWrite:false,uniforms:{laid:{value:laid.texture},color:{value:new T.Color(CONTACT.color)}}}));
 sheet.name='ground-contact';sheet.userData.noBatch=true;sheet.renderOrder=-1;house.add(sheet);
 const eye=new T.OrthographicCamera(-VIEW[0],VIEW[0],VIEW[1],-VIEW[1],0,SUNK+CONTACT.reach);eye.up.set(0,0,1);
 let next=0,todo=0,mark='';
 // What has no body casts nothing: glass, glows, painted shade, and the people, who bring their own.
 function solidOnly(){
  const seen=[...hidden(),sheet,...scene.children.filter(c=>c!==house&&!c.isLight)].filter(o=>o?.visible);
  for(const o of seen)o.visible=false;
  const thin=[];house.traverseVisible(o=>{const m=[o.material].flat()[0];
   if(m&&(!o.isMesh||m.transparent||m.visible===false))thin.push(o)});
  for(const o of thin)o.visible=false;return [...seen,...thin];
 }
 function keep(run){
  const was=[renderer.getRenderTarget(),renderer.autoClear,renderer.shadowMap.needsUpdate,scene.overrideMaterial,
   scene.background];
  renderer.autoClear=false;renderer.shadowMap.needsUpdate=false;run();
  renderer.setRenderTarget(was[0]);renderer.autoClear=was[1];renderer.shadowMap.needsUpdate=was[2];
  scene.overrideMaterial=was[3];scene.background=was[4];
 }
 function take(i){
  const room=ROOMS[i],away=solidOnly();
  eye.position.set(room.x,HOUSE_Y+room.y+EYE,0);eye.lookAt(room.x,99,0);eye.updateMatrixWorld();
  feet.viewport.set(i%2*w,Math.floor(i/2)*h,w,h);feet.scissor.copy(feet.viewport);feet.scissorTest=true;
  keep(()=>{scene.overrideMaterial=look;scene.background=null;
   renderer.setRenderTarget(feet);renderer.clear();renderer.render(scene,eye)});
  for(const o of away)o.visible=true;
 }
 const finish=()=>keep(()=>{renderer.setRenderTarget(laid);renderer.render(desk,eye)});
 return {sheet,busy:()=>todo>0,dispose(){for(const o of [feet,laid,look,page.geometry,page.material])o.dispose()},
  // The sheet is there from the start, reading an empty picture: one that appeared later would count as a change.
  // Once a frame. Every second it asks whether anything was added, moved or taken away; if so, one room a frame.
  update(state,seconds){
   if(seconds>=next){next=seconds+1;
    const own=(state.decor??[]).map(d=>[d.id,d.room,d.slot,d.rotation]);
    const now=countHouse(house,new Set(hidden()))+JSON.stringify(own);
    if(now!==mark){mark=now;todo=ROOMS.length+1}}
   if(!todo)return;
   if(--todo)take(ROOMS.length-todo);else finish()
  }};
}
