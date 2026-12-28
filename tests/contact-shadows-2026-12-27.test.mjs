// Contact shadows (owner, 2026-12-27: "contact shadows"): the dark line where a thing meets the floor.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {ROOMS} from '../src/content.js';
const C=await import('../src/render/ground-contact.js');
// a stand-in for the renderer: keeps what was drawn, through which eye, and what could be seen at that moment
function bench(){
 const drawn=[],scene=new T.Scene(),house=new T.Group();house.position.y=.26;scene.add(house);
 const add=(name,o,parent=house)=>{o.name=name;parent.add(o);return o};
 const box=m=>new T.Mesh(new T.BoxGeometry(.1,.3,.1),m??new T.MeshStandardMaterial());
 add('leg',box());add('glass',box(new T.MeshStandardMaterial({transparent:true})));
 add('string',new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial()));const doll=add('doll',box());add('courtyard',box(),scene);
 let target=null;const r={autoClear:true,shadowMap:{needsUpdate:true},getRenderTarget:()=>target,setRenderTarget(t){target=t},
  clear(){},render(s,eye){const seen=[];if(s===scene)s.traverseVisible(o=>{if(o.name&&(o.isMesh||o.isLine))seen.push(o.name)});
   drawn.push({floor:s===scene,seen,eye:eye.clone(),box:target.scissor.toArray(),look:s.overrideMaterial})}};
 const contact=C.createGroundContact({renderer:r,scene,house,hidden:()=>[doll]});
 return {contact,drawn,scene,house,r,add,box,run(from,n,state={decor:[]}){for(let i=0;i<n;i++)contact.update(state,from+i/60)}};
}
test('each room is looked at once, one a frame, and after that the floor only reads the picture',()=>{
 const b=bench();b.run(0,4);assert.ok(b.drawn.every(d=>d.floor),'nothing half made is laid');
 b.run(.08,40);assert.equal(b.drawn.filter(d=>d.floor).length,ROOMS.length);assert.equal(b.drawn.length,ROOMS.length+1);
 b.run(1,600);assert.equal(b.drawn.length,ROOMS.length+1,'ten quiet seconds cost nothing');
});
test('it is made again when something is put down, turned or taken away',()=>{
 const b=bench();b.run(0,40);const once=b.drawn.length;b.add('chest',b.box());b.run(2,40);assert.equal(b.drawn.length,2*once);
 b.run(4,40,{decor:[{id:'lamp',room:'kitchen',slot:1,rotation:0}]});assert.equal(b.drawn.length,3*once);
 b.run(6,40,{decor:[{id:'lamp',room:'kitchen',slot:1,rotation:1}]});assert.equal(b.drawn.length,4*once);
});
test('only what has a body and stands still darkens the floor, and all is put back',()=>{
 const b=bench();b.run(0,40);for(const d of b.drawn.filter(x=>x.floor))assert.deepEqual(d.seen,['leg']);
 b.house.traverse(o=>{if(o!==b.contact.sheet)assert.ok(o.visible,o.name)});
 assert.equal(b.r.getRenderTarget(),null);assert.ok(b.r.autoClear&&b.r.shadowMap.needsUpdate);assert.equal(b.scene.overrideMaterial,null);
});
test('the shade lies under the thing that casts it: not mirrored, not in the next room',()=>{
 const b=bench();b.run(0,40);const g=C.floorSheet(),at=g.attributes.position,uv=g.attributes.uv,[w,h]=C.CONTACT.px;
 b.drawn.filter(d=>d.floor).forEach((d,i)=>{d.eye.updateMatrixWorld();for(let k=i*4;k<i*4+4;k++){
  const p=new T.Vector3().fromBufferAttribute(at,k).add(new T.Vector3(0,.26,0)).project(d.eye);
  const u=(d.box[0]+(p.x+1)/2*w)/(2*w),v=(d.box[1]+(p.y+1)/2*h)/(2*h);
  assert.ok(Math.abs(u-uv.getX(k))<1e-4&&Math.abs(v-uv.getY(k))<1e-4,`room ${i} corner ${k-i*4}: ${u},${v}`)}});
});
test('the eye lies below the legs let into the floor, sees undersides, and puts each leaf where it grows',()=>{
 const b=bench();b.run(0,40);const look=b.drawn[0].look;assert.ok(C.EYE<-.02&&C.CONTACT.floor-C.EYE>.12);
 assert.equal(look.side,T.FrontSide);assert.match(look.vertexShader,/USE_INSTANCING[\s\S]*instanceMatrix\*p/);
 const a=b.contact.sheet;assert.ok(a.material.transparent&&!a.material.depthWrite&&a.userData.noBatch);
});
