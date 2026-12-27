// Owner, 2026-12-27 ("Yes" to: look A into the game, without the mist): the house's surfaces were plain colour and regular
// sine waves. One tile of noise, worked out once at load, now gives wood its grain, each stone and roof tile its own
// shade, plaster a slow unevenness and the night sky thin cloud. Noise worked out live for every pixel lost the graphics.
import {textureCanvas} from './helpers/render-node.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import * as T from 'three';
import {noiseTile,surfaceKind,handmade,NOISE_SIZE} from '../src/render/surface-noise.js';
import {createHouse} from '../src/render/house.js';import {createDolls} from '../src/render/dolls.js';import './helpers/dolls.mjs';
import {mat,palette,glaze} from '../src/render/primitives.js';import {craftMaterial} from '../src/render/textiles.js';
const stage=t=>{textureCanvas(t);const make=document.createElement;document.createElement=(...a)=>{const c=make(...a),x=c.getContext('2d');
  return {...c,getContext:()=>new Proxy(x,{get:(o,k)=>k==='getImageData'?(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):o[k]})}}};
const source=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const compiled=m=>{const s={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
 m.onBeforeCompile(s);return s};
// skin lets light in (translucent.js); what a doll must never wear is the hand-made noise
const isPatched=m=>m.customProgramCacheKey().includes('handmade-');

test('the tile is made once, joins at its edges, and sits around the middle so no surface gets darker',()=>{
 const t=noiseTile();assert.equal(noiseTile(),t);assert.equal(t.generateMipmaps,true);assert.equal(t.wrapS,T.RepeatWrapping);
 const d=t.image.data,N=NOISE_SIZE,at=(x,y,c)=>d[(y*N+x)*4+c];
 for(const c of [0,1,2,3]){let sum=0,seam=0,inside=0;
  for(let i=0;i<N;i++){seam+=Math.abs(at(0,i,c)-at(N-1,i,c))+Math.abs(at(i,0,c)-at(i,N-1,c));
   inside+=Math.abs(at(200,i,c)-at(201,i,c))+Math.abs(at(i,200,c)-at(i,201,c))}
  for(let i=c;i<d.length;i+=4)sum+=d[i];const mean=sum/(N*N);
  let far=0;for(let i=c;i<d.length;i+=4)far+=(d[i]-mean)**2;
  assert.ok(Math.sqrt(far/(N*N))>12,`channel ${c} is almost flat`); // a plain grey tile would pass the rest
  assert.ok(Math.abs(mean-128)<10,`channel ${c} mean ${mean}`);assert.ok(seam<inside*1.6+N,`channel ${c} seam ${seam} inside ${inside}`)}
});
test('wood, plaster, brass and cloth are known; glass, glaze and lit things stay clean',t=>{stage(t);
 assert.equal(surfaceKind(craftMaterial(palette.wood,'wood')),'wood');assert.equal(surfaceKind(craftMaterial(0x123456,'fabric')),'cloth');
 assert.equal(surfaceKind(mat(palette.gold)),'brass');assert.equal(surfaceKind(mat(palette.cream)),'paint');
 for(const m of [glaze(palette.cream),mat(0xb9cacc,{emissive:0xc3bcbb}),new T.MeshBasicMaterial(),
  new T.MeshStandardMaterial({transparent:true})])assert.equal(surfaceKind(m),null);
});
test('the dolls keep their own clean surfaces, even where they share a colour with the house',t=>{stage(t);
 const scene=new T.Scene(),house=createHouse(scene),dolls=createDolls(house.root).dolls,roots=dolls.map(d=>d.root);
 const worn=new Set();for(const r of roots)r.traverse(o=>{if(o.material)[o.material].flat().forEach(m=>worn.add(m))});
 handmade(house.root,roots);
 for(const r of roots)r.traverse(o=>{if(o.material)for(const m of [o.material].flat()){assert.ok(worn.has(m));assert.ok(!isPatched(m),m.name)}});
 // a keepsake placed later in a colour only a doll wears: she still keeps hers
 const dress=[...worn].find(m=>surfaceKind(m)==='paint'),late=new T.Mesh(new T.BoxGeometry(),dress);handmade(new T.Group().add(late));
 assert.ok(!isPatched(dress));assert.ok(isPatched(late.material));
 const kinds=new Set();house.root.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&isPatched(o.material))kinds.add(surfaceKind(o.material))});
 for(const k of ['wood','wall','tile','cloth','brass','paint'])assert.ok(kinds.has(k),`no ${k} in the house`);
});
test('grain runs along the longest side of each board, and each board has a shade of its own',t=>{stage(t);
 const root=new T.Group(),wood=craftMaterial(palette.wood,'wood'),g=new T.BoxGeometry(1,1,1);
 const beam=new T.Mesh(g,wood);beam.scale.set(9,.2,.3);const leg=new T.Mesh(g,wood);leg.scale.set(.06,.7,.06);leg.position.x=2;
 root.add(beam,leg);handmade(root);const p=m=>[...m.geometry.attributes.aPart.array.slice(0,4)];
 assert.deepEqual(p(beam).slice(0,3),[1,0,0]);assert.deepEqual(p(leg).slice(0,3),[0,1,0]);assert.notEqual(p(beam)[3],p(leg)[3]);
 assert.equal(g.attributes.aPart,undefined,'the shared shape is not written on');
});
test('the shader reads the tile and works nothing out itself; every hook is still in Three',t=>{stage(t);
 for(const m of [craftMaterial(palette.wood,'wood'),mat(palette.cream),mat(palette.gold)]){
  const o=new T.Mesh(new T.BoxGeometry(),m);handmade(new T.Group().add(o));const s=compiled(o.material);
  assert.ok(s.uniforms.nzMap.value===noiseTile());for(const w of ['aPart','vPart=','vP='])assert.ok(s.vertexShader.includes(w),w);
  for(const w of ['nzT2(','nzSlope=','roughnessFactor+nzR','normalMatrix*'])assert.ok(s.fragmentShader.includes(w),w)}
 assert.doesNotMatch(source('src/render/surface-noise.js'),/fbm|for\(int/);
});
test('a keepsake placed later is made by the same hand; the title, the table and the sky use the same tile',()=>{
 assert.match(source('src/render/decor-sync.js'),/handmade\(obj\)/);
 assert.match(source('src/render/world-scene.js'),/handmade\(house\.root,\[\.\.\.residents\.dolls[^\n]*ghost\.root\]/);
 const hb=source('src/render/home-backdrop.js');assert.match(hb,/HOME_GLSL=NOISE_READ\+/);assert.doesNotMatch(hb,/sin\(px\.x/);
 assert.doesNotMatch(hb,/nzT2\(|texture2D\(|dFd[xy]\(/,'wall and table are chosen per pixel: say the step (nzStep)');
 const sky=source('src/render/atmosphere.js');assert.match(sky,/nzMap/);assert.match(sky,/if\(!still\)[^;]*drift\.value/);
});
