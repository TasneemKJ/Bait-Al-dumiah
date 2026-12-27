// Light that bounces (owner, 2026-12-27: "global illumination"). The pink sofa and rug throw pink on the wall and floor
// beside them, the green cupboard throws green, and none of it crosses a wall. Measured on a small house, in node,
// as the difference from the same house without the furniture (the warm key lights everything alike).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
const {bakeBounce,BOUNCED,bounceNow,sampleBounce}=await import('../src/render/bounce-light.js');

const box=(scene,size,at,colour)=>{const m=new T.Mesh(new T.BoxGeometry(...size),new T.MeshStandardMaterial({color:colour}));
 m.position.set(...at);scene.add(m);return m};
// a floor and a ceiling, a back wall, a partition between two rooms, and optionally a pink sofa and a green cupboard
function little({furniture=true}={}){
 const scene=new T.Scene();
 box(scene,[4,.1,2.5],[0,-.05,0],0xf2ece4);box(scene,[4,.1,2.5],[0,2.05,0],0xf2ece4);
 box(scene,[4,2.2,.1],[0,1,-1.05],0xf2ece4);box(scene,[.1,2.9,2.5],[.6,1,0],0xf2ece4);
 if(furniture)box(scene,[.6,.4,.5],[-.7,.2,-.65],0xe07a9a);
 if(furniture===true)box(scene,[.5,1,.3],[1.25,.5,-.75],0x6fae8a);
 scene.updateMatrixWorld(true);return scene;
}
// the studio lamp comes in from the open front, as in the game
const KEY={from:new T.Vector3(.6,1.7,4),at:new T.Vector3(0,0,0),cone:1.2,intensity:3.5,colour:0xffe2bd};
const TWO=[{x:-.7,y:0,inside:{half:1.2,high:2,z0:-1,z1:1.2}},{x:1.35,y:0,inside:{half:.65,high:2,z0:-1,z1:1.2}}];
const LOW=[-2.25,-.45,-1.25],HIGH=[2.25,2.25,1.25];
const bake=(opts={},extra={})=>bakeBounce({roots:[little(opts)],frame:null,low:LOW,high:HIGH,key:KEY,rooms:TWO,...extra});
// what the furniture adds at a point: the house with it, minus the same house without it
const added=(a,b,p,set='day')=>{const x=sampleBounce(a,p,set),y=sampleBounce(b,p,set);
 return {r:x.r-y.r,g:x.g-y.g,b:x.b-y.b}};

test('the bake is worked out once, and holds a day and a night set in one texture',()=>{
 const f=bake();const [nx,ny,nz]=f.size;
 assert.equal(f.data.length,nx*ny*nz*2*4,'day and night, four channels each');
 assert.equal(f.dims[2],nz*2);assert.ok(f.data instanceof Uint16Array,'half floats, filterable in WebGL2');
});
test('beside the pink sofa the air takes a pink share, and beside the cupboard a green one',()=>{
 const all=bake(),none=bake({furniture:false}),pink=added(all,none,[-.7,.3,-.15]),green=added(all,none,[1.25,.5,-.35]);
 assert.ok(pink.r-pink.g>=.01,`pink ${pink.r.toFixed(4)} ${pink.g.toFixed(4)}`);
 assert.ok(green.g-green.r>=.01,`green ${green.r.toFixed(4)} ${green.g.toFixed(4)}`);
});
test('none of it crosses the partition wall: a sofa in one room changes nothing in the next',()=>{
 const all=bake({furniture:'sofa'}),none=bake({furniture:false});
 for(const p of [[.9,.2,.5],[1.0,.3,-.65],[1.8,1.5,0]]){const far=added(all,none,p);
  assert.ok(Math.abs(far.r)+Math.abs(far.g)+Math.abs(far.b)<1e-3,`${p}: ${far.r} ${far.g} ${far.b}`)}
});
test('the night set is lit by the room lamp, and the day set is not',()=>{
 const lamp={pos:new T.Vector3(-1.9,1.7,0),colour:0xffd4a0,intensity:2.7,distance:5};
 const f=bake({},{key:{...KEY,intensity:0},lamps:[lamp]});
 const night=sampleBounce(f,[-1.2,.3,0],'night'),day=sampleBounce(f,[-1.2,.3,0],'day');
 assert.ok(night.r+night.g+night.b>.01,'the lamp reaches the air');assert.ok(day.r+day.g+day.b<.002,'no lamp, no bounce');
});
test('a room keeps its brightness and its warmth: over its air the differences add up to nothing',()=>{
 const f=bake(),sum=[0,0,0];let n=0,most=0;
 for(let x=-1.85;x<.4;x+=.2)for(let y=.1;y<2;y+=.2)for(let z=-.95;z<1.1;z+=.2){const q=sampleBounce(f,[x,y,z]);n++;
  [q.r,q.g,q.b].forEach((v,k)=>{sum[k]+=v;most=Math.max(most,Math.abs(v))})}
 for(const s of sum)assert.ok(Math.abs(s/n)<most*.12,`mean ${s/n}, most ${most}`);
});
test('worked out once: nothing is read or made again while playing, and Low goes without',()=>{
 bounceNow(.25);assert.ok(BOUNCED.nbDay.value>BOUNCED.nbNight.value&&BOUNCED.nbNight.value>0);
 bounceNow(1);assert.equal(BOUNCED.nbDay.value,0);bounceNow(0,false);assert.equal(BOUNCED.nbDay.value+BOUNCED.nbNight.value,0);
});
