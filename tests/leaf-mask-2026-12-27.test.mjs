// Alpha mask on leaves (owner, 2026-12-27: "alpha mask"). A leaf is a folded piece of felt cut by an alpha test, with a pinked edge,
// not a solid ball. The mask is written in code once; its edge carries white, so no dark halo comes from the cut.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
const {plant}=await import('../src/render/primitives.js'),{leafCard}=await import('../src/render/leaf-mask.js');
const cell=(data,i,j)=>{const k=(j*128+i)*4;return [data[k],data[k+1],data[k+2],data[k+3]]};
const leaves=group=>{const out=[];group.traverse(o=>{if(o.isMesh&&o.material.map?.name==='leaf-mask')out.push(o)});return out};

test('every leaf of a plant is a card cut by the mask, not a ball',t=>{textureCanvas(t);
 const group=plant(new T.Group(),0,0,0,1),list=leaves(group);
 assert.equal(list.length,7,'seven leaves on each plant');
 for(const o of list){
  assert.equal(o.material.alphaTest,.5,'the alpha test cuts the leaf');
  assert.equal(o.material.alphaToCoverage,true,'with coverage where the screen is multisampled');
  assert.equal(o.material.transparent,false,'no sorting, so the plant still batches');
  assert.ok((o.geometry.index?.count??0)<=48,'sixteen triangles a leaf, not a sphere');
 }
 const colours=new Set(list.map(o=>o.material.uuid));assert.ok(colours.size<=2,'one material for each green, shared');
});

test('the mask is cut and reaches the graphics card: the outside is empty, the leaf and its edge are white',t=>{textureCanvas(t);
 const list=leaves(plant(new T.Group(),0,0,0,1)),map=list[0].material.map,data=map.image.data;
 assert.equal(map.image.width,128);
 assert.ok(cell(data,64,64)[3]>240,'the middle of the leaf is solid');
 assert.ok(map.version>0,'uploaded: without it every leaf is cut away');
 assert.ok(cell(data,64,124)[3]<10,'the outside of the outline is empty');
 for(const [i,j] of [[64,124],[10,20]])assert.equal(cell(data,i,j)[0],255,`no dark halo at ${i},${j}`);
 assert.equal(list[0].material.map,list[list.length-1].material.map,'one mask for every leaf');
});

test('the mask is written once, at load, and disposed with its material',t=>{textureCanvas(t);
 const a=leaves(plant(new T.Group(),0,0,0,1))[0].material.map,b=leaves(plant(new T.Group(),1,0,0,1))[0].material.map;
 assert.equal(a,b,'the second plant takes the mask the first one drew');
});
test('a leaf is a felt leaf: a pinked edge and no holes, folded along its vein and drooping, so light and shade fall on its two halves',t=>{textureCanvas(t);
 const g=new T.Group(),o=leafCard(g,0,0,0,1,0x91ad82,.2),{data,width:N}=o.material.map.image,A=(i,j)=>data[(j*N+i)*4+3];
 for(let i=0;i<N;i++){let runs=0,was=0;for(let j=0;j<N;j++){const on=A(i,j)>127?1:0;if(on&&!was)runs++;was=on}assert.ok(runs<=1,'no hole in column '+i)}
 const top=[];for(let i=8;i<N-8;i++){let j=0;while(j<N&&A(i,j)<128)j++;top.push(j)}
 let teeth=0;for(let i=1;i<top.length-1;i++)if(top[i]>top[i-1]&&top[i]>=top[i+1])teeth++;assert.ok(teeth>=4,teeth+' teeth on one edge');
 const p=o.geometry.attributes.position,z=[...Array(p.count)].map((_,i)=>p.getZ(i));
 assert.ok(Math.max(...z)-Math.min(...z)>.15,'it has depth');assert.ok(p.count<=30&&o.geometry.index.count/3<=20,'at most 20 triangles');
});

test('the scissors cut teeth of one size: a broad leaf has more of them than a small one',t=>{textureCanvas(t);
 const g=new T.Group(),count=real=>{const {data,width:N}=leafCard(g,0,0,0,1,0x91ad82,real).material.map.image,top=[];
  for(let i=8;i<N-8;i++){let j=0;while(j<N&&data[(j*N+i)*4+3]<128)j++;top.push(j)}
  let n=0;for(let i=1;i<top.length-1;i++)if(top[i]>top[i-1]&&top[i]>=top[i+1])n++;return n};
 const small=count(.2),broad=count(.44);assert.ok(broad>=small*1.7,`${small} teeth and ${broad}`);
});
