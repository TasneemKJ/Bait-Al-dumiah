// Fresnel rim light (owner, 2026-12-27): where a doll's surface turns away from the eye it catches the cool light at the
// back of the house. No new light, no outline: one light gives it, on the side towards that light, and no other.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import './helpers/dolls.mjs';
const rim=await import('../src/render/rim-light.js').catch(()=>({}));
const {dollStuff}=await import('../src/render/doll-materials.js');
const {KEY_FROM,KEY_AT,BACK_FROM}=await import('../src/render/world-scene.js');
const {applyLighting}=await import('../src/render/world-lighting.js'),{createState}=await import('../src/simulation.js');
const {createRoomEffects}=await import('../src/render/room-effects.js');
const {createPortraitScene}=await import('../src/render/doll-portraits.js'),{createDolls}=await import('../src/render/dolls.js');
const compiled=m=>{const s={uniforms:{},vertexShader:T.ShaderLib.physical.vertexShader,fragmentShader:T.ShaderLib.physical.fragmentShader};
 m.onBeforeCompile(s);return s};
const V=(x,y,z)=>new T.Vector3(x,y,z).normalize(),EYE=V(0,0,1);
// The very line the graphics card runs, worked out here for one place on a surface.
function edgeOf(m){
 const line=compiled(m).fragmentShader.match(/float nzRim=([^;]+);/)?.[1];assert.ok(line,'no rim in '+m.name);
 const run=new Function('nzRimNow','dot','pow','abs','max','smoothstep','light','turned','geometryViewDir','return '+line.replace(/(\d)\.(?!\d)/g,'$1.0'));
 const step=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 return (normal,light,eye=EYE)=>run(1,(a,b)=>a.dot(b),Math.pow,Math.abs,Math.max,step,light,normal,eye);
}
const HAVE=['bisque','face','ear','linen','wool','crown','leather','lace'],NONE=['strand','thread','EyeL','EyeR','brass','shade','down','halo','flyaway'];
test('skin, hair and clothes have the edge; eyes, brass, paint and loose hairs do not',t=>{textureCanvas(t);
 for(const s of HAVE)assert.match(compiled(dollStuff(s,'lina')).fragmentShader,/float nzRim=/,s);
 for(const s of NONE)assert.doesNotMatch(compiled(dollStuff(s,'lina')).fragmentShader,/nzRim/,s);
});
test('a lamp in front gives no edge at all, a light behind gives it on its own side alone',t=>{textureCanvas(t);
 for(const s of HAVE){const e=edgeOf(dollStuff(s,'lina')),right=V(1,.05,.06),left=V(-1,.05,.06),behind=V(.7,.4,-.6);
  assert.equal(e(right,V(1,1,1)),0);assert.equal(e(left,V(-1,Math.SQRT2,1)),0,'the studio lamp');
  assert.ok(e(right,behind)>.1,s+' '+e(right,behind));assert.ok(e(left,behind)<1e-6,'the far side stays dark');
  assert.equal(e(V(0,0,1),behind),0,'nothing in the middle of a cheek')}
});
test('it is a thin edge: on a ball its half strength lies in the outer tenth',t=>{textureCanvas(t);
 for(const s of ['face','wool','linen','crown']){const e=edgeOf(dollStuff(s,'lina')),L=V(1,0,-.8),at=r=>e(new T.Vector3(r,0,Math.sqrt(1-r*r)),L);
  const top=at(1);assert.ok(at(.90)<top*.5,s+' too wide '+at(.9)/top);assert.ok(at(.97)>top*(s==='crown'?.3:.35),s+' too thin '+at(.97)/top);
  let last=0;for(let r=0;r<=1;r+=.02){assert.ok(at(r)>=last-1e-9);last=at(r)}assert.ok(at(.7)<top*.08,'and gone well inside')}
});
test('the edge never goes out all at once as the house is turned, though it fades where the light is no longer behind; the lamp gives none',t=>{textureCanvas(t);
 const back=BACK_FROM.clone().normalize(),key=KEY_FROM.clone().sub(KEY_AT).normalize(),e=edgeOf(dollStuff('face','lina'));
 for(const az of [-.48,-.2,0,.2,.48])for(const polar of [1.1,1.33,1.5]){
  const eye=new T.Vector3().setFromSphericalCoords(1,polar,az),side=back.clone().addScaledVector(eye,-back.dot(eye)).normalize();
  assert.ok(e(side,back,eye)>.02,`az ${az} polar ${polar}: ${e(side,back,eye)}`);
  const lampSide=key.clone().addScaledVector(eye,-key.dot(eye)).normalize();assert.equal(e(lampSide,key,eye),0)}
});
test('one light alone makes the edge: no lamp of a room, and none through a wall, so a doll is never lit all round',t=>{textureCanvas(t);
 for(const s of HAVE){const f=compiled(dollStuff(s,'lina')).fragmentShader;
  assert.match(f,/vec3 light=directionalLights\[0\]\.direction;/);assert.equal(f.match(/float nzRim=/g).length,1);
  assert.ok(f.indexOf('float nzRim=')>f.indexOf('#include <lights_fragment_begin>'),'after the lamps, outside their loops');
  assert.doesNotMatch(f,/RE_Direct nzRim/)}
 const scene=readFileSync(new URL('../src/render/world-scene.js',import.meta.url),'utf8');
 assert.equal(scene.match(/new T\.DirectionalLight\(/g).length,1);assert.match(scene,/fill\.position\.copy\(BACK_FROM\);scene\.add\(fill\)/);
 // three.js lists the lights as the scene holds them, those with a shadow first: the back light is the first there.
 assert.ok(scene.indexOf('scene.add(fill)')<scene.indexOf('createHouse(scene)'));
 const effects=new T.Group();createRoomEffects(effects);effects.traverse(o=>{if(o.isDirectionalLight)assert.equal(o.castShadow,false,o.name)});
});
test('light still goes into the skin, and a rimmed stuff shares no program with a plain one',t=>{textureCanvas(t);
 assert.match(compiled(dollStuff('face','lina')).fragmentShader,/#define RE_Direct nzDirect/);
 assert.equal(new Set(['bisque','face','ear'].map(s=>dollStuff(s,'lina').customProgramCacheKey())).size,3,'three ways light goes in');
 assert.match(compiled(dollStuff('linen','lina')).fragmentShader,/#ifdef DOUBLE_SIDED\s+if\(!gl_FrontFacing\)turned=-turned;/,'the inside of a sleeve');
 const keys=['linen','halo','face','wool','crown','strand'].map(s=>dollStuff(s,'lina').customProgramCacheKey());
 assert.equal(new Set(keys.filter((k,i)=>![1,5].includes(i))).size,4);for(const i of [1,5])assert.doesNotMatch(keys[i],/rim-/);
});
test('the small portraits stay as they are: both their lamps stand in front',t=>{textureCanvas(t);
 const dolls=createDolls(new T.Group()).dolls,{scene}=createPortraitScene(dolls[0]),e=edgeOf(dollStuff('face','lina'));let n=0;
 scene.traverse(o=>{if(!o.isDirectionalLight)return;n++;const l=o.position.clone().normalize();
  for(const side of [V(1,0,.01),V(-1,0,.01),V(0,1,.01)])assert.equal(e(side,l),0)});assert.equal(n,2);
});
test('the hairs on a head take the round of the head, so no hair glitters by itself',t=>{textureCanvas(t);
 for(const doll of createDolls(new T.Group()).dolls){let crown=0,own=0;doll.body.traverse(o=>{if(!o.isMesh||!o.name.endsWith(':strand'))return;
  if(o.name==='HairStrands:strand'){crown++;assert.equal(o.material,dollStuff('crown',doll.id));
   // Seen from in front, a hair at the middle of the head has no edge, though its own sides turn away.
   const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,e=edgeOf(o.material),L=V(.7,.4,-.6);let mid=0,wild=0;
   for(let i=0;i<p.count;i++){const at=new T.Vector3().fromBufferAttribute(p,i).normalize();if(at.z<.75)continue;mid++;
    assert.ok(e(at,L)<.03);if(e(new T.Vector3().fromBufferAttribute(n,i),L)>.1)wild++}
   assert.ok(mid>100&&wild>20,`${doll.id}: ${mid} hairs in front, ${wild} would have glittered`)}
  else{own++;assert.equal(o.material,dollStuff('strand',doll.id))}});assert.equal(crown,1);assert.ok(own>=1)}
 const s=compiled(dollStuff('crown','lina'));assert.match(s.vertexShader,/vCrown=normalMatrix\*position;/);
 for(const code of [s.vertexShader,s.fragmentShader])assert.equal(code.match(/varying vec3 vCrown;/g)?.length,1,'told to both halves');
 assert.match(s.fragmentShader,/vec3 turned=normalize\(vCrown\);/);
 assert.match(compiled(dollStuff('wool','lina')).fragmentShader,/vec3 turned=normalize\(vNormal\);/);
});
test('hair keeps its brown: little of its edge is pale, and its band is the thinnest',t=>{textureCanvas(t);
 const pale=s=>Number(compiled(dollStuff(s,'lina')).fragmentShader.match(/mix\(material\.diffuseColor,vec3\(1\.\),([\d.]+)\)/)[1]);
 assert.ok(pale('crown')<=.2&&pale('wool')<=.2&&pale('face')>pale('crown'));
 const at=s=>edgeOf(dollStuff(s,'lina'))(new T.Vector3(.9,0,Math.sqrt(1-.81)),V(1,0,-.8))/edgeOf(dollStuff(s,'lina'))(V(1,0,0),V(1,0,-.8));
 assert.ok(at('crown')<at('face')*.7);
});
test('a thing a pixel or two wide has no edge to show: a ringlet, a tuft, a doll seen from far away do not glitter',t=>{textureCanvas(t);
 for(const s of HAVE)assert.match(compiled(dollStuff(s,'lina')).fragmentShader,/nzRim\*=1\.-smoothstep\(\.3,\.9,length\(fwidth\(turned\)\)\);/,s);
});
test('in a sunny room the edge is faint; it comes up smoothly as the evening falls',t=>{textureCanvas(t);
 const rig=()=>({renderer:{},scene:{},depthFog:{color:new T.Color()},hemi:new T.HemisphereLight(),key:new T.SpotLight(),fill:new T.DirectionalLight(),
  house:{lights:[],windows:[]},courtyard:{update:()=>({lamp:1})}});
 const at=mix=>{applyLighting(rig(),{state:createState(),nightMix:mix,focusedRoom:null});return rim.RIM_NOW.value};
 assert.ok(at(0)<=.45&&at(0)>=.25,'by day '+at(0));assert.equal(at(1),1);let last=at(0);
 for(let m=.1;m<=1;m+=.1){const v=at(m);assert.ok(v>last&&v-last<.1);last=v}
 for(const s of HAVE)assert.equal(compiled(dollStuff(s,'lina')).uniforms.nzRimNow,rim.RIM_NOW,s);
});
