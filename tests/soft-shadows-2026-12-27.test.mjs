// Soft directional shadows (owner, 2026-12-27: "Lets apply soft directional shadows"). The key light casts them on every
// screen, phones too; an edge is crisp where a thing touches the floor and softens with the distance it falls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import {detail} from '../src/render/visual-policy.js';
const plain=T.ShaderChunk.shadowmap_pars_fragment;
const {softShadows,SUN,WIDEST}=await import('../src/render/soft-shadow.js');
const {createTeaTable}=await import('../src/render/tea-table.js'),{createSewingPlay}=await import('../src/render/sewing-play.js');
const read=f=>fs.readFileSync(new URL('../src/render/'+f,import.meta.url),'utf8');

test('phones draw the real shadows; only a player who chose Low goes without',()=>{
 for(const [w,h] of [[390,844],[844,390],[1024,1366],[1440,1000]])for(const q of ['auto','high'])
  assert.equal(detail(w,h,q,3).shadows,true,`${w}x${h} ${q}`);
 assert.equal(detail(390,844,'low',3).shadows,false);assert.equal(detail(1440,1000,'low',2).shadows,false);
 assert.equal(detail(390,844,'auto',3).level,'low','the rest of the phone budget stays');
});
test('the soft filter takes the place of the fixed one, which moves to the light look; the others are left alone',()=>{
 const key=new T.DirectionalLight();Object.assign(key.shadow.camera,{left:-9,right:9,top:12,bottom:-5,near:1,far:35});
 softShadows(key);const now=T.ShaderChunk.shadowmap_pars_fragment;assert.notEqual(now,plain);
 const at=[now,plain].map(s=>['float getShadow(','#if defined( SHADOWMAP_TYPE_PCF )','#elif defined( SHADOWMAP_TYPE_VSM )'].map(k=>s.indexOf(k)));
 assert.ok(at.flat().every(i=>i>0));assert.ok(now.slice(at[0][2])===plain.slice(at[1][2]),'after it, nothing differs');
 const added=/vec3 nzDx=dFdx\(shadowCoord\.xyz\),nzDy=dFdy\(shadowCoord\.xyz\);/;assert.match(now,added,'the slope is read outside every choice');
 assert.ok(now.slice(at[0][0],at[0][1]).replace(added,'')===plain.slice(at[1][0],at[1][1]),'nor before it, in the same function');
 softShadows(key);assert.ok(T.ShaderChunk.shadowmap_pars_fragment===now,'a second world does not patch it twice');
 // what falls d units leaves an edge d*SUN wide each way, the same across and down whatever box the light looks through
 const [,x,y]=now.match(/nzWide=vec2\(([\d.]+),([\d.]+)\)/).map(Number);
 assert.ok(Math.abs(x*18-34*SUN)<1e-3&&Math.abs(y*17-34*SUN)<1e-3,`${x} ${y}`);
 assert.ok(SUN>=.03&&SUN<=.2,'a small sun');assert.ok(WIDEST>=.15&&WIDEST<=.6,'house units');
});
test('nothing catches a shadow in the open air behind the house',()=>{
 assert.doesNotMatch(read('world-scene.js'),/ShadowMaterial/);
});
test('the map is drawn again every other frame, and at once when the shadows come on',()=>{
 const code=read('world-frame.js');
 assert.match(read('world-scene.js'),/shadowMap\.autoUpdate=false/);
 assert.match(code,/st\.shadeTurn=!st\.shadeTurn/);assert.match(code,/shadowMap\.needsUpdate=/);
});
test('a cloth that faces inwards does not shade itself, and a shadow is never black',()=>{
 // the apron's cloth is drawn from both sides and faces the skirt: moved along its face, it stood in the skirt's shade
 assert.match(read('world-scene.js'),/key\.shadow\.normalBias=0;key\.shadow\.bias=-\.0003;key\.shadow\.intensity=\.78;/,
  'deeper since the 45 degree studio lamp (owner, 2026-12-27)');
});
test('choosing Low, or leaving it, takes hold at once on every surface',async()=>{
 const {setShadows}=await import('../src/render/soft-shadow.js');
 const scene=new T.Scene(),one=new T.MeshStandardMaterial(),two=new T.MeshStandardMaterial();
 scene.add(new T.Mesh(new T.BoxGeometry(),one),new T.Mesh(new T.BoxGeometry(),[one,two]));
 const map={enabled:true,type:T.PCFSoftShadowMap,needsUpdate:false},was=one.version;
 setShadows(map,scene,true);assert.equal(one.version,was,'nothing to do, nothing rebuilt');
 setShadows(map,scene,false);assert.equal(map.enabled,false);assert.ok(one.version>was&&two.version>0,'drawn without them');
 const low=one.version;setShadows(map,scene,true);assert.equal(map.enabled,true);assert.ok(one.version>low);assert.ok(map.needsUpdate);
 assert.match(read('world-frame.js'),/\n setShadows\(renderer\.shadowMap,scene,budget\.shadows,/,'asked every frame, not only when the size changes');
});
test('neighbours sharing an answer never leave the range from shade to light',()=>{
 assert.match(T.ShaderChunk.shadowmap_pars_fragment,/dFdy\(shadow\)\*nzOdd\.y;\s*shadow=clamp\(shadow,0\.,1\.\);/);
});
test('the things of the tea and the sewing cast their shadow; tea, glow and painted shade do not',t=>{textureCanvas(t);
 for(const make of [createTeaTable,createSewingPlay]){
  let solid=0;make(new T.Group()).root.traverse(o=>{if(!o.isMesh)return;const m=o.material,clear=m.transparent||m.isMeshBasicMaterial;
   if(clear)assert.equal(o.castShadow,false,o.name);else if(o.castShadow)solid++});
  assert.ok(solid>=4,make.name+' casts '+solid)}
});
test('the settings line says what Low really does, in both languages',()=>{
 const text=fs.readFileSync(new URL('../src/locale-house.js',import.meta.url),'utf8').match(/"qualityHelp":"[^"]+"/g);
 assert.equal(text.length,2);assert.doesNotMatch(text[0],/Automatic reduces/);assert.doesNotMatch(text[1],/التلقائي يخفّف/);
 assert.match(text[0],/Gentle on battery/);assert.match(text[1],/أخفّ على البطارية/,'called by the name the player sees in the list');
});
test('the house itself is lit through the soft filter, before anything is drawn',()=>{
 assert.match(read('world-scene.js'),/key\.shadow\.intensity=\.78;\s+key\.shadow\.radius=12;key\.shadow\.focus=KEY_HOUSE;softShadows\(key\);scene\.add\(key\);/);
});
