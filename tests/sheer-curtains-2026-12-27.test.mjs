// Sheer curtains (owner, 2026-12-27): the cloth is thin, so the window stands behind it. Colour, shape and sway stay.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import './helpers/dolls.mjs';
const lit=await import('../src/render/translucent.js'),cloths=await import('../src/render/fabric-shapes.js');
const {handmade}=await import('../src/render/surface-noise.js'),{createHouse}=await import('../src/render/house.js');
const {studioMaterials}=await import('../src/render/film-scene.js');
const {createFirstWeek}=await import('../src/render/first-week.js');
const compiled=m=>{const s={uniforms:{},vertexShader:T.ShaderLib.physical.vertexShader,fragmentShader:T.ShaderLib.physical.fragmentShader};
 m.onBeforeCompile(s);return s};
const curtain=()=>{const root=new T.Group(),c=cloths.drapedCurtain(root,0,0,0,1);handmade(root);return c};
// The very lines the graphics card runs, worked out here: how solid the cloth is at a place, across (u) and up (v).
function solidity(shader){
 const [,thick]=shader.match(/float thick=(.+?);/)??[],[,line]=shader.match(/diffuseColor\.a=(.+?);/)??[];
 assert.ok(thick&&line,'the cloth never says how solid it is');
 const run=new Function('pow2','pow','sqrt','sin','step','vCloth','diffuseColor',`const thick=${thick};return ${line}`);
 return (u,v=.5)=>run(x=>x*x,Math.pow,Math.sqrt,Math.sin,(e,x)=>x<e?0:1,{y:u,z:v},{a:lit.VEIL});
}
test('the cloth of a curtain is see-through, and what stands behind it is drawn first',t=>{textureCanvas(t);
 const m=curtain().material;assert.equal(m.transparent,true);assert.equal(m.opacity,lit.VEIL);
 assert.ok(lit.VEIL>=.3&&lit.VEIL<=.6,'seen squarely, about half the threads and half the holes');
 assert.equal(m.depthWrite,false,'one fold does not wipe out the fold behind it');assert.equal(m.forceSinglePass,true);
});
test('the cloth is thin on the crest of a pleat and thick on its side, the hem is double, nothing is quite solid',t=>{textureCanvas(t);
 const s=compiled(curtain().material).fragmentShader,a=solidity(s),{turns}=lit.PLEAT;
 for(let k=0;k<turns*2;k++){assert.ok(Math.abs(a(k/turns/2)-lit.VEIL)<1e-3,'a crest '+k);
  const side=a((k+.5)/turns/2);assert.ok(side>.6&&side<.9,'a side '+side)}
 assert.ok(a(.5/turns/2,.95)>a(.5/turns/2,.5),'where the cloth is held back its pleats are flatter');
 assert.ok(Math.abs((1-a(0,.01))-(1-lit.VEIL)**2)<2e-3,'the hem is folded double');
 let most=0;for(let u=0;u<=1;u+=.01)for(let v=0;v<=1;v+=.01)most=Math.max(most,a(u,v));assert.ok(most<.98,'most '+most);
 assert.ok(s.indexOf('diffuseColor.a=')<s.indexOf('#include <opaque_fragment>'),'before the colour is written');
});
test('the pleats that are thick are the pleats of the cloth',t=>{textureCanvas(t);
 const {geometry:g}=curtain(),p=g.attributes.position,uv=g.attributes.uv,{deep,turns}=lit.PLEAT;
 for(let i=0;i<p.count;i++)if(uv.getY(i)===1)assert.ok(Math.abs(p.getZ(i)-deep*Math.cos(uv.getX(i)*turns*2*Math.PI))<1e-6);
});
test('the colour, the shape and the light from the window stay as they were',t=>{textureCanvas(t);
 const c=curtain(),s=compiled(c.material);assert.equal(s.uniforms.nzBehind,lit.BEHIND.sky);
 assert.equal(c.geometry.parameters.width,.32);assert.equal(c.geometry.parameters.height,1.45);
 assert.equal(c.name,'draped-curtain');assert.ok(c.material.map,'its cloth');
});
test('a sheer curtain throws no hard shadow, a valance keeps its own',t=>{textureCanvas(t);
 const c=curtain();assert.equal(c.castShadow,false);assert.equal(c.receiveShadow,true);
 assert.equal(cloths.valance(new T.Group(),0,0,0).castShadow,true);
});
test('shades, valances and eaves stay solid cloth',t=>{textureCanvas(t);
 const root=new T.Group();cloths.pleatedShade(root,0,0,0);cloths.valance(root,0,0,0);cloths.eaveScallop(root,0,0,0,0);handmade(root);
 for(const o of root.children){assert.equal(o.material.transparent,false,o.name);
  assert.doesNotMatch(compiled(o.material).fragmentShader,/diffuseColor\.a=1\.-pow/,o.name)}
});
test('in the house every curtain is sheer, and rain on the pane stays behind it',t=>{textureCanvas(t);
 const house=createHouse(new T.Group()),week=createFirstWeek(house.root);handmade(house.root);let n=0,rain=0;
 house.root.traverse(o=>{if(o.name==='draped-curtain'){n++;assert.equal(o.material.transparent,true);assert.equal(o.castShadow,false);
   week.root.traverse(r=>{if(r.name==='rain-beads'){rain++;assert.ok(r.renderOrder<o.renderOrder,r.name)}})}});
 assert.equal(n,6);assert.equal(rain,6);
});
test('the shade in a room’s corners lies over the shutters a sheer curtain lets one see, not in their face',async t=>{textureCanvas(t);
 const {createCraftDetails}=await import('../src/render/ornaments.js'),house=createHouse(new T.Group());createCraftDetails(house.root);
 const face=-1.53+.04;let found=0; // a shutter: a board .08 thick, its middle at -1.53 (house.js)
 house.root.updateWorldMatrix(true,true);house.root.traverse(o=>{if(!o.isMesh||o.geometry.parameters?.width!==4.68)return;found++;
  const z=o.getWorldPosition(new T.Vector3()).z;assert.ok(z>face+.003&&z<-1.48,'at '+z);
  house.root.traverse(c=>{if(c.name==='draped-curtain')assert.ok(o.renderOrder<c.renderOrder,'under the cloth, however the house is turned')})});
 assert.ok(found>=1);
});
test('the film, which draws no pleats, gives its curtains the average of them',t=>{textureCanvas(t);
 const a=solidity(compiled(curtain().material).fragmentShader);let sum=0,n=0;
 for(let u=.005;u<1;u+=.01)for(let v=.005;v<1;v+=.01){sum+=a(u,v);n++}
 assert.ok(Math.abs(sum/n-lit.PLEATED)<.015,'average '+sum/n);
 const scene=new T.Scene();cloths.drapedCurtain(scene,0,0,0,1);cloths.valance(scene,0,0,0);studioMaterials(scene);
 const [cloth,over]=scene.children.map(o=>o.material);assert.equal(cloth.opacity,lit.PLEATED);
 assert.equal(cloth.transparent,true);assert.equal(cloth.depthWrite,false);assert.equal(over.opacity,1);
});
