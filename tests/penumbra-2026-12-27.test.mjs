// Penumbra (owner, 2026-12-27: "penumbra"): a doll before a lamp or a window throws a shadow with a core and a soft border.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
const P=await import('../src/render/penumbra.js');
const LAMP=[0,2.4,-.3],doll=[[0,.8,.5,.2]];
// how wide the half-lit border is, straight behind the ball, on a plane at this depth
const border=(z,size)=>{const y=2.4-(1.6/.8)*(z+.3);let n=0;for(let x=0;x<1.5;x+=.002){const v=P.litBy(doll,[x,y,z],LAMP,size);if(v>.1&&v<.9)n++}return n*.002};
test('the border widens as the shadow falls, and a window is softer than a lamp',()=>{
 assert.ok(border(1.2,P.LAMP_SIZE)>1.5*border(.75,P.LAMP_SIZE),`${border(1.2,P.LAMP_SIZE)} after ${border(.75,P.LAMP_SIZE)}`);
 assert.ok(border(.75,P.WINDOW_SIZE)>1.5*border(.75,P.LAMP_SIZE));assert.ok(P.litBy(doll,[0,.3,.75],LAMP,P.LAMP_SIZE)<.1,'a dark core');
});
test('a light wider than the thing before it is never put out by it',()=>{
 const far=[0,-6.8,4.3];assert.ok(P.litBy(doll,far,LAMP,1.2)>.3);
});
test('only what lies between: not the light side, not behind the light, not a doll out of sight',()=>{
 assert.equal(P.litBy(doll,[0,.95,.2],LAMP,.16),1);assert.equal(P.litBy(doll,[0,3,-.6],LAMP,.16),1);
 assert.equal(P.litBy([[0,.8,.5,0]],[0,.3,.75],LAMP,.16),1);
});
test('no jump as she walks',()=>{let was=null;for(let x=-1;x<=1;x+=.0005){const v=P.litBy([[x,.8,.5,.2]],[0,.3,.75],LAMP,P.LAMP_SIZE);
 if(was!==null)assert.ok(Math.abs(v-was)<.01,`${x}: ${was} to ${v}`);was=v}});
test('the core is plum and never black, the border warm',()=>{
 for(const c of [P.CORE,P.SOFT])assert.ok(c[0]>c[1]&&c[2]>c[1]&&Math.min(...c)>=.14);assert.ok(P.WARM[0]>P.WARM[2]);
});
test('the balls follow the dolls in the house, hidden ones throw nothing, and Low has none',()=>{
 const roots=[0,1,2].map(i=>{const r=new T.Group();r.position.set(i*2,1,.88);r.add(new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()));return r});
 const lamps=P.lampShadows(roots),b=P.packedBalls(),n=P.BALLS.length;roots[1].visible=false;lamps.update(true);
 assert.ok(Math.abs(b[n*2*4]-4)<1e-6&&b[1]>1.5&&b[3]>.1,'the third doll stands at 4, a head above the floor');
 for(let k=n;k<2*n;k++)assert.equal(b[k*4+3],0,'out of sight');assert.equal(b.at(-4),1);lamps.update(false);assert.equal(b.at(-4),0);
 const sh={fragmentShader:'x',uniforms:{}};roots[0].children[0].material.onBeforeCompile(sh);assert.match(sh.fragmentShader,/^#define NZ_DOLL/);
});
test('every lit surface asks it of every lamp that reaches it and of the windows',()=>{const C=T.ShaderChunk;P.penumbraChunks();
 assert.match(C.lights_fragment_begin,/if\(directLight\.visible\)directLight\.color\*=nzShade/);assert.match(C.lights_fragment_end,/wlSky\*nzShade/);
 assert.equal(C.lights_pars_begin.split('float nzHeld').length,2,'written once');
 for(const m of ['standard','physical'])assert.equal(T.ShaderLib[m].uniforms.nzBall.value,P.packedBalls());
});
