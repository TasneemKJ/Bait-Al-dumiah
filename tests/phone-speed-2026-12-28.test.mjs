// Owner, 28 December 2026: "Bait is too slow on my phone", then "Do": remove the freeze, give phones a lighter look,
// remember the sharpness that worked. The study: studio/perf/phone-speed-2026-12-28.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {createLens} from '../src/render/miniature-lens.js';
import {detail,pixelGovernor,lensKeeper,WARM_UP,SLOW_HOLD,FAST_HOLD} from '../src/render/visual-policy.js';
import {createSharpness,SHARPNESS_KEY} from '../src/sharpness.js';
const narrow=T.ShaderChunk.shadowmap_pars_fragment;
const {softShadows,setShadows}=await import('../src/render/soft-shadow.js');
const read=f=>fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8');

// A renderer that only writes down what it is asked to draw, and where to.
function pen(){
 const p={target:null,drawn:[],autoClear:true,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.15,
  outputColorSpace:T.SRGBColorSpace,shadowMap:{},state:{buffers:{stencil:{setTest(){}},depth:{},color:{}}},
  getDrawingBufferSize:v=>v.set(200,400),getSize:v=>v.set(200,400),domElement:{clientWidth:390,clientHeight:844},getPixelRatio:()=>2,
  getContext:()=>({getExtension:()=>null}),getRenderTarget:()=>p.target,
  setRenderTarget(t){p.target=t},getClearColor:c=>c.set(0),getClearAlpha:()=>1,setClearColor(){},clear(){},clearDepth(){},
  render(scene){p.drawn.push([scene,p.target])}};
 return p;
}
test('a slow device loses the glow and the blur, and nothing else: the house is drawn into the same picture as before',()=>{
 const p=pen(),scene=new T.Scene(),lens=createLens(p,scene,new T.OrthographicCamera());
 const frame=o=>{p.drawn=[];lens.draw({on:true,focus:9,soft:.01,glow:true,...o});
  return {house:p.drawn.filter(([s])=>s===scene).map(([,t])=>t),all:p.drawn.length}};
 frame({});const full=frame({}),bare=frame({soft:0,glow:false});
 for(const f of [full,bare]){assert.equal(f.house.length,1);assert.equal(f.house[0]?.texture.type,T.HalfFloatType,'straight to the screen: every program is built again')}
 assert.ok(bare.all<full.all-5,`${full.all} drawings, then ${bare.all}`);
 assert.match(read('render/world-frame.js'),/lens\.draw\(\{on:state\.settings\.quality!=='low'\|\|!st\.smooth,glow:st\.fine&&st\.look==='full',/);
});
test('a phone gets the lighter look by itself; High brings the full one, a tablet has it',()=>{
 for(const [w,h] of [[390,844],[844,390]]){
  assert.deepEqual([detail(w,h,'auto',3).look,detail(w,h,'auto',3).pixelRatio],['light',3]);
  assert.deepEqual([detail(w,h,'high',3).look,detail(w,h,'high',3).pixelRatio],['full',3]);
  assert.equal(detail(w,h,'low',3).look,'low')}
 assert.deepEqual([detail(1024,1366,'auto',2).look,detail(1024,1366,'auto',2).pixelRatio],['full',2]);
 const frame=read('render/world-frame.js');
 assert.match(frame,/w\.mirrors\.update\(\{renderer,camera,uniforms:atmosphere\.table,\s*on:st\.look==='full',/,'the table and the water');
 assert.match(frame,/setShadows\(renderer\.shadowMap,scene,budget\.shadows,st\.look==='full'\);\s*lamps\.update\(st\.look==='full'\);/);
});
test("the lighter look's shadow edge is three.js's own narrow one; the wide one stays for the full look",()=>{
 const key=new T.DirectionalLight();Object.assign(key.shadow.camera,{left:-9,right:9,top:12,bottom:-5,near:1,far:35});softShadows(key);
 const now=T.ShaderChunk.shadowmap_pars_fragment,part=(s,a,b)=>{const i=s.indexOf(a,s.indexOf('float getShadow('));return s.slice(i+a.length,s.indexOf(b,i))};
 const PCF='#if defined( SHADOWMAP_TYPE_PCF )',SOFT='#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',VSM='#elif defined( SHADOWMAP_TYPE_VSM )';
 assert.equal(part(now,PCF,SOFT).trim(),part(narrow,SOFT,VSM).trim());assert.match(part(now,SOFT,VSM),/nzDisk/);
 const scene=new T.Scene(),m=new T.MeshStandardMaterial(),map={enabled:true,type:T.PCFSoftShadowMap,needsUpdate:false};
 scene.add(new T.Mesh(new T.BoxGeometry(),m));setShadows(map,scene,true,true);assert.equal(m.version,0,'nothing changed, nothing rebuilt');
 setShadows(map,scene,true,false);assert.equal(map.type,T.PCFShadowMap);assert.equal(m.version,1);
 setShadows(map,scene,true,false);assert.equal(m.version,1);setShadows(map,scene,true,true);assert.equal(map.type,T.PCFSoftShadowMap);assert.equal(m.version,2);
});
const run=(g,max,dt,seconds)=>{let r=g.ratio(max,dt);for(let s=0;s<seconds;s+=dt)r=g.ratio(max,dt);return r};
// A phone too slow above 1.5: a frame takes longer the sharper it is.
const slowPhone=(g,seconds)=>{let r=g.ratio(2,1/60),changes=0,poor=0;
 for(let t=0;t<seconds;){const dt=r>1.5?.026:1/60,n=g.ratio(2,dt);t+=dt;if(dt>.02)poor+=dt;if(n!==r)changes++;r=n}return {r,changes,poor}};
test('the sharpness that worked is where the next start begins: smooth from the first frame, no change at the start',()=>{
 const kept=[],first=slowPhone(pixelGovernor({keep:v=>kept.push(v)}),30);
 assert.equal(first.r,1.5);assert.equal(kept.at(-1),1.5,'known as soon as it is needed');assert.ok(first.poor>3);
 const next=slowPhone(pixelGovernor({start:kept.at(-1)}),45);assert.deepEqual(next,{r:1.5,changes:0,poor:0});
 assert.equal(lensKeeper()('auto',1,2),false,'and one that needed less still starts without glow and blur');
});
test('a phone that was only busy that day gets its sharpness back, and that is remembered too',()=>{
 const kept=[],g=pixelGovernor({start:1,keep:v=>kept.push(v)});
 assert.equal(run(g,2,1/60,40),1,'not in the middle of the first things to do');
 assert.equal(run(g,2,1/60,60),2);assert.equal(kept.at(-1),2);
});
test('nothing is written down while a phone keeps its full sharpness, or while the pace is held at 30',()=>{
 const kept=[],g=pixelGovernor({keep:v=>kept.push(v)});run(g,2,1/60,60);assert.deepEqual(kept,[]);
 const low=pixelGovernor({keep:v=>kept.push(v)});for(let t=0;t<120;){const dt=low.resting()?1/30:.045;t+=dt;low.ratio(2,dt)}
 assert.deepEqual(kept,[],'Low Power Mode says nothing about the next start');
});
test('a remembered value that makes no sense is no value',()=>{
 for(const start of [NaN,null,undefined,'1.5',-3,0,99])assert.equal(pixelGovernor({start}).ratio(2,1/60),2,String(start));
 assert.equal(pixelGovernor({start:1.5}).ratio(1.25,1/60),1.25,'never over the ceiling');
 assert.ok(WARM_UP&&SLOW_HOLD&&FAST_HOLD);
});
test('it is kept on the device, for each look apart, outside the save; broken or blocked storage does no harm',()=>{
 const data=new Map(),store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},a=createSharpness(store);
 assert.equal(a.recall('light'),null);a.remember('light',1.5);a.remember('full',2.25);
 const b=createSharpness(store);assert.equal(b.recall('light'),1.5);assert.equal(b.recall('full'),2.25);assert.equal(b.recall('low'),null);
 assert.ok(!SHARPNESS_KEY.startsWith('bait-al-dumiah.v1'),'it belongs to the phone, not to the house that is saved and moved');
 for(const raw of ['{broken','[]','null','7','{"light":"big"}','{"light":-1}','{"light":1e9}']){data.set(SHARPNESS_KEY,raw);
  const c=createSharpness(store);assert.equal(c.recall('light'),null,raw);c.remember('light',1.25);assert.equal(createSharpness(store).recall('light'),1.25)}
 const no=()=>{throw new Error('blocked')};
 for(const s of [undefined,null,{getItem:no,setItem:no}]){const c=createSharpness(s);assert.equal(c.recall('light'),null);c.remember('light',1.5)}
});
