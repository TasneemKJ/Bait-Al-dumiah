// Ambient occlusion (owner, 2026-12-27: "Lets apply ambient occlusion"). Shade gathers where the house closes in: corners,
// under a table, behind a pier. It is worked out once from the fixed house; nothing that can be taken away casts it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import {distanceField,shadeFrom,SHADE,NEAR,DARK} from '../src/render/surface-shade.js';
import {handmade} from '../src/render/surface-noise.js';
import {createHouse} from '../src/render/house.js';
import {createLevantineSetting} from '../src/render/levantine-setting.js';

const stage=t=>{textureCanvas(t);const make=document.createElement;document.createElement=(...a)=>{
 const c=make(...a),x=c.getContext('2d');return {...c,getContext:()=>new Proxy(x,{get:(o,k)=>
  k==='getImageData'?(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):o[k]})}}};
// The distance stored for a place, read between the points of the grid as the graphics card reads it.
function away({data,size,low,step,reach},p){
 const g=p.map((v,i)=>Math.max(0,Math.min(size[i]-1.001,(v-low[i])/step-.5))),b=g.map(Math.floor),f=g.map((v,i)=>v-b[i]);
 let sum=0;for(let k=0;k<8;k++){const o=[k&1,k>>1&1,k>>2];
  const w=o.reduce((a,on,i)=>a*(on?f[i]:1-f[i]),1);
  sum+=w*data[(b[0]+o[0])+size[0]*((b[1]+o[1])+size[1]*(b[2]+o[2]))]}
 return sum/255*reach}
// How closed in a place is, 0 to 1: the same sum as in the shader.
const closed=(field,p,n)=>NEAR.reduce((sum,[r,w])=>sum+w*Math.max(0,1-away(field,p.map((v,i)=>v+n[i]*r))/r),0);
const UP=[0,1,0];

test('the field holds the true distance to a wall, a thin leg and a slope',()=>{
 const root=new T.Group(),slab=(x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial());
  m.position.set(x,y,z);root.add(m);return m};
 slab(0,-.05,0,4,.1,4);slab(1,.5,1,.05,1,.05);slab(-2.5,2,0,3,.1,3).rotation.z=.4;
 const f=distanceField([root],{low:[-2,-.5,-2],high:[2,2.5,2]});
 for(const [p,d] of [[[0,.3,0],.3],[[0,.15,-1],.15],[[1.2,.6,1],.175],[[1,.6,.8],.175]])
  assert.ok(Math.abs(away(f,p)-d)<.03,`${p}: ${away(f,p).toFixed(3)} for ${d}`);
 const n=[Math.sin(-.4)*-1,-Math.cos(.4),0],from=[-1.6,2+Math.tan(.4)*.9-.05/Math.cos(.4),0];
 assert.ok(Math.abs(away(f,from.map((v,i)=>v+n[i]*.3))-.3)<.04,'under a slope');
 assert.ok(away(f,[0,1.6,-1.5])>.68,'far from everything');
});
test('in the house: corners and the floor under things are shaded, an open floor and the open air are not',t=>{stage(t);
 const scene=new T.Scene(),house=createHouse(scene),yard=createLevantineSetting(house.root),began=performance.now();
 const f=shadeFrom(house,yard),took=performance.now()-began;
 const K=[-2.4,0,0],at=(x,y,z)=>[K[0]+x,y,z],floor=.101;
 const open=closed(f,at(.6,floor,1.0),UP),under=closed(f,at(-.53,floor,.1),UP),corner=closed(f,at(-2.2,floor,-.2),UP);
 assert.ok(open<.06,'an open floor stays clean: '+open);assert.ok(under>open+.15,'under the kitchen table: '+under);
 assert.ok(corner>open+.15,'where the side wall meets the floor: '+corner);
 const wall=closed(f,at(1.6,1.95,-1.665),[0,0,1]),shelf=closed(f,at(-.3,2.18,-1.60),[0,0,1]);
 assert.ok(wall<.12,'an open wall: '+wall);assert.ok(shelf>wall+.12,'under the shelf: '+shelf);
 const paving=closed(f,[1.5,-.147,3.0],UP), // on top of the stones, which stand .02 off their bed (displacement.js)
  basin=closed(f,[-2.62,-.167,2.92],UP);
 assert.ok(paving<.06&&basin>paving+.1,`beside the courtyard's basin: ${basin}, open paving: ${paving}`);
 assert.ok(SHADE.nzLow.value.distanceTo(new T.Vector3(...f.low).add(house.root.position))<1e-6,'laid where the house stands');
 // the roof and whatever stands outside the measured block: the ridge was once dark, read from the block's last cell
 const slope=[Math.sin(.355),Math.cos(.355),0],roof=closed(f,[1.2,8.49-1.2*.3707,.2],slope);
 assert.ok(roof<.12,'the roof near its ridge: '+roof);
 for(const p of [[0,9.6,0],[7,1,0],[0,1,6]])assert.equal(closed(f,p,UP),0,'outside the block: '+p);
 assert.ok(took<3000,'worked out in '+took);t.diagnostic('took '+took.toFixed(0)+' ms, '+f.data.length+' cells');
 assert.ok(SHADE.nzAway.value.isData3DTexture&&SHADE.nzAway.value.image.data===f.data,'every surface is handed this one');
});
test('what can be taken away or hidden casts nothing',t=>{stage(t);
 const root=new T.Group(),jar=new T.Mesh(new T.BoxGeometry(.3,.3,.3),new T.MeshStandardMaterial());
 root.add(new T.Group().add(jar));const box={low:[-1,-1,-1],high:[1,1,1]},empty=f=>f.data.every(v=>v===255);
 assert.ok(!empty(distanceField([root],box)));jar.parent.userData.noBatch=true;assert.ok(empty(distanceField([root],box)));
 jar.parent.userData.noBatch=false;jar.material=new T.MeshStandardMaterial({transparent:true});
 assert.ok(empty(distanceField([root],box)),'glass and glows cast nothing');
});
test('what the game hides while sewing leaves no shade behind',t=>{stage(t);
 const scene=new T.Scene(),house=createHouse(scene),yard=createLevantineSetting(house.root),f=shadeFrom(house,yard);
 assert.ok(house.studioChair&&house.workCeiling&&yard.studioArch,'the three the game hides while sewing');
 const parts=[house.studioChair,house.workCeiling];
 assert.ok(parts.every(o=>o.children.length),'each holds its pieces, so emptying it takes them out of the measure');
 assert.equal(yard.studioArch.userData.noBatch,true,'the arch, the third one hidden, is passed over by that mark');
 for(const o of parts)o.clear();
 const gone=shadeFrom(house,yard);
 assert.ok(Buffer.from(gone.data).equals(Buffer.from(f.data)),'the same shade with them and without them');
});
test('a face seen from inside looks out on the side it is seen from',t=>{stage(t);
 const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());handmade(new T.Group().add(m));
 const s={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
 m.material.onBeforeCompile(s);
 assert.match(s.vertexShader,/#ifdef FLIP_SIDED\s+vOut=-vOut;\s+#endif/,'drawn from the back only');
 assert.match(s.fragmentShader,/#ifdef DOUBLE_SIDED\s+if\(!gl_FrontFacing\)n=-n;\s+#endif/,'drawn from both sides');
});
test('every dressed surface reads it, on the ambient light in full and on direct light in part, tinted plum',t=>{stage(t);
 const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());handmade(new T.Group().add(m));
 const s={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
 m.material.onBeforeCompile(s);for(const k of Object.keys(SHADE))assert.ok(s.uniforms[k]===SHADE[k],k); // never assert.equal: it prints the whole map
 const code=s.fragmentShader,lights=code.indexOf('#include <lights_fragment_end>'),shade=code.indexOf('nzClosed(');
 assert.ok(code.includes('reflectedLight.indirectDiffuse*=nzShade;'));
 assert.ok(code.indexOf('reflectedLight.indirectDiffuse*=')>lights&&shade>0,'after the light is known');
 assert.match(code,/vec3 nzSun=mix\(vec3\(1\.\),nzShade,\.\d+\);/);
 assert.match(code,/reflectedLight\.directDiffuse\*=nzSun;\s*reflectedLight\.directSpecular\*=nzSun;/,'highlights in part too');
 assert.doesNotMatch(code,/totalEmissiveRadiance\*=/);
 for(const [r,w] of NEAR)assert.ok(code.includes(`(p+n*${r.toFixed(3)})*nzSpan`)&&code.includes(`c+=${w.toFixed(3)}*`),'looks outwards');
 assert.ok(DARK.every(v=>v>.2&&v<.7)&&DARK[1]<DARK[0]&&DARK[1]<DARK[2],'plum, never black');
 assert.ok(NEAR.reduce((a,[,w])=>a+w,0)<=1.2);
});
test('the scene works it out once, before the house is dressed',()=>{
 const code=fs.readFileSync(new URL('../src/render/world-scene.js',import.meta.url),'utf8');
 assert.equal(code.match(/shadeFrom\(/g)?.length,1);assert.ok(code.indexOf('shadeFrom(')<code.lastIndexOf('handmade('));
});
