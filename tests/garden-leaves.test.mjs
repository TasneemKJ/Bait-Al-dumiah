import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {plant,ball} from '../src/render/primitives.js';
const leafSegments=root=>{const s=[];root.traverse(o=>{if(o.isMesh&&o.geometry.type==='SphereGeometry')
 s.push(o.geometry.parameters.widthSegments)});return s};

// The plant's leaves are cards cut by the alpha mask (owner, 2026-12-27), not spheres: seven a plant, garden or room alike.
// The house stays inside its 400k-triangle budget (scripts/expansion_check.py); a card is sixteen triangles.
const leafCards=root=>{let n=0;root.traverse(o=>{if(o.isMesh&&o.material.map?.name==='leaf-mask')n++});return n};
test('a garden plant and a room plant draw seven leaf cards each, and no sphere leaves',()=>{
 const garden=new T.Group(),room=new T.Group();plant(garden,0,0,0,.5);plant(room,0,0,0,.8);
 assert.equal(leafCards(garden),7);assert.equal(leafCards(room),7);
 assert.deepEqual(leafSegments(garden),[]);assert.deepEqual(leafSegments(room),[]);
});
test('a ball without a drawn extent still sizes by its own radii',()=>{
 const g=new T.Group();ball(g,0,0,0,.13,.1,.1,0xffffff);ball(g,0,0,0,.2,.1,.1,0xffffff);
 assert.deepEqual(leafSegments(g),[10,16]);
});
