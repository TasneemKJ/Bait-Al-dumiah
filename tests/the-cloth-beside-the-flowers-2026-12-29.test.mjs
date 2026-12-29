// Six beginners of six were slow or lost at the tune (studio/play/2026-12-29-*): the stems were on a wall two rooms away.
// Owner, 29 December 2026: once the cloth has been found it is seen beside the flowers. Both signs are still found first.
import {readFileSync} from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';
import './helpers/dolls.mjs';import * as T from 'three';import {textureCanvas} from './helpers/render-node.mjs';
import * as sim from '../src/simulation.js';import {strings} from '../src/i18n.js';import {ROOMS,FLOWER_STEM} from '../src/content.js';
import {createStoryProps} from '../src/render/story-props.js';import {CLOSE_UP,FRAME_AT,PIN_X} from '../src/render/sign-props.js';
import {storyMarkup,createStoryUI} from '../src/story-ui.js';import {sceneObjectAction} from '../src/object-ui.js';import {INTERACTIVE_PROPS} from '../src/content.js';
const SEW='prop:sewing-machine',tune=(...seen)=>{const s=sim.createState();s.cares=1;s.story.chapter=1;s.story.step=2;s.story.seen=seen;return s};
const both=()=>tune('sewing-machine','flower-string','flower-cloth');
const paper=(s,l)=>storyMarkup(s,{t:k=>strings[l][k]??k,held:sim.storyStatus(s).held,object:INTERACTIVE_PROPS.find(p=>p.id==='sewing-machine'),action:sceneObjectAction(s,SEW)});
const scene=t=>{textureCanvas(t);const root=new T.Group(),props=createStoryProps(root);
 return (s,looking)=>{props.update(s,0,looking);root.updateMatrixWorld(true);const c=root.getObjectByName('story-flower-cloth'),h=root.getObjectByName('pattern-holder');
  return {at:c.getWorldPosition(new T.Vector3()),scale:c.scale.x,holder:h.visible}}};

test('the cloth is at hand only once it has been found, and only for this riddle',()=>{
 assert.equal(sim.clothAtHand(tune()),false);assert.equal(sim.clothAtHand(tune('flower-string')),false);
 assert.equal(sim.clothAtHand(both()),true);const later=both();later.story.chapter=2;assert.equal(sim.clothAtHand(later),false);
});
test('found, the one cloth hangs beside the cylinder; elsewhere it is back on its wall',t=>{
 const look=scene(t),wall=look(both(),null),up=look(both(),SEW),r=ROOMS.find(r=>r.id==='studio');
 const x=up.at.x-r.x-FRAME_AT[0];assert.ok(x+.29*up.scale<-.26&&x>-.6,'close beside the frame, never over a flower');
 assert.ok(Math.abs(up.at.y+.39*up.scale-(r.y+FRAME_AT[1]+.62))<1e-6,'its rod is level with the bar that holds it');
 assert.ok(Math.abs(.17*up.scale-PIN_X[2])<.002,'its stems are as far apart as the places of the beads');assert.equal(up.holder,true);
 assert.equal(wall.scale,1);assert.equal(wall.holder,false);
 const early=look(tune('sewing-machine','flower-string'),SEW);assert.ok(early.at.distanceTo(wall.at)<1e-6,'not found yet: it stays on its wall');assert.equal(early.holder,false);
 assert.ok(look(both(),null).at.distanceTo(wall.at)<1e-6);
});
test('the picture is wide enough for both',()=>{
 const {at,size}=CLOSE_UP[SEW].withCloth;assert.ok(at[0]-size[0]/2<=FRAME_AT[0]-.76&&at[0]+size[0]/2>=FRAME_AT[0]+.25);
 assert.ok(at[1]+size[1]/2>=FRAME_AT[1]+.64&&size[1]<.8,'no taller than the frame: the flowers stay large enough to touch');
});
test('the paper asks for the cloth\'s own stems, and sends nobody back to what is in view',()=>{
 for(const l of ['ar','en']){const p=paper(both(),l);assert.ok(p.includes(strings[l]['storyPick-pattern']));
  assert.doesNotMatch(p,/data-again/);assert.doesNotMatch(strings[l]['storyPick-pattern'],/لكل زهرة ساق واحدة|grows on one stem/)}
 assert.match(paper(tune('sewing-machine','flower-string'),'ar'),/to-flower-cloth|القماش/);
});
test('it shows no answer: the flowers stand where they stood until they are touched, and two share a stem',()=>{
 const s=both(),pins=[...s.story.pins];assert.notDeepEqual(pins,[2,1,2,0]);assert.deepEqual(both().story.pins,pins);
 assert.equal(new Set(Object.values(FLOWER_STEM)).size,3);
});
// The way to try the tune comes with the first flower moved. The paper on the screen was not drawn again for it: from the
// repair after beginner 4 on, the button was seen only by who had left the cylinder and come back (found 29 December).
test('on the real paper the way to try the tune comes with the first touch, without leaving',()=>{
 const node=()=>({dataset:{},style:{setProperty(){},removeProperty(){},getPropertyValue:()=>''},classList:{add(){},remove(){},toggle(){}},
  isConnected:true,hidden:false,innerHTML:'',append(){},addEventListener(){},setAttribute(){},contains:()=>false,querySelector:()=>null,
  querySelectorAll:()=>[],getBoundingClientRect:()=>({top:0,bottom:0})}),made=[],before=globalThis.document;
 globalThis.document={createElement:()=>{const n=node();made.push(n);return n},activeElement:null,addEventListener(){}};
 try{const s=both(),ui=createStoryUI(node(),()=>s,()=>{},{});ui.select(SEW);ui.update();
  const drawn=()=>made.some(n=>n.innerHTML.includes('data-scene-action="activate"'));assert.equal(drawn(),false);
  sim.interactStory(s,SEW,'pin-0');ui.update();assert.equal(drawn(),true);
 }finally{globalThis.document=before}
});
test('on a short phone the words step aside for the last flower once one has been moved, never the answer to a try',()=>{
 const css=readFileSync(new URL('../src/quiet.css',import.meta.url),'utf8');
 assert.match(css,/max-height:600px\)\{#app \.tune-paper:not\(\.leads-on,\.leads-back\):has\(\.scene-primary\) \.ribbon-copy p:not\(\.ribbon-feedback\)\{display:none/);
});
