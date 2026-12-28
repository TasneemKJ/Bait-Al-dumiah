import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createRoomFrame} from '../src/render/room-frame.js';
import {lighting} from '../src/render/visual-policy.js';

const shown=(night,id='kitchen')=>{const f=createRoomFrame(new T.Group());f.show(id);f.tint(night,0,true);return f};

test('the other rooms go darker, they are never washed over with paint',()=>{
 for(const night of [0,1])for(const {id,m} of shown(night).veils){
  if(id==='kitchen'){assert.equal(m.visible,false,'the room looked at keeps its own light');continue}
  assert.equal(m.visible,true);assert.equal(m.material.blending,T.MultiplyBlending);
  assert.equal(m.material.toneMapped,false,'a share of the light, not a colour of its own');
  for(const c of [m.material.color.r,m.material.color.g,m.material.color.b])assert.ok(c>.35&&c<.65,'dim, still readable: '+c);
 }
});
test('the dimming comes and goes softly and leaves nothing behind',()=>{
 const f=createRoomFrame(new T.Group());f.show('kitchen');f.tint(0,1/60);
 const other=f.veils.find(v=>v.id!=='kitchen').m,first=other.material.color.r;
 assert.ok(first>.9&&first<1,'one frame takes only a little: '+first);
 for(let i=0;i<240;i++)f.tint(0,1/60);assert.ok(other.material.color.r<.6);
 f.show(null);for(let i=0;i<240;i++)f.tint(0,1/60);
 assert.ok(f.veils.every(v=>!v.m.visible),'the whole house is as bright as it was');
});
test('one strong lamp and a dark side: by day the lamp gives more than twice what comes from all round',()=>{
 const d=lighting(0),n=lighting(1);
 assert.ok(d.key/(d.ambient+d.room+d.rim)>2,'by day the lamp leads: '+d.key/(d.ambient+d.room+d.rim));
 assert.ok(n.lamps>12*n.key,'by night the room lamps lead');
});
