// Subsurface scattering (owner, 2026-12-27): light goes a little way into skin, leaves and petals, and through the
// cloth of lampshades and curtains. Nothing else changes.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
const lit=await import('../src/render/translucent.js').catch(()=>({}));
import './helpers/dolls.mjs';
const {dollStuff}=await import('../src/render/doll-materials.js'),cloths=await import('../src/render/fabric-shapes.js');
const {plant,cup,box}=await import('../src/render/primitives.js'),{handmade}=await import('../src/render/surface-noise.js');
const {createHouse,makeFurniture}=await import('../src/render/house.js'),{createRestoration}=await import('../src/render/restoration.js');
const {createCraftDetails,createGarden}=await import('../src/render/ornaments.js');
const {applyLighting}=await import('../src/render/world-lighting.js'),{createDecorSync}=await import('../src/render/decor-sync.js');
const compiled=m=>{const s={uniforms:{},vertexShader:T.ShaderLib.physical.vertexShader,fragmentShader:T.ShaderLib.physical.fragmentShader};
 m.onBeforeCompile(s);return s};
const enters=m=>compiled(m).fragmentShader.includes('#define RE_Direct nzDirect');
const passes=m=>compiled(m).fragmentShader.includes('uniform vec3 nzBehind');
const find=(root,name)=>{let f;root.traverse(o=>{if(o.name===name)f??=o});return f};

// Light wandering at random inside a solid ball, by angle from the light. It knows nothing of the game's formula.
function wander(m,rays=30000,bins=9){
 let seed=7;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296,out=new Float64Array(bins);
 const any=()=>{const u=rnd()*2-1,p=rnd()*2*Math.PI,s=Math.sqrt(1-u*u);return [s*Math.cos(p),s*Math.sin(p),u]};
 for(let i=0;i<rays;i++){const r=Math.sqrt(rnd()),f=rnd()*2*Math.PI;let p=[r*Math.cos(f),r*Math.sin(f),Math.sqrt(1-r*r)],d=any();
  if(d[0]*p[0]+d[1]*p[1]+d[2]*p[2]>0)d=d.map(v=>-v);
  for(;;){const t=-Math.log(1-rnd())*m,n=p.map((v,k)=>v+d[k]*t);
   if(n[0]**2+n[1]**2+n[2]**2>=1){const b=p[0]*d[0]+p[1]*d[1]+p[2]*d[2],c=p[0]**2+p[1]**2+p[2]**2-1;
    const z=p[2]+d[2]*(-b+Math.sqrt(Math.max(0,b*b-c)));out[Math.min(bins-1,Math.floor(Math.acos(Math.max(-1,Math.min(1,z)))/Math.PI*bins))]++;break}
   p=n;d=any()}}
 return [...out].map((v,b)=>v/rays/(2*(Math.cos(Math.PI*b/bins)-Math.cos(Math.PI*(b+1)/bins))));
}
test('light spreads round a ball as it does when it wanders inside one, and none is made or lost',()=>{
 for(const m of [.1,.6,1.2,3.3]){
  const truth=wander(m),mean=f=>truth.map((_,b)=>{let s=0,w=0;for(let k=0;k<40;k++){const a=Math.PI*(b+(k+.5)/40)/truth.length;s+=f(Math.cos(a))*Math.sin(a);w+=Math.sin(a)}return s/w});
  const off=f=>Math.sqrt(mean(f).reduce((s,v,b)=>s+(v-truth[b])**2,0)/truth.length);
  assert.ok(off(x=>lit.spread(x,m))<.03,`reach ${m}: off by ${off(x=>lit.spread(x,m))}`);
  assert.ok(off(x=>lit.spread(x,m))<off(x=>Math.max(0,x))*.45,'much nearer than a surface that lets nothing in');
  let sum=0;for(let k=0;k<2000;k++)sum+=lit.spread(-1+(k+.5)/1000,m)/1000;assert.ok(Math.abs(sum-.5)<.005,'as much light as before: '+sum);
 }
});
test('skin lets light in, red furthest, and a finger more than a face',t=>{textureCanvas(t);
 const skin=dollStuff('bisque','lina'),head=dollStuff('face','lina');
 assert.ok(enters(skin)&&enters(head));
 for(const m of [skin,head]){const d=compiled(m).uniforms.nzDeep.value;assert.ok(d.x>d.y&&d.y>d.z&&d.z>0)}
 assert.ok(compiled(skin).uniforms.nzDeep.value.x>compiled(head).uniforms.nzDeep.value.x*1.5);
 assert.notEqual(skin.customProgramCacheKey(),new T.MeshPhysicalMaterial().customProgramCacheKey());
});
test('a leaf keeps its sunny side as it was and shows the light on its far side, yellow-green',t=>{textureCanvas(t);
 const root=new T.Group();plant(root,0,0,0);handmade(root);let leaf;
 root.traverse(o=>{if(o.material?.userData.through==='leaf')leaf=o.material});const s=compiled(leaf),thin=s.uniforms.nzThin.value;
 assert.match(s.fragmentShader,/vec3\(saturate\(x\)\)\+nzThin\*saturate\(-x\)/);
 assert.ok(thin.y>thin.x&&thin.x>thin.z&&thin.y<.6);
});
test('leaves let light in; the pot, a cup, a plank and a carved eave do not',t=>{textureCanvas(t);
 const root=new T.Group();plant(root,0,0,0);cup(root,0,0,0);box(root,0,0,0,1,1,1,0x8f6c58);
 cloths.eaveScallop(root,0,0,0,0);handmade(root);
 let leaves=0;root.traverse(o=>{if(!o.isMesh)return;const leaf=[0x91ad82,0x698b72].includes(o.material.color.getHex());
  assert.equal(enters(o.material),leaf,o.name+' '+o.material.color.getHexString());leaves+=leaf;assert.equal(passes(o.material),false)});
 assert.equal(leaves,7);
});
test('a lampshade and a curtain are lit from behind, and still have their weave and their shade',t=>{textureCanvas(t);
 const root=new T.Group(),shade=cloths.pleatedShade(root,0,0,0),curtain=cloths.drapedCurtain(root,1,0,0,1),over=cloths.valance(root,2,0,0);
 handmade(root);assert.ok(passes(shade.material)&&passes(curtain.material));assert.equal(passes(over.material),false);
 assert.equal(compiled(shade.material).uniforms.nzBehind,lit.BEHIND.lamp,'a shade is lit by the lamps');
 assert.equal(compiled(curtain.material).uniforms.nzBehind,lit.BEHIND.sky,'a curtain by the sky');
 const s=compiled(shade.material).fragmentShader;assert.match(s,/nzClosed/);assert.match(s,/nzSlope/);
 assert.notEqual(shade.material.customProgramCacheKey(),over.material.customProgramCacheKey());
 assert.notEqual(shade.material.customProgramCacheKey(),curtain.material.customProgramCacheKey());
});
test('a curtain is brightest at the edge that hangs before the glass, on either side',t=>{textureCanvas(t);
 for(const side of [-1,1]){const g=cloths.drapedCurtain(new T.Group(),0,0,0,side).geometry,p=g.attributes.position,a=g.attributes.aGlass;
  let near=[9,0],far=[-9,0];for(let i=0;i<p.count;i++){if(Math.abs(p.getY(i))>.3)continue;const x=p.getX(i)*side;
   if(x<near[0])near=[x,a.getX(i)];if(x>far[0])far=[x,a.getX(i)]}
  assert.ok(near[1]>.35&&near[1]<=1,'near '+near);assert.ok(far[1]<near[1]*.4,'far '+far)}
});
test('the shades follow the lamps: up at night, down when the lamps dip; the curtains follow the sky',()=>{
 const light=new T.PointLight(),glass=new T.MeshStandardMaterial();light.userData.room='kitchen';
 const rig={renderer:{},depthFog:new T.FogExp2(0),hemi:new T.HemisphereLight(),key:new T.DirectionalLight(),fill:new T.DirectionalLight(),
  house:{lights:[light],windows:new Set([glass])},courtyard:{update:()=>({lamp:1})}};
 const at=(nightMix,lampDip=0,rainMix=0)=>{applyLighting(rig,{state:{clock:10,journal:[]},nightMix,lampDip,rainMix});
  return {lamp:lit.BEHIND.lamp.value.x,sky:lit.BEHIND.sky.value.x}};
 const day=at(0),night=at(1),dip=at(1,.22);
 assert.ok(night.lamp>day.lamp*4);assert.ok(Math.abs(dip.lamp/night.lamp-.78)<.01);assert.ok(day.sky>night.sky*1.5);
 assert.ok(at(0,0,1).sky<day.sky*.8,'a rainy sky gives less');
 at(1);const lit1=lit.BEHIND.sky.value.z;glass.emissive.set(0);lit.lightBehind(rig.house,rig.key);
 assert.ok(lit.BEHIND.sky.value.z<lit1*.8,'the glow of the glass itself comes through too');
});
test('a lamp the player has put out has a dark shade, while the others stay lit',t=>{textureCanvas(t);
 const sync=createDecorSync(new T.Group()),state={elapsed:1,day:1,settings:{},decor:[
  {id:'a',item:'lamp',room:'parlor',slot:0,active:true},{id:'b',item:'lamp',room:'parlor',slot:1,active:false}]};
 sync.add(state);sync.place(state,{nightMix:1});
 const lamp=id=>compiled(find(sync.items.get(id),'pleated-lampshade').material).uniforms.nzBehind.value;
 assert.ok(lamp('a').x>0);assert.equal(lamp('b').x,0);
});
test('in the house itself: every plant, shade and curtain lets light in, and a restored lamp is lit',t=>{textureCanvas(t);
 const scene=new T.Group(),house=createHouse(scene),earned=createRestoration(house.root);
 createCraftDetails(house.root);createGarden(house.root);handmade(house.root);
 lit.BEHIND.lamp.value.set(1,1,1);const seen={leaf:0,petal:0,shade:0,curtain:0};
 scene.traverse(o=>{const m=o.material,kind=m?.userData?.through;if(!kind)return;seen[kind]++;
  assert.ok(kind==='shade'||kind==='curtain'?passes(m):enters(m),o.name+' '+kind);
  if(kind==='shade')assert.ok(compiled(m).uniforms.nzBehind.value.x>0,'a dark shade: '+o.parent?.name)});
 for(const kind in seen)assert.ok(seen[kind]>0,'none found: '+kind);
 let lamps=0;earned.root.traverse(o=>{lamps+=o.material?.userData?.through==='shade'});assert.ok(lamps>=1);
 let painted=0;house.staticRoot.traverse(o=>{if(o.material?.userData?.through==='leaf')painted++});
 assert.ok(painted>0,'the big plants keep their leaves');
});
test('a lamp shown before it is placed copies nothing heavy',t=>{textureCanvas(t);
 assert.ok(JSON.stringify(makeFurniture('lamp').userData).length<20000);
});
