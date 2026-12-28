// World dressing (owner, 2026-12-27: "world dressing"): things left by the dolls, standing on the floor, out of the way.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {textureCanvas} from './helpers/render-node.mjs';
import {ROOMS,SLOTS,INTERACTIVE_PROPS,HOUSE_THINGS,MISCHIEF_SPOTS} from '../src/content.js';
const {dressWorld,THINGS,LANE}=await import('../src/render/world-dressing.js');
const {arrangements}=await import('../src/render/restoration.js');
const {createHouse}=await import('../src/render/house.js');
// the sofa and the bed carry one each; a touch still finds them, for dressing is no target
const RESTS=['parlor-sofa','moon-bed'];
const boxOf=o=>new T.Box3().setFromObject(o),each=run=>{for(const room of ROOMS){const g=new T.Group();dressWorld(g,room);
 g.updateMatrixWorld(true);for(const thing of g.children)run(thing,boxOf(thing),room)}};

test('every room has something somebody left there',()=>{for(const room of ROOMS)assert.ok(THINGS[room.id]?.length,room.id)});
test('each stands on what is under it, inside its room, and is large enough to be read on a phone',t=>{textureCanvas(t);
 const scene=new T.Scene();createHouse(scene);scene.updateMatrixWorld(true);const drop=[];
 scene.traverse(o=>{if(o.isSprite)drop.push(o)});drop.forEach(o=>o.removeFromParent());
 const ray=new T.Raycaster(),painted=[];scene.traverse(o=>{if(o.isMesh)painted.push(o)});
 for(const room of ROOMS)for(const [make,x,z,y] of THINGS[room.id]){const g=new T.Group();make(g,x,z);const b=boxOf(g);
  assert.ok(make.name==='knitting'||Math.abs(b.min.y)<.015,make.name+' foot at '+b.min.y);assert.ok(b.max.y>.18,make.name+' is too flat');
  assert.ok(b.min.x>-2.33&&b.max.x<2.33&&b.min.z>-1.60&&b.max.z<1.66,make.name+' leaves the room');
  // beside it, on both sides, the same surface goes on at the height it was given
  const near=[[b.min.x-.03,z],[b.max.x+.03,z]].map(([px,pz])=>{ray.set(new T.Vector3(room.x+px,room.y+.26+y+.09,pz),new T.Vector3(0,-1,0));
   return ray.intersectObjects(painted,false)[0]?.point.y-room.y-.26});
  assert.ok(near.some(h=>Math.abs(h-y)<(make.name==='knitting'?.03:.02)),make.name+' at '+y+', beside it '+near)}
});
test('nobody walks through them: clear of the dolls\' lane',()=>each((o,b)=>
 assert.ok(b.max.x<LANE.x[0]||b.min.x>LANE.x[1]||b.max.z<LANE.z[0]||b.min.z>LANE.z[1],o.name)));
test('the places for the player\'s own things stay free',()=>each((o,b,room)=>{for(const s of SLOTS)
 assert.ok(b.max.x<s.x-.34||b.min.x>s.x+.34||b.max.z<s.z-.34||b.min.z>s.z+.34,o.name+' on the place at '+s.x);
 for(const [item,x,y,z,k] of arrangements[room.id])assert.ok(b.max.x<x-.30*k||b.min.x>x+.30*k||b.max.z<z-.30*k||b.min.z>z+.30*k||
  b.max.y<y-.02||b.min.y>y+.9,o.name+' where the earned '+item+' will stand')}));
test('no thing stands in one that can be touched or searched',()=>{
 const taken=[...INTERACTIVE_PROPS.map(o=>({...o,at:o.position})),...HOUSE_THINGS.map(o=>({...o,at:o.position})),...MISCHIEF_SPOTS.filter(o=>o.at)];
 each((o,b,room)=>{for(const p of taken.filter(p=>p.room===room.id&&!RESTS.includes(p.id))){
  const other=new T.Box3().setFromCenterAndSize(new T.Vector3(...p.at),new T.Vector3(...p.size)).expandByScalar(-.03);
  assert.ok(!b.intersectsBox(other),o.name+' in '+p.id)}})});
test('they join the house\'s one painted batch: no mesh of their own',t=>{textureCanvas(t);const scene=new T.Scene();createHouse(scene);let baked=0,own=0;
 const from=o=>{for(let n=o;n;n=n.parent)if(n.name?.startsWith('left-here:'))return true;return false};
 scene.traverse(o=>{if(!o.isMesh)return;if(from(o))own++;baked+=(o.bakedParts??[]).filter(p=>p.source.material?.name==='house-painted-matte').length});
 assert.equal(own,0);assert.ok(baked>100)});
