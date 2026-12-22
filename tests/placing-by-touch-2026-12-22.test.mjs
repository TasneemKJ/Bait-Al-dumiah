// Buyer 2 (2026-12-22) touched another room while placing a keepsake and nothing happened: only a hit on a thin ring
// counted, and the rest of the choice was two drop-down lists on a white sheet.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPlacementFlow} from '../src/placement-flow.js';
import {createState} from '../src/simulation.js';
import {ROOMS,SLOTS} from '../src/content.js';
import {floorFraming,floorRoom} from '../src/render/lean-camera.js';
import {strings} from '../src/i18n.js';
import {placingPick} from '../src/render/world-pointers.js';

test('the three spots of the open room lie in the free part of every phone and iPad',()=>{
 for(const [w,h] of [[360,640],[393,852],[430,932],[820,1180],[1180,820]])for(const r of ROOMS){
  const pose=floorFraming(w,h,r),{top,bottom}=floorRoom(w,h),span=pose.height/pose.zoom;
  for(const s of SLOTS){const x=w/2+(r.x+s.x-pose.target[0])/(span*w/h)*w,y=h/2-(r.y+.14-pose.target[1])/span*h;
   assert.ok(x>14&&x<w-14,`${w} ${r.id} x ${x}`);assert.ok(y>top&&y<h-bottom+20,`${w} ${r.id} y ${y}`)}
 }
});
const slot=(room,n)=>({room,slot:n});
test('on the whole house a touch opens the room under it, with the thing still in the hand',()=>{
 assert.deepEqual(placingPick({focused:null,room:'studio',near:null}),{roomTap:'studio'});
 assert.deepEqual(placingPick({focused:null,room:'studio',near:slot('studio',1)}),{roomTap:'studio'});
 assert.equal(placingPick({focused:null,room:null,near:null}),null);
});
test('in a room a touch on or near a lit spot puts the thing down; the next room is one touch away',()=>{
 assert.deepEqual(placingPick({focused:'studio',room:'studio',near:slot('studio',2)}),{slot:slot('studio',2)});
 assert.deepEqual(placingPick({focused:'studio',room:'bedroom',near:slot('bedroom',0)}),{roomTap:'bedroom'});
 assert.equal(placingPick({focused:'studio',room:'studio',near:null}),null);
});
function flow(state,focusRoom=''){
 const sent=[],root={hidden:true,innerHTML:''},host={dataset:{focusRoom},querySelector:q=>q==='.placement'?root:null};
 const placer=createPlacementFlow(host,()=>state,(a,v)=>{sent.push([a,v]);if(a==='focus-room')host.dataset.focusRoom=v},
  {t:k=>k,n:String,closeSheet(){}});
 return {placer,sent,root,host,last:()=>sent.filter(([a])=>a==='placement-preview').at(-1)?.[1]};
}
test('the thing follows to the room touched, onto a free spot there, and the words follow too',()=>{
 const s=createState();s.decor=[{id:1,item:'plant',room:'studio',slot:0}];const f=flow(s);
 f.placer.chooseItem('lamp');assert.match(f.root.innerHTML,/placeHintHouse/);
 f.host.dataset.focusRoom='studio';f.placer.aimRoom('studio');assert.deepEqual([f.last().room,f.last().slot],['studio',1]);
 assert.match(f.root.innerHTML,/placeHint</);
 s.decor=[0,1,2].map(i=>({id:i+1,item:'plant',room:'studio',slot:i}));f.placer.aimRoom('studio');
 assert.match(f.root.innerHTML,/placeHintFull/);
});
test('moving a keepsake starts in its own room',()=>{
 const s=createState();s.decor=[{id:7,item:'lamp',room:'bedroom',slot:1}];const f=flow(s);
 assert.equal(f.placer.beginMove(7),true);assert.ok(f.sent.some(([a,v])=>a==='focus-room'&&v==='bedroom'));
});
test('the lists stay for the keyboard and VoiceOver, and are not on the picture',()=>{
 const css=readFileSync(new URL('../src/styles.css',import.meta.url),'utf8')+readFileSync(new URL('../src/story.css',import.meta.url),'utf8');
 assert.match(css,/\.placement-fields:not\(:has\(:focus-visible\)\)\{[^}]*clip-path:inset\(50%\)/);
 for(const l of ['en','ar'])for(const k of ['placeHint','placeHintHouse','placeHintFull'])assert.ok(strings[l][k]);
});
