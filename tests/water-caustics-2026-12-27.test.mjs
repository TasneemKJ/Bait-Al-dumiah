// The lamp's light bends in the basin's water and gathers in a moving net on its floor (owner, 2026-12-27).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {createCaustics,sink,swell,WAVES,FLOOR,POINTS,NET,GLOW,MOON} from '../src/render/caustics.js';
import {createLevantineSetting} from '../src/render/levantine-setting.js';
import {KEY_FROM,KEY_AT} from '../src/render/world-scene.js';
import {textureCanvas} from './helpers/render-node.mjs';

const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,`${a} is not ${b}`);
function camera(azimuth=.2,polar=1.33,zoom=1){
 const c=new T.OrthographicCamera(-4,4,8.6,-8.6,.1,100);c.zoom=zoom;
 c.position.setFromSphericalCoords(30,polar,azimuth).add(new T.Vector3(.4,3.6,0));c.lookAt(.4,3.6,0);
 c.updateProjectionMatrix();c.updateMatrixWorld(true);return c;
}
function stage(){
 const root=new T.Group(),water=new T.Mesh(new T.CircleGeometry(.55,8),new T.MeshStandardMaterial()),ripple=new T.Mesh();
 water.rotation.x=-Math.PI/2;water.position.set(-3.4,.026,2.92);root.add(water,ripple);root.updateMatrixWorld(true);
 const key=new T.SpotLight(0xffffff,3);key.position.copy(KEY_FROM);key.target.position.copy(KEY_AT);
 const drawn=[],renderer={target:'screen',shadowMap:{needsUpdate:true},getRenderTarget(){return this.target},
  setRenderTarget(t){this.target=t},render(s,eye){drawn.push({scene:s,eye,target:this.target,shade:this.shadowMap.needsUpdate})}};
 const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
 const net=createCaustics({water,ripple,key}),c=camera();water.material.onBeforeCompile(shader);
 return {net,drawn,renderer,key,shader,water,ripple,c,frame:(more={})=>net.update({renderer,camera:c,time:1,on:true,...more})};
}
test('light enters the water as in nature: from 45 degrees it goes on at 32, the way the lamp points',()=>{
 const way=KEY_AT.clone().sub(KEY_FROM).normalize(),s=sink(way);
 near(Math.hypot(s.x,s.y),Math.tan(Math.asin(Math.SQRT1_2/1.333)),1e-6);
 near(Math.atan2(s.y,s.x),Math.atan2(way.z,way.x));
 near(sink(new T.Vector3(0,-1,0)).length(),0);
});
test('the floor lies where the basin has it, and the water is as wide as its stone lets it',t=>{
 textureCanvas(t);const c=createLevantineSetting(new T.Group()),basin=[];
 c.root.traverse(o=>{if(o.name==='courtyard-water')basin.push(o)});
 near(c.water.position.y-FLOOR.depth,-.167,1e-3);near(FLOOR.wall,.55*Math.cos(Math.PI/8),1e-3);assert.equal(basin.length,1);
});
test('light is moved, never made: what all points bring is the light of still water',()=>{
 const s=stage();s.frame();const u=s.drawn[0].scene.children[0].material.uniforms;
 // each point spreads a soft spot; together, over still water, they come to 1 on every spot of the floor
 const perTexel=(POINTS/NET.size)**2,sigma=u.soft.value*NET.size/(2*NET.half),reach=Math.ceil(sigma*3);let spot=0;
 for(let x=-reach;x<=reach;x++)for(let y=-reach;y<=reach;y++)spot+=Math.exp(-(x*x+y*y)/(2*sigma*sigma));
 near(perTexel*spot*u.share.value,1,.02);
});
test('the net never slides as one sheet: its waves run all ways, and no two alike',()=>{
 let x=0,z=0,all=0;for(const w of WAVES){const k=Math.hypot(w.x,w.z);x+=w.x/k*w.steep;z+=w.z/k*w.steep;all+=w.steep}
 assert.ok(Math.hypot(x,z)/all<.2,'no common way');
 assert.equal(new Set(WAVES.map(w=>Math.hypot(w.x,w.z).toFixed(2))).size,WAVES.length);
 const width=2*FLOOR.wall;for(const w of WAVES){const long=2*Math.PI/Math.hypot(w.x,w.z);
  assert.ok(long>width/8&&long<width/2,`a wave of ${long}: a few broad cells, no swimming pool`)}
});
test('it moves slowly, and hours of play do not make it jump',()=>{
 const a=swell(3600*20),b=swell(3600*20+1/30);
 a.forEach((w,i)=>{assert.ok(w.w>=0&&w.w<=2*Math.PI+1e-6);let d=Math.abs(w.w-b[i].w);d=Math.min(d,2*Math.PI-d);assert.ok(d<.1&&d>0,`${d}`)});
});
test('a new net every other frame at most; none while time stands still',()=>{
 const s=stage();s.frame();assert.equal(s.drawn.length,1);
 for(let i=0;i<10;i++)s.frame({time:1});assert.equal(s.drawn.length,1,'a paused game, or one that asked for less motion');
 for(let i=1;i<=10;i++)s.frame({time:1+i/60});assert.equal(s.drawn.length,6);
});
test('out of sight or in Low it costs nothing, and Low shows the water as it was',()=>{
 const s=stage();s.frame({on:false});assert.equal(s.drawn.length,0);assert.equal(s.shader.uniforms.netLight.value.r,0);
 s.c.position.y+=40;s.c.updateMatrixWorld(true);s.frame();assert.equal(s.drawn.length,0);
 s.c.position.y-=40;s.c.updateMatrixWorld(true);s.frame();assert.equal(s.drawn.length,1,'and it is there again at once');
});
test('it is drawn aside: the screen and the shadows never notice',()=>{
 const s=stage();s.frame();const [d]=s.drawn;assert.ok(d.target.isWebGLRenderTarget);assert.equal(d.shade,false);
 assert.equal(s.renderer.target,'screen');assert.equal(s.renderer.shadowMap.needsUpdate,true);
 assert.equal(d.scene.children[0].isPoints,true,'points, not triangles: the house is near its cap');
});
test('its light is the lamp\u2019s own: the warm sun by day, the pale moon by night, nothing in the dark',()=>{
 const s=stage(),l=s.shader.uniforms.netLight.value;s.key.color.setRGB(1,.8,.6);s.frame();
 near(l.g/l.r,.8);near(l.b/l.r,.6);near(l.r,3*GLOW);
 s.key.color.setRGB(.5,.6,1);s.key.intensity=1;s.frame();assert.ok(l.b>l.r);near(l.b,GLOW);
 s.key.intensity=0;s.frame();assert.equal(l.b,0);
});
test('by night the moon\u2019s net can still be found, and stays well under the sun\u2019s',()=>{
 const s=stage(),l=s.shader.uniforms.netLight.value;s.key.intensity=3.1;s.frame({night:0});const sun=l.r;
 s.key.intensity=.5;s.frame({night:1});near(l.r,.5*GLOW*MOON);assert.ok(l.r>sun*.3&&l.r<sun*.5,`${l.r/sun}`);
});
test('the ring the player sees on the water is the ring that bends the light',()=>{
 const s=stage();s.ripple.scale.setScalar(1.5);s.frame();
 near(s.drawn[0].scene.children[0].material.uniforms.ring.value,.1855*1.5);
});
test('the eye looks through the water too: its ray bends on the way down',()=>{
 const s=stage();s.frame();const d=s.c.getWorldDirection(new T.Vector3()),e=s.shader.uniforms.netEye.value;
 const flat=Math.hypot(d.x,d.z)/1.333;near(Math.hypot(e.x,e.y),flat/Math.sqrt(1-flat*flat),1e-6);
});
test('it is sewn into the water\u2019s own shader, under the mirror, and keeps what was sewn before',()=>{
 const water=new T.Mesh(new T.CircleGeometry(.55,8),new T.MeshStandardMaterial());let before=0;
 water.material.onBeforeCompile=()=>{before++};water.material.customProgramCacheKey=()=>'wet';
 createCaustics({water,ripple:new T.Mesh(),key:new T.SpotLight()});
 const f=T.ShaderLib.standard,sh={uniforms:{},vertexShader:f.vertexShader,fragmentShader:f.fragmentShader};
 water.material.onBeforeCompile(sh);assert.equal(before,1);assert.notEqual(water.material.customProgramCacheKey(),'wet');
 assert.match(sh.vertexShader,/varying vec3 vPool;[^]*vPool=/);
 assert.match(sh.fragmentShader,/uniform sampler2D netMap;[^]*totalEmissiveRadiance\+=/);
});
test('the game feeds it each frame with its own clock, still for who asked for less motion, not in Low',()=>{
 const frame=readFileSync(new URL('../src/render/world-frame.js',import.meta.url),'utf8');
 assert.match(frame,/w\.caustics\.update\(\{renderer,camera,time:st\.reducedMotion\?0:state\.elapsed,\s*on:state\.settings\.quality!=='low',night:st\.nightMix\}\)/);
 assert.match(readFileSync(new URL('../src/render/world.js',import.meta.url),'utf8'),/parts\.caustics\.dispose\(\)/);
});
// Two readers of the change, 2026-12-27: what they proved wrong, or proved unguarded, each held here.
test('the net reaches the water: the picture just drawn, the lamp it was drawn with, and where the basin stands',()=>{
 const s=stage();s.frame();const u=s.shader.uniforms,way=KEY_AT.clone().sub(KEY_FROM).normalize(),lamp=sink(way);
 assert.equal(u.netMap.value,s.drawn[0].target.texture);near(u.netAt.value.x,-3.4);near(u.netAt.value.y,2.92);
 near(u.netSun.value.x,lamp.x);near(u.netSun.value.y,lamp.y);
 const m=s.drawn[0].scene.children[0].material;near(m.uniforms.sun.value.x,lamp.x);
 near(m.uniforms.lamp.value.length(),1);
 assert.deepEqual([m.blending,m.blendSrc,m.blendDst,m.depthTest],[T.CustomBlending,T.OneFactor,T.OneFactor,false],'points add up');
});
test('light gathers under a crest: a ray in water leans toward the higher side',()=>{
 const s=stage();s.frame();const v=s.drawn[0].scene.children[0].material.vertexShader;
 assert.match(v,/p\+sun\*[\d.]+\+tilt\*[\d.]+/);assert.match(v,/tilt-=p\/r\*[\d.]+\*u\*exp/,'the ring is a crest: it falls to both sides');
});
test('the rim and the spout stand in the lamp\u2019s way, the spout as long as it is tall',()=>{
 const s=stage();s.frame();const v=s.drawn[0].scene.children[0].material.vertexShader;
 assert.match(v,/well\(p-lamp\*0\.044\)>0\.508/);const [,long,wide]=v.match(/clamp\(dot\(p,lamp\),0\.,([\d.]+)\)\)<([\d.]+)/);
 near(+long+ +wide,.337,.01);near(+wide,.085,.002);
});
test('shade never takes more light than the water has: it dims, it does not subtract',()=>{
 const s=stage(),f=s.shader.fragmentShader;
 const [,part]=f.match(/diffuseColor\.rgb\*=1\.\+([\d.]+)\*min\(net,0\.\)/);assert.ok(+part>.2&&+part<.7);
 assert.match(f,/float net=netThere\(\)-1\.;/);assert.match(f,/totalEmissiveRadiance\+=netLight\*vec3\([\d.,]+\)\*max\(net,0\.\);/);
 assert.match(f,/uniform float netOn;[^]*if\(netOn>0\.\)/);s.frame();assert.equal(s.shader.uniforms.netOn.value,1);
 s.frame({on:false});assert.equal(s.shader.uniforms.netOn.value,0);
});
