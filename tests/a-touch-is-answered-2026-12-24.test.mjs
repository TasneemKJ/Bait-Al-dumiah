// Three blind players (2026-12-24): with the red thread in the hand, a tap on Sami opened a sheet of numbers. Two tapped him
// again and again; one found the drag. What is touched answers now, in the house: a thing in the hand is given by a tap as by a
// drag, a wish is granted by the touch, and no doll opens a sheet.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {bootHome} from './helpers/main-home-harness.mjs';
import * as sim from '../src/simulation.js';
import {journalMarkup} from '../src/panels-ui.js';import {button} from '../src/shell-markup.js';
import {translate} from '../src/i18n.js';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const house=(set=()=>{})=>{const s=sim.createState();s.cares=1;set(s);
 const game=bootHome({saved:JSON.stringify(s)});game.button('play').click();game.frame(1000);return game};
const held=game=>sim.storyStatus(game.state()).held;
// Sami mends it by hand: giving him the thread opens the sewing.
const sewing=game=>game.state().activities.active?.id==='stitch';
const withThread=()=>{const game=house();game.pick({pick:'red',at:'prop:mint-tin',room:'kitchen'});
 assert.equal(held(game),'red-thread');return game};

test('a thing in the hand is given by one tap on the doll whose work it is',()=>{
 const game=withThread();game.pick({roomTap:'studio'});game.pick({doll:'sami'});assert.ok(sewing(game));assert.deepEqual(game.opens,[]);
});
test('and by one tap on the place itself',()=>{
 const game=withThread();game.pick({object:'prop:sewing-machine',room:'studio'});assert.ok(sewing(game));
});
test('a tap on another doll keeps the thing in the hand, and never opens a sheet',()=>{
 const game=withThread();for(const id of ['lina','lina','noor','noor'])game.pick({doll:id});
 assert.equal(held(game),'red-thread');assert.deepEqual(game.opens,[]);
});
test('a sign is still looked at with a thing in the hand',()=>{
 const game=withThread();game.pick({object:'prop:thread-board',room:'studio'});assert.equal(held(game),'red-thread');
});
test('the first touch asks, the second gives: tea is poured by hand, the rest happens in the room',()=>{
 const game=house();game.pick({doll:'lina'});assert.equal(game.state().activities.active,null);
 game.pick({doll:'lina'});assert.equal(game.state().activities.active?.id,'tea');
 const other=house();for(const id of ['noor','noor'])other.pick({doll:id});
 assert.ok(sim.wishGranted(other.state(),'noor'));assert.deepEqual(other.opens,[]);
});
test('a doll who has had her wish waves, however often she is touched; no touch opens a sheet',()=>{
 const game=house();for(let i=0;i<6;i++)game.pick({doll:'sami'});
 assert.deepEqual(game.opens,[]);assert.ok(game.greeted().filter(x=>x==='sami').length>=4);
 assert.equal(game.state().cares,2,'the touch gives what was asked, once');
});
test('the family has its page in the album',()=>{
 const html=journalMarkup(sim.createState(),{t:k=>translate('en',k),n:String,button});
 assert.match(html,/data-action="panel-household"/);
});
test('a finger beside a doll still finds her when a thing is let go',()=>{
 const src=read('src/render/world.js');assert.match(src.match(/function pickDoll[\s\S]*?\n\}/)[0],/nearestTarget/);
});
test('the workroom\'s jars, basket, hoop and flowers answer a touch with a movement and a sound of their own',async()=>{
 const {HOUSE_THINGS}=await import('../src/content.js');
 for(const id of ['yarn-basket','thread-jars','studio-flowers','embroidery-hoop'])assert.ok(HOUSE_THINGS.some(x=>x.id===id),id);
 for(const x of HOUSE_THINGS)assert.ok(x.room&&x.sound&&x.position.length===3&&x.size.length===3,x.id);
 const game=house(),before=JSON.stringify(game.state().story);game.pick({thing:'yarn-basket',room:'studio'});
 assert.ok(game.audioEvents.includes('effect'));assert.equal(JSON.stringify(game.state().story),before);
 assert.deepEqual(game.opens,[]);
});
test('from the whole house a touch on a doll opens her room, and she waves; nothing is given from afar',()=>{
 const game=house();game.pick({doll:'noor'});
 assert.equal(game.focuses.at(-1),'bedroom');assert.ok(game.greeted().includes('noor'));
 const far=withThread();far.dispatch()('camera');far.pick({doll:'sami'});assert.ok(!sewing(far));
 assert.equal(far.focuses.at(-1),'studio');far.pick({doll:'sami'});assert.ok(sewing(far));
});
test('a touched thing rocks once and rests; reduced motion keeps it still',async()=>{
 const {nudgeAt,NUDGE}=await import('../src/render/house-things.js');
 assert.equal(nudgeAt(0),0);assert.equal(nudgeAt(NUDGE.seconds),0);let top=0,last=0;
 for(let t=0;t<NUDGE.seconds;t+=1/60){const k=nudgeAt(t);assert.ok(Math.abs(k-last)<.24,`${t}`);last=k;top=Math.max(top,Math.abs(k))}
 assert.ok(top>.5&&top<=1);assert.match(read('src/render/house-things.js'),/reducedMotion\?0:nudgeAt/);
});
test('a closed music box rattles by day',()=>{
 assert.match(read('src/cmd-house.js'),/musicResting'&&app\.world\?\.rattleBox/);
 assert.match(read('src/render/music-boxes.js'),/rattle\(id\)/);
});
test('a folded question keeps asking: the tab carries its words, not a picture of a book',()=>{
 assert.match(read('src/hud-sync.js'),/dataset\.question=String\(Boolean\(paperWords\(step,false\)\)\)/);
 const css=read('src/quiet.css');assert.match(css,/\[data-expanded=false\]\[data-question=true\] #objective-action\{display:flex/);
 assert.match(css,/\[data-question=true\] \.clue-toggle\{display:none\}/);
});
