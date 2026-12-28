// The first story's signs can be seen, heard and picked, and its result is shown (2026-12-22).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,interactStory,storyStatus} from '../src/simulation.js';
import {accessEntries,accessName} from '../src/house-access.js';
import {leanFraming,leanRoom,LEAN_FILL} from '../src/render/lean-camera.js';
import {THREAD_COLORS} from '../src/render/thread-props.js';
import {firstHit} from '../src/render/world-pointers.js';
import {storyCommands} from '../src/cmd-story.js';
import {translate} from '../src/i18n.js';

const names=(s,lang,sel)=>accessEntries(s,sel).map(e=>accessName(e,k=>translate(lang,k)));
test('VoiceOver hears both signs as they look, and never the answer in one of them',()=>{
 const s=createState();
 assert.ok(names(s,'en').some(n=>/Noor's bear\. .*red/.test(n)));
 assert.ok(names(s,'en').some(n=>/thread board\. .*mint leaf/.test(n)));
 assert.equal(names(s,'en').some(n=>/red/.test(n)&&/tin/.test(n)),false);
 assert.equal(names(s,'ar').some(n=>/undefined|Story/.test(n)),false);
});
test('the three threads are offered by ear only while the tin is looked into',()=>{
 const s=createState(),threads=sel=>accessEntries(s,sel).filter(e=>e.pick.pick).map(e=>e.pick.pick);
 assert.deepEqual(threads(null),[]);assert.deepEqual(threads('prop:mint-tin').sort(),['blue','ochre','red']);
 interactStory(s,'prop:mint-tin','red');assert.deepEqual(threads('prop:mint-tin'),[]);
});
test('the bear in the hand is not also on the bed',()=>{
 const s=createState();s.story.step=2;assert.equal(storyStatus(s).held,'mended-bear');
 assert.equal(accessEntries(s).some(e=>e.pick.object==='prop:noor-bear'),false);
});
test('looking close fills over half the width of a phone with the thing, clear of the papers',()=>{
 for(const [w,h] of [[360,640],[393,852],[430,932]]){
  const size=[.42,.56,.30],f=leanFraming(w,h,[0,0,0],size),span=f.height/f.zoom;
  const wide=size[0]/(span*w/h),tall=size[1]/span*h,{top,bottom}=leanRoom(w,h),free=h-top-bottom;
  assert.ok(wide<=LEAN_FILL+1e-6);assert.ok(wide>=.5||tall>=free*.8,`${w}x${h}: ${wide.toFixed(2)}`);
  assert.ok(tall<=free,'it fits between the card and the paper');
 }
});
test('the three threads differ in lightness, not only in hue',()=>{
 const lum=c=>[[16,.2126],[8,.7152],[0,.0722]].reduce((a,[k,w])=>a+w*(((c>>k)&255)/255)**2.2,0);
 const l=Object.values(THREAD_COLORS).map(lum).sort((a,b)=>a-b);
 for(let i=1;i<l.length;i++)assert.ok((l[i]+.05)/(l[i-1]+.05)>=1.4,l.join());
});
test('a small thing lying in a larger touch volume answers first',()=>{
 const hit=(name,inner)=>({object:{name,userData:{inner}}});
 assert.equal(firstHit([hit('bed'),hit('bear',true)]).name,'bear');assert.equal(firstHit([hit('bed')]).name,'bed');
 assert.equal(firstHit([]),null);
});
test('the mended bear is shown close, from where the save now puts it',()=>{
 const state=createState();state.story.step=2;const calls=[];const none=()=>{};
 const app={state,host:{dataset:{}},ui:{panel:null,tick:none},audio:{effect:none},save:none,
  roomViews:{update:none},storyUI:{clear:none,respond:none,select:k=>{calls.push(['ui',k]);return true}},
  world:{focusRoom:none,clearObjectSelection:none,selectObject:(k,s)=>{calls.push(['camera',k,s===state]);return true}}};
 storyCommands['story-interact'](app,'prop:moon-bed');
 assert.equal(storyStatus(state).index,1);
 assert.deepEqual(calls,[['ui','prop:noor-bear'],['camera','prop:noor-bear',true]]);
});
