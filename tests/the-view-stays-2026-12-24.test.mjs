// "The view stays where it was left" and "one task, kept until it is done" (studio/design/2026-12-22-redesign.md).
// Three of three players: the view jumped after a close-up and slipped on the first bead; the card asked for what was done.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import * as sim from '../src/simulation.js';
import {strings,translate} from '../src/i18n.js';
import {createCameraMove} from '../src/render/camera-motion.js';
import {lookApi,panRules} from '../src/render/look-close.js';
import {createRoomPresentation} from '../src/render/room-presentation.js';
import {storyCommands} from '../src/cmd-story.js';
import {storyObjective} from '../src/story-ui.js';
import {restore} from '../src/save-codec.js';

function eye(){
 const camera=new T.OrthographicCamera(-4,4,8,-8,.1,100),target=new T.Vector3(1,2,0);
 camera.position.set(6.8,7.6,24);camera.lookAt(target);
 const controls={target,minZoom:.8,maxZoom:3.5,enableDamping:false,update(){}},cameraMove=createCameraMove(camera,controls);
 const st={focusedRoom:'studio',lean:null},room={target:[1,2,0],zoom:1,height:16},near={target:[3.9,5,0],zoom:1.8,height:5};
 const objects={select:()=>true,clear(){},sync(){}};
 const look=lookApi({objects,st,working:()=>false,cameraMove,camera,controls,focusPose:()=>st.lean?near:room});
 const settle=()=>{for(let i=0;i<400&&cameraMove.active;i++)cameraMove.tick(1/60)};
 const at=()=>[...controls.target.toArray(),...camera.position.toArray(),camera.zoom,camera.top-camera.bottom];
 return {st,look,settle,at,controls,camera};
}
const close=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<.01);
test('letting a thing go gives back the very view it was chosen from, pan and zoom included',()=>{
 const e=eye();e.controls.target.x=2.1;e.camera.position.x+=1.1;e.camera.zoom=1.4;const mine=e.at();
 e.look.selectObject('prop:thread-board');e.settle();assert.equal(close(e.at(),mine),false,'it looked close');
 e.look.selectObject('prop:sewing-machine');e.settle();
 e.look.clearObjectSelection();e.settle();assert.ok(close(e.at(),mine),`${e.at().map(v=>v.toFixed(2))} / ${mine}`);
});
test('in a close-up one finger never moves the view',()=>{
 assert.deepEqual(panRules({phone:true,lean:'prop:sewing-machine'}),{pan:false,rotate:false,clamp:false});
 assert.deepEqual(panRules({phone:true,lean:null}),{pan:true,rotate:true,clamp:true});
 assert.deepEqual(panRules({phone:false,lean:null}),{pan:false,rotate:true,clamp:false});
});
test('a card that changes size never moves a room the player has settled in',()=>{
 const fits=[];let settled=true;const p=createRoomPresentation(r=>fits.push(r),()=>settled);
 p.update({top:100,bottom:100},{width:390,height:844});p.update({top:180,bottom:100},{width:390,height:844});assert.equal(fits.length,0);
});
function desk(chapter=0,step=0){
 const state=sim.createState();state.cares=1;state.story.chapter=chapter;state.story.step=step;const calls=[],said=[];
 const app={state,host:{dataset:{focusRoom:'kitchen'}},ui:{panel:null,close(){},tick(){},collapseTools(){},t:k=>translate('en',k)},
  world:{focusRoom:(...a)=>{calls.push(a);return true},clearObjectSelection(){},selectObject(){},objectAt:()=>null,dollAt:()=>null},
  storyUI:{selected:null,select(k){this.selected=k;return true},clear(){this.selected=null},respond:m=>said.push(m)},
  roomViews:{update(){}},audio:{effect(){}},save(){},enterWork(id){calls.push(['work',id])}};
 app.dispatch=(a,v,o)=>storyCommands[a]?.(app,v,o);return {app,state,calls,said};
}
test('taking a thing in the room you stand in moves nothing; no view is ever cut',()=>{
 const {app,calls}=desk();app.dispatch('story-interact',{key:'prop:mint-tin',pick:'red'});assert.deepEqual(calls,[]);
 app.dispatch('select-object','prop:thread-board','card');assert.equal(calls.length,1);assert.notEqual(calls[0][1],true,'a glide, not a cut');
});
for(const lang of ['en','ar'])test(`${lang}: the card keeps what was looked at and asks only for what is left`,()=>{
 const t=k=>translate(lang,k);
 for(const [chapter,step,signs] of [[0,0,['noor-bear','thread-board']],[1,2,['flower-string','flower-cloth']],
  [2,2,['family-portrait','doorstep']]]){
  const texts=new Set(),read=seen=>{const {app,state}=desk(chapter,step);for(const id of seen)app.dispatch('select-object','prop:'+id,'scene');
   const copy=storyObjective(state,t).copy;assert.doesNotMatch(copy,/story-/,copy);texts.add(copy);return state};
  read([]);read([signs[0]]);read([signs[1]]);const both=read(signs);assert.equal(texts.size,4,[...texts].join(' | '));
  assert.deepEqual(restore(JSON.stringify(both)).story.seen.sort(),[...signs].sort(),'kept by the save');
 }
});
test('asking for help never answers with a thing already looked at',()=>{
 const {app,state}=desk();app.dispatch('select-object','prop:noor-bear','scene');sim.askStoryHelp(state);
 assert.equal(storyObjective(state,k=>k).copy,'story-mended-friend-0-help-2');
 app.dispatch('select-object','prop:thread-board','scene');assert.equal(storyObjective(state,k=>k).copy,'story-mended-friend-0-seen-both');
 sim.askStoryHelp(state);assert.equal(storyObjective(state,k=>k).copy,'story-mended-friend-0-help-3');
});
test('the next step starts with nothing looked at',()=>{
 const {app,state}=desk();app.dispatch('select-object','prop:noor-bear','scene');app.dispatch('story-interact',{key:'prop:mint-tin',pick:'red'});
 assert.deepEqual(state.story.seen,[]);
});
test('a thing given to a doll is answered: the one who can use it takes it, the others say why not',()=>{
 const give=(doll,pick='red')=>{const d=desk();d.app.dispatch('story-interact',{key:'prop:mint-tin',pick});d.said.length=0;
  d.app.world.dollAt=()=>doll;d.app.dispatch('drop-story-item',{x:1,y:1});return d};
 assert.deepEqual(give('sami').calls.at(-1),['work','stitch']);
 assert.deepEqual(give('lina').said,['notHers-lina']);assert.deepEqual(give('noor').said,['storyNeedsSewing']);
 for(const l of ['en','ar'])for(const k of ['notHers-lina','notHers-sami','notHers-noor','boardHeld'])assert.ok(strings[l][k],l+k);
});
test('a doll the player is looking at does not wander off to another room',async()=>{
 const {visitRoom}=await import('../src/idle-life.js');const {createState}=await import('../src/sim-state.js');
 const s=createState(),id=s.dolls[0].id;s.story.chapter=1;assert.ok(visitRoom(s,id),'unwatched, she visits');
 assert.equal(visitRoom(s,id,id),null,'watched, she stays');
});
