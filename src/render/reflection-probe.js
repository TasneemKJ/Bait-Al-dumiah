import * as T from 'three';
import {ROOMS} from '../content.js';
import {ROOM_UNIFORMS,TILE,COLS,ROWS,roomBox,bakeReady} from './reflection-room.js';

// The room pictures (owner, 2026-12-27). Each room is seen from its own point, through a cube render of the real house
// with the dolls, the dust and the labels left out; the warm studio stands behind the open front. The six faces are
// drawn one per frame, then packed as one octahedral tile per room. A picture is taken for the light of the moment
// (day or night) when it is first needed, and again when the house has changed, at most every few seconds.
const VERT='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const FRAG=`uniform samplerCube uCube;varying vec2 vUv;
void main(){vec2 f=vUv*2.-1.;vec3 n=vec3(f,1.-abs(f.x)-abs(f.y));float t=max(-n.z,0.);
 n.xy+=(step(0.,n.xy)*2.-1.)*-t;
 vec3 c=texture(uCube,normalize(n)).rgb;float k=max(max(c.r,max(c.g,c.b)),1.5);
 gl_FragColor=vec4(c*1.5/k,k-1.5);}`;   // the room's shape, and apart from it light itself
// The six eyes of a picture. three.js turns them only inside CubeCamera.update(), which draws all six at once; here one
// is drawn per frame, so they are turned at once: without it all six look at the back wall.
export function sixEyes(cube,system){
 const eye=new T.CubeCamera(.05,60,cube);eye.coordinateSystem=system;eye.updateCoordinateSystem();return eye;
}
// A window is ten times as bright as the wall beside it, and a bulb more: that is why both show in a kettle. On screen
// they glow only a little, so while a picture is taken they shine as in life, and are put back after it.
export const BRIGHT={sky:9,moon:3,bulb:7,table:8};
export function trulyBright(root,windows,night,draw){
 const was=new Map();
 root.traverse(o=>{for(const m of [o.material].flat()){
  if(!m?.emissive||was.has(m)||!(m.emissiveIntensity>0)||m.emissive.getHex()===0)continue;
  was.set(m,m.emissiveIntensity);m.emissiveIntensity=windows.has(m)?(night?BRIGHT.moon:BRIGHT.sky):BRIGHT.bulb}});
 try{return draw()}finally{for(const [m,v] of was)m.emissiveIntensity=v}
}
// The house stands on a table in somebody's room. That room's tall window, two panes by three, is what an upright cup
// or kettle shows by day. It is in the scene only while a picture is taken, placed from the picture's own point.
export function tableWindow(){
 const g=new T.Group(),pane=new T.PlaneGeometry(1.12,1.62),
  light=new T.MeshBasicMaterial({color:new T.Color(0xfff0dc).multiplyScalar(BRIGHT.table),side:T.DoubleSide});
 for(let i=0;i<6;i++){const m=new T.Mesh(pane,light);m.position.set((i%2-.5)*1.3,(Math.floor(i/2)-1)*1.8,0);g.add(m)}
 g.position.set(-1.5,-.35,2.2);g.scale.setScalar(.55);g.rotation.y=Math.PI*.9;g.updateMatrixWorld(true);
 g.userData.dispose=()=>{pane.dispose();light.dispose()};return g;
}
// The part of the atlas one room is packed into, set on the target itself in its own pixels: the renderer's setViewport
// is multiplied by the screen's pixel ratio, and on a phone each room was drawn over its neighbours.
export function tileView(atlas,room,set){
 for(const r of [atlas.viewport,atlas.scissor])r.set(room*TILE,set*TILE,TILE,TILE);
 atlas.scissorTest=true;return atlas;
}
// What the house holds, counted without the people and the things drawn on top: a change of it means a new picture.
export function countHouse(root,skip){
 let n=0;const walk=o=>{if(skip.has(o)||!o.visible)return;n++;for(const c of o.children)walk(c)};walk(root);return n;
}

// The things a picture is made with: the atlas, the cube, its six eyes, the outside window, and the packing pass.
function pictureKit(renderer){
 const atlas=new T.WebGLRenderTarget(TILE*COLS,TILE*ROWS,{type:T.HalfFloatType,generateMipmaps:true,
   minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:false});
 const cube=new T.WebGLCubeRenderTarget(TILE,{type:T.HalfFloatType});
 const eye=sixEyes(cube,renderer.coordinateSystem),front=tableWindow(),FRONT=front.position.clone();
 const blitMat=new T.ShaderMaterial({uniforms:{uCube:{value:cube.texture}},vertexShader:VERT,fragmentShader:FRAG,
   depthTest:false,depthWrite:false});
 const blit=new T.Scene();blit.add(new T.Mesh(new T.PlaneGeometry(2,2),blitMat));
 const flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
 return {atlas,cube,eye,front,FRONT,blit,flat,
  dispose(){front.userData.dispose();atlas.dispose();cube.dispose();
   blit.children[0].geometry.dispose();blitMat.dispose()}};
}
// Each thing once: the lit spots for a keepsake were named twice, and the second time they were remembered as hidden,
// so they never came back (27 to 29 December 2026).
export function standAside(things){
 const was=[...new Set(things.filter(Boolean))].map(o=>[o,o.visible]);for(const [o] of was)o.visible=false;
 return ()=>{for(const [o,v] of was)o.visible=v};
}
export function createReflectionProbes({renderer,scene,house,windows,hidden,prepare}){
 const kit=pictureKit(renderer),{atlas,cube,eye,front,FRONT,blit,flat}=kit;
 ROOM_UNIFORMS.uRoomAtlas.value=atlas.texture;
 const captured=[false,false],stale=[false,false];let job=null,clock=0,last=-Infinity,sig=-1,nextCheck=0;

 // Hides what is not the house's own room for one face: the dolls, the ghost, the outside lights' helpers, dust.
 function hideOutside(){
  return standAside([...hidden(),...scene.children.filter(c=>c!==house&&!c.isLight)]);
 }
 function drawFace(){
  const {room,face}=job,back=hideOutside(),was={background:scene.background,shadow:renderer.shadowMap.needsUpdate};
  eye.position.set(...roomBox(room).at);eye.updateMatrixWorld();
  if(job.set===0){front.position.copy(eye.position).add(FRONT);scene.add(front)}
  scene.background=scene.environment;renderer.shadowMap.needsUpdate=false;
  renderer.setRenderTarget(cube,face);renderer.clear();
  trulyBright(house,windows,job.set,()=>renderer.render(scene,eye.children[face]));
  scene.background=was.background;front.removeFromParent();renderer.shadowMap.needsUpdate=was.shadow;
  back();
  job.face++;
 }
 // Packs the six faces of one room into its tile of the atlas (the day row or the night row).
 function packTile(){
  const {room,set}=job,auto=renderer.autoClear;
  tileView(atlas,room,set);renderer.autoClear=false;
  renderer.setRenderTarget(atlas);renderer.render(blit,flat);renderer.autoClear=auto;
  renderer.setRenderTarget(null);
  job.room++;job.face=0;
  if(job.room===ROOMS.length){captured[set]=true;stale[set]=false;last=clock;job=null}
 }
 function step(){job.face<6?drawFace():packTile()}
 // Which light to take next: the first picture at once; a light that is stale or never taken, once it has settled.
 function nextSet(nightMix){
  if(!captured[0]&&!captured[1])return nightMix>.5?1:0;
  const s=nightMix<.03?0:nightMix>.97?1:-1;
  if(s<0||captured[s]&&!stale[s])return -1;
  return bakeReady(clock,last)||!captured[s]?s:-1;
 }
 function watchHouse(){
  if(clock<nextCheck)return;nextCheck=clock+1;prepare?.();       // things made after the first picture join it here
  const now=countHouse(house,new Set(hidden()));
  if(sig>=0&&now!==sig){stale[0]=true;stale[1]=true}
  sig=now;
 }
 return {
  // Called once a frame, after the lights are set. Works one face, or one tile, at a time.
  update({nightMix,dt=0}){
   clock+=dt;watchHouse();
   if(!job){const set=nextSet(nightMix);if(set>=0){prepare?.();job={set,room:0,face:0}}}
   if(job)step();
   const both=captured[0]&&captured[1];
   ROOM_UNIFORMS.uRoomNight.value=both?nightMix:captured[1]?1:0;
   ROOM_UNIFORMS.uRoomOn.value=captured[0]||captured[1]?1:0;
  },
  get captured(){return [...captured]},target:cube,
  dispose:()=>kit.dispose(),
 };
}
