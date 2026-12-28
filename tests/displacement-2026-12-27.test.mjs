// Displacement (owner, 2026-12-27: "displacement mapping"): paving, rugs and quilt stand up off their own flat planes.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
const D=await import('../src/render/displacement.js');
const grids={paving:D.paving(9.92,1.45),rug:D.rugRelief(3.6,2.6),quilt:D.padded(1.68,1.04)};
const size={paving:[9.92,1.45],rug:[3.6,2.6],quilt:[1.68,1.04]};
test('every face looks up, off the plane: none is black from above, none sinks under it',()=>{
 for(const [name,g] of Object.entries(grids)){const n=g.attributes.normal,p=g.attributes.position;
  for(let i=0;i<n.count;i++){assert.ok(n.getZ(i)>.2,`${name} ${i} faces away`);assert.ok(p.getZ(i)>=-1e-9,`${name} sinks`)}}
});
test('the outline and the picture are those of the flat sheet it replaces',()=>{
 for(const [name,g] of Object.entries(grids)){const p=g.attributes.position,uv=g.attributes.uv,[w,h]=size[name];g.computeBoundingBox();
  const s=g.boundingBox.getSize(new T.Vector3());assert.ok(Math.abs(s.x-w)<1e-5&&Math.abs(s.y-h)<1e-5,name);
  for(let i=0;i<p.count;i++)assert.ok(Math.abs(uv.getX(i)-(p.getX(i)/w+.5))<1e-5&&Math.abs(uv.getY(i)-(p.getY(i)/h+.5))<1e-5)}
});
test('the stones rise from their joints, no two quite alike, and the joints stay on the bed',()=>{
 const {across,down,rise}=D.STONE,mid=[];for(let i=0;i<across;i++)for(let j=0;j<down;j++){
  assert.equal(D.pavingHeight(i/across,(j+.5)/down),0);mid.push(D.pavingHeight((i+.5)/across,(j+.5)/down))}
 assert.ok(Math.min(...mid)>rise*.5&&Math.max(...mid)<=rise+1e-9);assert.ok(new Set(mid.map(v=>v.toFixed(5))).size>100);
});
test('a rug is flat where the dolls walk, bound at its edge, and lies on the floor there but for two unlike corners',()=>{
 const H=(x,z)=>D.rugHeight((x+1.8)/3.6,(1.3-(z-.15))/2.6,3.6,2.6); // house x and z; the rug lies 0.15 forward
 for(let x=-1.3;x<=1.35;x+=.05)assert.ok(H(x,.88)<1e-9,`a bump under a shoe at ${x}`);
 assert.ok(D.rugHeight(.5,D.RUG.wide/2/2.6,3.6,2.6)>.03);assert.ok(D.rugHeight(.5,0,3.6,2.6)<1e-9);
 const a=D.rugHeight(0,0,3.6,2.6),b=D.rugHeight(1,1,3.6,2.6);assert.ok(a>.015&&a<.03&&b>.03&&b-a>.01); // the front one low: a keepsake stands there (2026-12-28)
});
test('the quilt is full between the seams and tight on them',()=>{
 assert.ok(D.quiltHeight(1/12,1/12)-D.quiltHeight(1/6,1/12)>.035);assert.ok(Math.abs(D.quiltHeight(.5,.3)-D.QUILT.base)<1e-6);
});
test('it stays small: under 11,000 triangles for all of it',()=>{
 const n=k=>grids[k].index.count/3;assert.ok(n('paving')+3*n('rug')+n('quilt')<11000,`${n('paving')} ${n('rug')} ${n('quilt')}`);
});
