// Owner, 28 December 2026 ("work on the texturing and surfacing of all stuff in the game"): the bed wore the finish of
// a painted box, because a plain colour read as "paint". A thing can now name its finish on its material; the shader
// reads that name first, and the house's merge keeps it. (Velvet and brushed paint were tried and taken out.)
import {textureCanvas} from './helpers/render-node.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {readFileSync} from 'node:fs';
import {surfaceKind,handmade,HAND} from '../src/render/surface-noise.js';
import {createHouse} from '../src/render/house.js';
import {FINISH,finished,mat,palette} from '../src/render/primitives.js';

const stage=t=>{textureCanvas(t);const make=document.createElement;document.createElement=(...a)=>{const c=make(...a),x=c.getContext('2d');
  return {...c,getContext:()=>new Proxy(x,{get:(o,k)=>k==='getImageData'?(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):o[k]})}}};
const source=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const text=HAND.quilt??'',number=r=>+(text.match(r)?.[1]??NaN);

test('a finish is named on the material and read before any map',t=>{stage(t);
 assert.deepEqual(Object.keys(FINISH),['quilt','velvet','linen','knit','pile','textile']);
 assert.equal(surfaceKind(finished(0xc88fa4,'quilt')),'quilt');
 assert.equal(surfaceKind(finished(0xc88fa4,'marble')),'paint','an unknown name falls back to what the map says');
 assert.equal(surfaceKind(mat(palette.cream)),'paint');
});
test('the quilting darkens by 15% at most, keeps its gloss and is gone where its diamonds are too small to draw',()=>{
 assert.ok(number(/lift\*(\.\d+)/)+number(/-(\.\d+)\*seam/)<=.1501,'too dark in a corner of a diamond');
 assert.ok(FINISH.quilt+number(/rough=n\.a\*(\.\d+)/)<=.65,'too dry');assert.ok(number(/h=(\.\d+)/)<=.003);
 const code=source('src/render/surface-noise.js');
 assert.match(code,/lift=\(cell\.x-cell\.y\)\*near/);assert.match(code,/seam=near\*/);
});
test('the bed keeps its finish and its colours through the merge and the dressing, in one drawing',t=>{stage(t);
 const house=createHouse(new T.Scene()),seen=[],hues=new Set();
 house.root.traverse(o=>{if(o.isMesh&&o.material?.userData?.finish==='quilt')seen.push(o)});
 for(const o of seen){const c=o.geometry.attributes.color;
  if(c)for(let i=0;i<c.count;i++)hues.add(new T.Color().fromBufferAttribute(c,i).getHex())}
 assert.equal(seen.length,1);for(const h of [0xc496a0,0xabafc5])assert.ok(hues.has(h),`lost ${h.toString(16)}`);
 handmade(house.root);assert.ok(seen[0].material.customProgramCacheKey().startsWith('handmade-quilt'));
});
