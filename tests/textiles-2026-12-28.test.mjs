// Cloth that can be felt (owner, 2026-12-28: "i dont feel fabrics, wool, cushions"). Before this day a sofa, a ball of wool
// and a linen cushion were all called paint, and the one cloth had a relief of half a dot. STYLE.md §4.
import test from 'node:test';import assert from 'node:assert/strict';
import * as T from 'three';import {textureCanvas} from './helpers/render-node.mjs';
import {CLOTH,TEXTILE,isCloth} from '../src/render/textile.js';
import {FINISH,finished,finishPaint} from '../src/render/primitives.js';
import {surfaceKind} from '../src/render/surface-noise.js';
import {craftMaterial} from '../src/render/textiles.js';
import {createHouse} from '../src/render/house.js';
const stage=t=>{textureCanvas(t);const make=document.createElement;document.createElement=(...a)=>{
 const c=make(...a),x=c.getContext('2d');return {...c,getContext:()=>new Proxy(x,{get:(o,k)=>
  k==='getImageData'?(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):o[k]})}}};

test('no thread is finer than a phone can show: .04 of a house unit, about 8 dots',()=>{
 const sizes=[...TEXTILE.replace(/floor\(on\/vec2\(\.008,\.026\)\)/,'').matchAll(/on\/(?:vec2\()?(\.\d+)(?:,(\.\d+))?/g)].flatMap(m=>[m[1],m[2]].filter(Boolean).map(Number));
 assert.ok(sizes.length>=5,'read: '+sizes);for(const s of sizes)assert.ok(s>=.04,'a thread of '+s);
 assert.ok((TEXTILE.match(/near=1\.-smoothstep/g)??[]).length>=3,'each weave fades before it is too small to draw')});
test('a rug seen from very near is not a floor of cobbles: its knots sink and hairs take over',()=>
 assert.match(TEXTILE,/far=smoothstep\(\.0022,\.0060,fw\),near=.*\*mix\(\.22,1\.,far\)/));
test('cloth is dry, and called by its own name',t=>{stage(t);
 for(const k of ['velvet','linen','knit','pile']){assert.ok(isCloth(k));assert.ok(FINISH[k]>=.9,k);assert.equal(surfaceKind(finished(0x93ae9c,k)),k)}
 assert.equal(surfaceKind(finishPaint('textile')),'textile');assert.equal(surfaceKind(craftMaterial(0xefe3cf)),'cloth','every other woven thing is linen');
 assert.ok(!isCloth('paint')&&!isCloth(undefined))});
test('the sofa, the wool, the linen and the bedding are cloth in the built house, all in one batch a room',t=>{stage(t);
 const house=createHouse(new T.Scene()),found=new Set(),alone=[];let batches=0,rugs=0,fringes=0;
 house.root.traverse(o=>{if(!o.isMesh)return;const f=o.material?.userData?.finish;
  if(o.material?.map?.userData.pattern?.startsWith('stepped')){rugs++}
  if(f==='textile'){batches++;const uv=o.geometry.attributes.uv;for(let i=0;i<uv.count;i++)found.add(uv.getX(i))}
  else if(isCloth(f))alone.push(o.name);
  fringes+=(o.bakedParts??[{source:o}]).filter(p=>p.source.name==='rug-fringe').length});
 assert.deepEqual([...found].sort(),[CLOTH.velvet,CLOTH.linen,CLOTH.knit]);assert.deepEqual(alone,[]);
 assert.ok(batches<=4,'batches: '+batches);assert.ok(rugs>=3);assert.equal(fringes,rugs*2,'two ends to a rug: '+fringes)});
