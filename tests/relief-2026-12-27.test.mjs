// Normal mapping (owner, 2026-12-27: "Lets do/apply normal mapping"). What is really raised stands up in the light:
// the joints between tiles and the edges of each stone. A pattern lies level: carved stars and raised rugs were tried,
// and a blind judge preferred the game without them, twice.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import {reliefMap} from '../src/render/surface-relief.js';
import {handmade,noiseTile,noiseSlopes,NOISE_SIZE} from '../src/render/surface-noise.js';
import {createHouse} from '../src/render/house.js';
import {createLevantineSetting} from '../src/render/levantine-setting.js';

const source=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
// the slope a pixel stands for, along u and v
const slope=(map,u,v)=>{const {data,width:w,height:h}=map.image,i=(Math.floor(v*h)*w+Math.floor(u*w))*4;
 const n=[0,1,2].map(k=>data[i+k]/127.5-1);assert.ok(Math.abs(Math.hypot(...n)-1)<.03,'a normal has length one');
 return [-n[0]/n[2],-n[1]/n[2]]};
const stage=t=>{textureCanvas(t);const make=document.createElement;document.createElement=(...a)=>{
 const c=make(...a),x=c.getContext('2d');return {...c,getContext:()=>new Proxy(x,{get:(o,k)=>
  k==='getImageData'?(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):o[k]})}}};

test('a tile falls into the joint on every side, and its pattern lies level with its face',()=>{
 for(const kind of ['tile','court']){const m=reliefMap(kind);
  assert.equal(reliefMap(kind),m,'made once');assert.equal(m.colorSpace,T.NoColorSpace);assert.ok(m.generateMipmaps);
  assert.equal(m.wrapS,T.RepeatWrapping);
  assert.ok(slope(m,.045,.4)[0]>.1&&slope(m,.955,.4)[0]<-.1,kind+': rises from the joint left and right');
  assert.ok(slope(m,.4,.045)[1]>.1&&slope(m,.4,.955)[1]<-.1,kind+': and below and above');
  assert.ok(Math.hypot(...slope(m,.10,.10))<.02,kind+': the face between is flat')}
 for(const kind of ['tile','court'])for(let u=.1;u<.9;u+=.04)for(let v=.1;v<.9;v+=.04)
  assert.ok(Math.hypot(...slope(reliefMap(kind),u,v))<.02,`${kind}: relief on the pattern at ${u}, ${v}`);
});
test('the relief repeats with the painted tiles: eight a side in a room, four times seven in the courtyard',t=>{stage(t);
 assert.deepEqual(reliefMap('tile').repeat.toArray(),[8,8]);assert.deepEqual(reliefMap('court').repeat.toArray(),[28,6]);
 const scene=new T.Scene(),house=createHouse(scene);createLevantineSetting(house.root);handmade(house.root);
 const seen={};house.root.traverse(o=>{const m=o.material;if(!m?.map)return;const p=m.map.userData.pattern??'';
  const k=p.startsWith('eight')?'tile':p.startsWith('stepped')?'rug':m.map.repeat.x>1?'court':p.startsWith('lime')?'wall':null;
  if(!k)return;(seen[k]??=[]).push(m.normalMap)});
 assert.equal(seen.tile.length,4);assert.equal(seen.rug.length,3);assert.equal(seen.court.length,1);
 for(const k of ['tile','court'])for(const n of seen[k])assert.equal(n,reliefMap(k),k);
 for(const n of [...seen.wall,...seen.rug])assert.equal(n,null,'a painted wall and a dyed rug stay level');
});
test('each stone of a pier has worn edges; a slab, an arch or a basin has none',t=>{stage(t);
 const root=new T.Group();createLevantineSetting(root);handmade(root);let blocks=0,none=0;
 root.traverse(o=>{if(!o.isMesh||!o.material.vertexColors||!(o.material.roughness>.9)||!o.bakedParts)return;
  const a=o.geometry.attributes.aPart;for(const p of o.bakedParts){const v=[a.getX(p.vertexStart),a.getY(p.vertexStart),
   a.getZ(p.vertexStart)];if(p.source.name==='coursed-stone-pier'){blocks++;for(const c of v)assert.equal(Math.abs(c),1)}
   else if(p.source.geometry.type!=='BoxGeometry'){none++;assert.deepEqual(v.map(Math.abs),[0,0,0])}}});
 // outwards: the height falls towards an edge, so the slope there is taken away on the side it lies on
 assert.match(source('src/render/surface-noise.js'),/WORN='nzSlope-=\.\d+\*sign\(vPart\.xyz\)/);assert.equal(blocks,60);assert.ok(none>=4);
});
test('the fine relief is a normal map too: slopes of the same tile, level on average, nothing worked out on screen',()=>{
 const s=noiseSlopes(),d=s.image.data,g=noiseTile().image.data,N=NOISE_SIZE;assert.equal(noiseSlopes(),s);
 assert.ok(s.generateMipmaps);
 for(const c of [0,1,2,3]){let sum=0,flat=0;for(let i=c;i<d.length;i+=4){sum+=d[i];flat+=Math.abs(d[i]-128)}
  assert.ok(Math.abs(sum/(N*N)-128)<1.5,'channel '+c+' leans');assert.ok(flat/(N*N)>4,'channel '+c+' is flat')}
 // channel of the slope, channel of the noise it belongs to, and the way it runs (one pixel right, one row up)
 for(const [c,of,dx,dy] of [[0,1,1,0],[1,1,0,1],[2,2,1,0],[3,2,0,1]]){let agree=0,all=0;
  for(let y=3;y<N-3;y+=7)for(let x=3;x<N-3;x+=5){const at=k=>g[((y+k*dy)*N+x+k*dx)*4+of],rise=at(1)-at(-1);
   if(Math.abs(rise)<5)continue;all++;if(Math.sign(rise)===Math.sign(d[(y*N+x)*4+c]-128))agree++}
  assert.ok(all>200&&agree/all>.97,`slope ${c} follows its noise: ${agree} of ${all}`)}
 const code=source('src/render/surface-noise.js');assert.doesNotMatch(code,/dFd[xy]\(nz/);assert.match(code,/normalMatrix\*/);
 assert.match(code,/normal-sl\+dot\(sl,normal\)\*normal/,'a slope lowers the normal against its rise');
});
