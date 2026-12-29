// The visual work (owner, 2026-12-29: "Do the visual work"): a fire with depth in a real hearth, arches of single stones,
// windows that know it is night, joiner's cupboards, and paving that is wet in the rain.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import {HEARTH,FIRE,fireSwell,opening,createHearth,chimneyBreast} from '../src/render/hearth.js';
import {archStones,ARCH} from '../src/render/architecture.js';
import {lightGlass} from '../src/render/window-view.js';
import {handmade,wetStones} from '../src/render/surface-noise.js';
import {createHouse} from '../src/render/house.js';
import {createLevantineSetting} from '../src/render/levantine-setting.js';
import {createState} from '../src/simulation.js';

const stage=t=>{textureCanvas(t);const make=document.createElement;document.createElement=(...a)=>{
 const c=make(...a),x=c.getContext('2d');return {...c,getContext:()=>new Proxy(x,{get:(o,k)=>
  k==='getImageData'?(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):o[k]})}}};
const bright=c=>c.r*.2126+c.g*.7152+c.b*.0722;

test('the fire swells slowly, never blinks and never falls into step; reduced motion holds it',()=>{
 let last=fireSwell(0),most=0;const seen=[];
 for(let t=0;t<120;t+=1/60){const s=fireSwell(t);assert.ok(s>.85&&s<1.15,`${s} at ${t}`);most=Math.max(most,Math.abs(s-last));last=s;seen.push(s)}
 assert.ok(most<.012,`one frame changes it by ${most}: a flicker`);
 for(const step of [60,120,180])assert.ok(seen.slice(0,600).some((s,i)=>Math.abs(s-seen[i+step])>.05),`it repeats every ${step/60} s`);
 assert.equal(fireSwell(5,true),1);assert.equal(fireSwell(NaN),1);
});
test('the flames stand inside the hole, one behind the other, and rise with the game clock only',t=>{
 stage(t);const root=new T.Group(),h=createHearth(root,{x:2.4,y:0}),s=createState();
 assert.equal(h.flames.length,3);assert.equal(new Set(FIRE.z).size,3);
 for(const z of FIRE.z)assert.ok(z<HEARTH.front&&z>HEARTH.back,`${z} is not inside the hearth`);
 h.flames.forEach((f,i)=>{const half=FIRE.wide*FIRE.size[i]/2;
  assert.ok(Math.abs(f.position.x)+half<=HEARTH.half+.001,'a sheet goes into the bricks');
  assert.ok(f.position.y+FIRE.high*FIRE.size[i]<HEARTH.high,'a flame leaves the hearth')});
 const rise=()=>h.flames.map(f=>f.material.uniforms.rise.value.toArray()).flat();
 s.elapsed=4;h.update(s,1);const a=rise();h.update(s,1);assert.deepEqual(rise(),a,'a held clock holds the fire');
 s.elapsed=4.2;h.update(s,1);assert.notDeepEqual(rise(),a);
 s.settings.reducedMotion=true;h.update(s,1);const still=rise();s.elapsed=60;h.update(s,1);assert.deepEqual(rise(),still);
});
test('bricks and floor take their light from the fire, more by night, and sink when the visitor comes',t=>{
 stage(t);const h=createHearth(new T.Group(),{x:0,y:0}),s=createState();s.settings.reducedMotion=true;
 const at=(night,hush)=>{h.update(s,night,hush);return [bright(h.lit.material.color),h.pool.material.opacity]};
 const day=at(0,0),night=at(1,0),hushed=at(1,.6);
 for(const k of [0,1]){assert.ok(night[k]>day[k]);assert.ok(hushed[k]<night[k]*.7)}
 const c=h.lit.geometry.attributes.color,p=h.lit.geometry.attributes.position;let low=0,high=0;
 for(let i=0;i<c.count;i++){if(p.getY(i)<.25)low=Math.max(low,c.getX(i));if(p.getY(i)>.7)high=Math.max(high,c.getX(i))}
 assert.ok(low>high*3,'the vault is as bright as the hearth floor');
});
test('the chimney breast is a wall with a hole in it, where the search for the spoon looks',()=>{
 const g=new T.Group();chimneyBreast(g);const breast=g.children.find(o=>o.name==='hearth-breast');g.updateMatrixWorld(true);
 const hit=(x,y)=>new T.Raycaster(new T.Vector3(x,y,5),new T.Vector3(0,0,-1)).intersectObject(breast).length;
 assert.equal(hit(HEARTH.x,.6),0,'the opening is closed');assert.ok(hit(HEARTH.x-.4,.6)>0);assert.ok(hit(HEARTH.x,1.1)>0);
 assert.ok(opening().every(([x,y])=>Math.abs(x)<=HEARTH.half+1e-9&&y>=0&&y<=HEARTH.high+1e-9));
});
test('an arch is laid of single stones: each one colour, pale and dark in turn, inside the old outline',()=>{
 const g=archStones(),c=g.attributes.color,p=g.attributes.position,tones=[];g.computeBoundingBox();
 for(let i=0;i<c.count;i+=3){const a=[0,1,2].map(k=>[c.getX(i+k),c.getY(i+k),c.getZ(i+k)].join());
  assert.ok(a[0]===a[1]&&a[1]===a[2],'a stripe runs into its neighbour');if(a[0]!==tones.at(-1))tones.push(a[0])}
 assert.equal(tones.length,ARCH.stones);const lum=tones.map(t=>bright(new T.Color(...t.split(',').map(Number))));
 for(let i=1;i<lum.length;i++)assert.ok(Math.abs(lum[i]-lum[i-1])>.15,'two stones alike side by side');
 assert.ok(g.boundingBox.min.y>2.35&&g.boundingBox.max.y<3.30&&Math.abs(g.boundingBox.min.x)<2.27);assert.ok(p.count<6000);
});
test('the glass is dark at night and keeps its day; dusk stays warm',()=>{
 const m=new T.MeshStandardMaterial(),at=(n,d)=>{lightGlass(m,n,d);return bright(m.color)*.5+bright(m.emissive)*m.emissiveIntensity};
 const day=at(0,0);assert.equal(m.color.getHex(),0xb9cacc);assert.equal(m.emissive.getHex(),0x8baaca);assert.equal(m.emissiveIntensity,.14);
 assert.ok(at(1,0)<day*.45,'the night window is as pale as the day');assert.ok(m.emissive.b>m.emissive.r*2,'night is blue');
 at(0,1);assert.ok(m.emissive.r>m.emissive.b,'the golden hour is warm');
});
test('rain wets the paving under the sky and no floor inside; it follows the rain and dries',t=>{
 stage(t);const house=createHouse(new T.Scene());createLevantineSetting(house.root);handmade(house.root);
 const wet=[],dry=[];house.root.traverse(o=>{const m=o.material;if(!m?.map||!m.onBeforeCompile)return;
  const pattern=m.map.userData.pattern??'';if(m.map.name!=='courtyard-stone'&&!pattern.startsWith('eight'))return;
  const s={uniforms:{},vertexShader:'',fragmentShader:'#include <emissivemap_fragment>#include <color_fragment>'};m.onBeforeCompile(s);
  assert.match(s.fragmentShader,/totalEmissiveRadiance\+=nzGlow/);assert.match(s.fragmentShader,/rough-=\.44\*pool/);
  (m.map.name==='courtyard-stone'?wet:dry).push(s.uniforms.uWet)});
 assert.equal(wet.length,1);assert.equal(dry.length,4);
 wetStones(1,1);assert.equal(wet[0].value,1);assert.ok(dry.every(u=>u.value===0));wetStones(0,1);assert.equal(wet[0].value,0);
});
