// Roughness maps (owner, 2026-12-27: "Apply roughness map"). Shine tells use: a tile's face is trodden smooth and its
// joint stays dry, tarnish is dark and dull, wax wears off in patches, a stone is smoothest on its worn edges.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {TEXTILE} from '../src/render/textile.js';
import {textureCanvas} from './helpers/render-node.mjs';
import {reliefMap,roughMap} from '../src/render/surface-relief.js';
import {HAND,handmade} from '../src/render/surface-noise.js';
import {createHouse} from '../src/render/house.js';
import {createLevantineSetting} from '../src/render/levantine-setting.js';

const source=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const stage=t=>{textureCanvas(t);const make=document.createElement;document.createElement=(...a)=>{
 const c=make(...a),x=c.getContext('2d');return {...c,getContext:()=>new Proxy(x,{get:(o,k)=>
  k==='getImageData'?(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):o[k]})}}};
// Compared without printing: a failed assert.equal on two textures writes them out for minutes.
const same=(a,b)=>assert.ok(a===b,`${a?.name} is not ${b?.name}`);
const shine=(m,u,v)=>{const {data,width:w,height:h}=m.image;return data[(Math.floor(v*h)*w+Math.floor(u*w))*4+1]/255};
// Runs a line of HAND as numbers: what a surface answers for a given noise, grain, shade of its own and corner.
const run=(kind,{n,w=0,own=0,mine=0,at=[0,0,0]}={})=>{
 const js=HAND[kind].replace(/float mine=.*?;/s,'').replace(/float edge=/,'const edge=')
  .replace('dot(smoothstep(.80,1.,abs(vPart.xyz)),vec3(1.))','corners(.80,1.)');
 const corners=(a,b)=>at.reduce((sum,c)=>{const t=Math.max(0,Math.min(1,(Math.abs(c)-a)/(b-a)));return sum+t*t*(3-2*t)},0);
 return new Function('n','w','own','mine','corners',`let v=0,warm=0,h=0,rough=0,lift=0,seam=0;const max=Math.max;${js}
  return {v,rough}`)({r:0,g:0,a:0,...n},w,own,mine,corners)};

test('a tile is smooth on its face and dry in its joints, on the same grid as its relief',()=>{
 for(const kind of ['tile','court']){const m=roughMap(kind);
  same(roughMap(kind),m);assert.equal(m.colorSpace,T.NoColorSpace);assert.ok(m.generateMipmaps);
  assert.deepEqual(m.repeat.toArray(),reliefMap(kind).repeat.toArray());
  for(const p of [[.005,.4],[.995,.4],[.4,.005],[.4,.995]])assert.ok(shine(m,...p)>.95,kind+': the joint is dry');
  for(let u=.12;u<.9;u+=.05)for(let v=.12;v<.9;v+=.05)
   assert.ok(shine(m,u,v)>.5&&shine(m,u,v)<.7,`${kind}: the face is smooth at ${u}, ${v}`)}
});
test('every laid floor wears its roughness map; rugs and painted walls have none; wood, brass and cloth keep theirs',t=>{
 stage(t);const scene=new T.Scene(),house=createHouse(scene);createLevantineSetting(house.root);
 const before=new Map();house.root.traverse(o=>{const m=o.material;if(m?.roughnessMap)before.set(m,m.roughnessMap)});
 handmade(house.root);const seen={tile:0,court:0,level:0};let kept=0;
 house.root.traverse(o=>{const m=o.material;if(!m)return;if(before.has(m)){same(m.roughnessMap,before.get(m));kept++}
  if(!m.map)return;const p=m.map.userData.pattern??'';
  if(p.startsWith('eight')){same(m.roughnessMap,roughMap('tile'));seen.tile++}
  else if(m.map.name==='courtyard-stone'){same(m.roughnessMap,roughMap('court'));seen.court++}
  else if(p){same(m.roughnessMap,null);seen.level++}});
 assert.equal(seen.tile,4);assert.equal(seen.court,1);assert.ok(seen.level>=6&&kept>5);
});
test('shine agrees with colour and wear',()=>{
 const dark=run('brass',{n:{a:-.6}}),bright=run('brass',{n:{a:.6}});
 assert.ok(dark.v<bright.v&&dark.rough>bright.rough+.2,'tarnish is dark and dull, rubbed brass bright and smooth');
 const waxed=run('wood',{n:{a:-.6}}),worn=run('wood',{n:{a:.6}});assert.ok(worn.rough-waxed.rough>.2,'wax wears in patches');
 assert.ok(run('wood',{w:.5}).rough>run('wood',{w:-.5}).rough,'the open grain is drier than the dense');
 const face=run('stone',{at:[0,0,1]}).rough,edge=run('stone',{at:[0,1,1]}).rough;
 assert.ok(edge<face-.15,'a worn edge is smoother');assert.equal(face,0,'the middle of a face is as it was');
 assert.equal(run('stone').rough,0,'and so is a slab or an arch, which has no corners');
 assert.ok(run('tile',{n:{a:.6}}).rough-run('tile',{n:{a:-.6}}).rough>.2,'a floor is trodden in patches');
 assert.ok(run('tile',{mine:.5}).rough-run('tile',{mine:-.5}).rough>.1,'one floor tile differs from the next');
 assert.ok(run('wall',{n:{a:.6}}).rough<-.1,'limewash is rubbed smooth here and there');
 assert.ok(run('paint',{own:.5}).rough-run('paint',{own:-.5}).rough>.1,'one leaf or roof tile differs from the next');
 assert.match(TEXTILE,/rough=\.05;/);assert.doesNotMatch(TEXTILE,/rough[+-]=/,'cloth stays dry, all over');
 for(const kind of Object.keys(HAND)){const all=[-.6,0,.6].map(a=>run(kind,{n:{a}}).rough);
  assert.ok(Math.abs(all[0]+all[1]+all[2])<.25,kind+': on the whole nearly as shiny as it was')}
});
test('the shine reaches the surface, from the baked noise only, and a map a surface already has is kept',()=>{
 const code=source('src/render/surface-noise.js');
 assert.match(code,/nzR=rough;/);
 for(const [kind,line] of Object.entries(HAND))
  assert.doesNotMatch(line.replace(/float mine=.*?;/s,''),/nzT2|nzH|texture2D|sin\(|fract/,kind+': no noise worked out live');
 assert.match(code,/roughnessFactor=clamp\(roughnessFactor\+nzR,\.15,1\.\);/);
 assert.match(code,/m\.roughnessMap\?\?=roughFor\(m\.map\)/);
});
