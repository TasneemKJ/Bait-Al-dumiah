// The waxed table under the house and the water of the fountain are flat, so each holds a true mirror picture (owner, 2026-12-27).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {mirrorEye,sheen,createMirrors,handMarks,LEVEL as TABLE,REACH} from '../src/render/mirror.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {HOME_GLSL,homeUniforms,updateHomeUniforms,PORCH_FRONT} from '../src/render/home-backdrop.js';
import {createObjectInteractions} from '../src/render/object-interactions.js';
import {createSlotMarkers} from '../src/render/decor-sync.js';
import {readFileSync} from 'node:fs';

const LEVEL=-.7;
function camera(azimuth=.2,polar=1.33,zoom=1){
 const c=new T.OrthographicCamera(-4,4,8.6,-8.6,.1,100);c.zoom=zoom;
 c.position.setFromSphericalCoords(30,polar,azimuth).add(new T.Vector3(.4,3.6,0));c.lookAt(.4,3.6,0);
 c.updateProjectionMatrix();c.updateMatrixWorld(true);return c;
}
const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,`${a} is not ${b}`);
const screen=(p,c)=>{const q=p.clone().project(c);return [q.x*.5+.5,q.y*.5+.5]};

test('a thing is mirrored exactly where a real table would show it, from every side the camera may look',()=>{
 const eye=new T.OrthographicCamera();
 for(const [az,polar,zoom] of [[0,1.33,1],[.48,1.1,1],[-.48,1.5,2.4]])for(const [low,high] of [[0,1],[0,.3],[.21,.62]]){
  const c=camera(az,polar,zoom);mirrorEye(c,LEVEL,eye,[0,low,1,high]);
  for(const p of [[0,0,2],[-3.4,.3,2.9],[5,6,-1],[1,-.7,3.7]].map(a=>new T.Vector3(...a))){
   const [x,y]=screen(new T.Vector3(p.x,2*LEVEL-p.y,p.z),c),[u,v]=screen(p,eye);
   near(u,1-x);near(low+v*(high-low),y);
  }
 }
});
test('what lies under the mirror is not in it; what stands on it is',()=>{
 const eye=new T.OrthographicCamera(),c=camera();mirrorEye(c,.026,eye);
 const depth=p=>new T.Vector3(...p).project(eye).z;
 for(const p of [[0,.02,2],[-3.4,-.3,3.4],[4,-.6,-2]])assert.ok(depth(p)<-1,'under the water');
 for(const p of [[0,.04,2],[-3.4,.3,2.9],[4,7,-2]])assert.ok(depth(p)>-1&&depth(p)<1,'over the water');
});
test('the lower the eye, the more the wax shines; never a full mirror',()=>{
 const low=sheen(camera(0,1.5)),mid=sheen(camera(0,1.33)),high=sheen(camera(0,1.1));
 assert.ok(low>mid&&mid>high&&high>0&&low<.75,`${high} ${mid} ${low}`);
});

function stage(){
 const scene=new T.Scene(),root=new T.Group(),sky=new T.Mesh(),lamp=new T.DirectionalLight(),mark=new T.Mesh(),
  water=new T.Mesh(new T.CircleGeometry(.55,8),new T.MeshStandardMaterial()),chair=new T.Mesh(new T.BoxGeometry()),
  tassel=new T.Mesh(new T.SphereGeometry(.05));
 water.rotation.x=-Math.PI/2;water.position.set(-3.4,.026,2.92);root.add(water,mark,chair,tassel);scene.add(root,sky,lamp);
 const drawn=[],renderer={target:null,shadowMap:{needsUpdate:true},getRenderTarget(){return this.target},setRenderTarget(t){this.target=t},clear(){},
  getDrawingBufferSize:v=>v.set(786,1704),render:(s,eye)=>drawn.push({eye,target:renderer.target,sky:sky.visible,
   mark:mark.visible,water:water.visible,chair:chair.visible,lamp:lamp.visible,tassel:tassel.visible,
   shade:renderer.shadowMap.needsUpdate})};
 const uniforms={mirror:{value:null},band:{value:new T.Vector2(0,1)},foot:{value:47},res:{value:new T.Vector2(393,852)},sheen:{value:0},horizon:{value:.4},porch:{value:new T.Vector4(0,.3,1,.3)}};
 const mirrors=createMirrors({scene,house:root,water,hidden:[mark]}),c=camera();
 return {drawn,renderer,uniforms,sky,tassel,mark,water,scene,c,mirrors,
  frame:(more={})=>mirrors.update({renderer,camera:c,uniforms,on:true,light:0,...more})};
}
test('the mirror shows the house and its lamps, not the sky, the marks for a hand, or the water itself',()=>{
 const s=stage();s.frame();assert.ok(s.drawn.length>=1);
 for(const d of s.drawn){assert.ok(d.target,'drawn aside, never on the screen');
  assert.deepEqual([d.sky,d.mark,d.water,d.chair,d.lamp],[false,false,false,true,true])}
 assert.deepEqual([s.sky.visible,s.mark.visible,s.water.visible,s.renderer.target],[true,true,true,null],'all is put back');
 assert.ok(s.uniforms.sheen.value>0&&s.uniforms.mirror.value);
});
test('a thing smaller than the blur is left out, and its real shadow never notices',()=>{
 const s=stage();s.frame();
 for(const d of s.drawn){assert.equal(d.tassel,false);assert.equal(d.shade,false,'the shadows are never taken with things missing')}
 assert.equal(s.tassel.visible,true);assert.equal(s.renderer.shadowMap.needsUpdate,true,'they are still to be taken');
});
test('it follows the camera in the same frame, and rests while nothing moves',()=>{
 const s=stage();s.frame();const first=s.drawn.length;
 for(let i=0;i<12;i++)s.frame();const still=s.drawn.length-first;
 assert.ok(still>=2&&still<=10,`${still} drawings in 12 still frames`);
 for(let i=0;i<5;i++){const was=s.drawn.length;s.c.position.x+=.05;s.c.updateMatrixWorld(true);s.frame();
  assert.ok(s.drawn.slice(was).some(d=>d.target.texture===s.uniforms.mirror.value),'the table keeps up with the house')}
 const was=s.drawn.length;s.frame({light:.5});assert.ok(s.drawn.length>was,'a change of light is not kept waiting');
});
test('what stands higher than the wax can hold is not drawn a second time',()=>{
 const s=stage();s.frame();const {x:low,y:high}=s.uniforms.band.value;
 near(high,.4);near(low,.3-REACH*47/852);assert.ok(REACH>3.6&&REACH<6,'the ground floor and no roof');
});
test('the water is taken more seldom than the table while the camera moves',()=>{
 const s=stage();s.frame();const was=s.drawn.length,own=d=>d.target.texture===s.uniforms.mirror.value;
 for(let i=0;i<12;i++){s.c.position.x+=.02;s.c.updateMatrixWorld(true);s.frame()}
 const now=s.drawn.slice(was);assert.equal(now.filter(own).length,12);assert.equal(now.filter(d=>!own(d)).length,4);
});
test('the player\u2019s own Low has no mirror, and a view without the table costs nothing',()=>{
 const s=stage();s.frame({on:false});assert.equal(s.drawn.length,0);assert.equal(s.uniforms.sheen.value,0);
 s.uniforms.horizon.value=-.2;s.c.position.y+=40;s.c.updateMatrixWorld(true);s.frame();
 assert.equal(s.drawn.length,0);
});
// Two readers of the change, 2026-12-27: what they proved wrong, each held here.
test('while a finger turns the house the mirror turns with it in the same frame, not one behind',()=>{
 const s=stage(),dom={style:{},addEventListener(){},removeEventListener(){},getRootNode:()=>({addEventListener(){}}),
  ownerDocument:{addEventListener(){}},clientHeight:852,clientWidth:393};
 const o=new OrbitControls(s.c,null);o.target.set(.4,3.6,0);o.domElement=dom;o.enableDamping=true;o.update();s.frame();
 for(let i=0;i<4;i++){s.c.position.applyAxisAngle(new T.Vector3(0,1,0),.03);o.update();
  const at=s.drawn.length;s.frame();const eye=s.drawn[at].eye.clone();
  const p=new T.Vector3(3,.5,2.9);s.c.updateMatrixWorld(true);
  near(screen(p,eye)[0],1-screen(new T.Vector3(3,2*LEVEL-.5,2.9),s.c)[0],1e-6)}
});
test('a slow change of light, a dusk or a nightfall, does not wake the mirror on every frame',()=>{
 const s=stage();s.frame();const was=s.drawn.length;
 for(let i=1;i<=60;i++)s.frame({light:i/600});
 assert.ok(s.drawn.length-was<=60,`${s.drawn.length-was} drawings in 60 frames of dusk`);
});
test('at rest the table and the water take turns, never both in one frame',()=>{
 const s=stage();s.frame();for(let i=0;i<9;i++){const was=s.drawn.length;s.frame();assert.ok(s.drawn.length-was<=1)}
});
test('no mark for the hand is in the mirror: the frame, the glint, the rings and the places to put a thing',()=>{
 const pen=new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true}),was=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>pen})};
 const root=new T.Group();createObjectInteractions(root);createSlotMarkers(root);globalThis.document=was;
 const marks=handMarks(root);assert.equal(marks.length,6);
 assert.ok(root.children.every(o=>marks.includes(o)),'nothing else these two draw is left standing in it');
 const scene=readFileSync(new URL('../src/render/world-scene.js',import.meta.url),'utf8');
 assert.match(scene,/hidden:\[[^\]]*\.\.\.handMarks\(house\.root\)\]/);
});
test('the mirror lies at the level of the table the backdrop draws, and knows how large the house stands on the screen',()=>{
 assert.equal(TABLE,PORCH_FRONT.y);
 const u=homeUniforms(),c=camera();updateHomeUniforms(u,{mix:1,open:1,camera:c,renderer:{getSize:v=>v.set(393,852),getPixelRatio:()=>3}});
 near(u.foot.value,852/17.2,1e-6);
});
test('bare wood keeps its colour: the wax changes only what holds a picture, and never by more than all of it',()=>{
 const wax=HOME_GLSL.slice(HOME_GLSL.indexOf('vec3 waxed('),HOME_GLSL.indexOf('vec3 homeTable('));
 assert.match(wax,/float full=min\(seen\.a,1\.\);/);
 assert.match(wax,/return wood\*\(1\.-gap\*\.38\*held\*full\)\*\(1\.-wax\*full\)\+seen\.rgb\*wax;/);
 assert.match(HOME_GLSL,/if\(!wall&&sheen>0\.\)room=waxed\(/);
});
test('the water\u2019s own shader takes the mirror in: every place it is sewn to is still there in three.js',()=>{
 const s=stage(),shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
 s.water.material.onBeforeCompile(shader);
 assert.match(shader.vertexShader,/varying vec3 vWet;[^]*vWet=\(modelMatrix/);
 assert.match(shader.fragmentShader,/uniform sampler2D wetMirror;[^]*wetSeen=texture2D[^]*#include <opaque_fragment>/);
 assert.ok(shader.uniforms.wetMirror&&shader.uniforms.wetEye&&shader.uniforms.wetSheen);
});
test('each frame feeds the mirror last, after the view has moved, and not in Low',()=>{
 const frame=readFileSync(new URL('../src/render/world-frame.js',import.meta.url),'utf8');
 assert.match(frame,/updateAndClampPhonePan\(w\);w\.mirrors\.update\(\{renderer,camera,uniforms:atmosphere\.table,\s*on:state\.settings\.quality!=='low',/);
});
