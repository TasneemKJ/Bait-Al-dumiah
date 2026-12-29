// Three blind players on the second round's build (2026-12-24 01:45 UTC). Each check is one thing they hit.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as sim from '../src/simulation.js';
import {createTeaGesture} from '../src/tea-input.js';
import {HANDS_WAIT,NIGHT_LIVED} from '../src/sim-mischief.js';
import {createQuiet,readSeconds} from '../src/quiet-hud.js';
import {KEY_REST,INTERACTIVE_PROPS,ROOMS} from '../src/content.js';
import {bootHome} from './helpers/main-home-harness.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');

test('tea served: «anywhere else» is anywhere, the empty floor too',()=>{
 const e={pointerId:1,clientX:196,clientY:250,isPrimary:true,button:0},tea={phase:'served',aim:0,cups:[]};
 const g=createTeaGesture();assert.equal(g.down(e,'tray',tea,null),true);
 assert.equal(g.up(e,null),null,'read raw, a lift on nothing matched no press');
 const src=read('src/tea-input-bindings.js');
 assert.match(src,/hit=pick\(e\.clientX,e\.clientY\),result=gesture\.up\(e,hit===null\?'tray':hit\)/);
});

const night=(set=()=>{})=>{const s=sim.createState();s.cares=1;s.clock=200;s.dayTime=20;s.elapsed=200;set(s);return s};
test('the visitor lets full hands finish first, but never skips the night for them',()=>{
 const s=night(x=>{x.clock=121;Object.assign(x.story,{chapter:1,step:2})});assert.equal(sim.storyStatus(s).held,'bent-cylinder');
 for(let i=0;i<10;i++)sim.step(s,1);assert.equal(sim.missing(s),null);
 for(let i=0;i<40;i++)sim.step(s,1);assert.ok(sim.missing(s),'later in the night it comes all the same');
 assert.ok(240-120-HANDS_WAIT>=NIGHT_LIVED,'with a lived night left, so it can still be lost');
 const free=night();for(let i=0;i<10;i++)sim.step(free,1);assert.ok(sim.missing(free),'with free hands it comes');
});

test('the taught night: the steps end at the stove, so its oven says «close» and never costs the spoon',()=>{
 const s=night();for(let i=0;i<10;i++)sim.step(s,1);assert.equal(sim.missing(s).spot,'kettle');
 assert.equal(sim.search(s,'spools').warn,true,'a wrong room still warns'); const oven=sim.search(s,'oven');
 assert.deepEqual([oven.found,oven.near,oven.stirred],[false,true,undefined]);
 assert.equal(sim.search(s,'kettle').found,true,'and the kettle above it still holds the spoon');
});
test('later nights still hear a wrong room',()=>{
 const s=night();s.mischief.nights=1;for(let i=0;i<10;i++)sim.step(s,1);const m=sim.missing(s);assert.equal(m.scope,'signs');
 const wrong=['jars','hearth','spools','curtain'].find(x=>x!==m.spot);assert.equal(sim.search(s,wrong).stirred,true);
});

test('with something in the hand, a thing that is not its place is looked at, never refused',()=>{
 const s=sim.createState();s.cares=1;s.clock=130;Object.assign(s.story,{chapter:1,step:1});
 const held=sim.storyStatus(s).held;assert.equal(held,'brass-key');
 const game=bootHome({saved:JSON.stringify(s)});game.button('play').click();game.frame(1000);
 const before=JSON.stringify(game.state().story);game.pick({object:'prop:moon-bed',room:'bedroom'});
 assert.equal(JSON.stringify(game.state().story),before);
 assert.deepEqual(game.said().filter(m=>/NotHere/.test(m)),[],'a look is not answered as a wrong gift');
 game.pick({object:'prop:music-cabinet',room:'parlor'});
 assert.notEqual(sim.storyStatus(game.state()).held,held,'where it goes still takes it at one touch');
});

test('help the player asked for stays until they turn to the house',()=>{
 const q=createQuiet(),v={counters:'',first:false};q.tick(0,{...v,text:'a'});q.tick(30,{...v,text:'a'});
 q.touch(40);q.tick(40.2,{...v,text:'help'});assert.equal(q.tick(40+readSeconds('help')+20,{...v,text:'help'}).paper,true);
 q.away(70);assert.equal(q.tick(70.1,{...v,text:'help'}).paper,false);
 q.tick(80,{...v,text:'news'});q.tick(80+readSeconds('news')+1,{...v,text:'news'});assert.equal(q.speaking(),false,'its own news is read');
 assert.match(read('src/quiet.css'),/#objective-action::after\{content:"";position:absolute;inset:-2px 0 -9px\}/);
});

test('the music box key lies on the cabinet’s shelf, under no nail, and its bow is flat with its shaft',()=>{
 const shelf=.13+.265+.03,ring=1.7*(.045+.011),[x,y,z]=KEY_REST.at; // to the outside of its brass, at the size it is shown
 assert.equal(KEY_REST.room,'parlor');
 const gap=y-ring*Math.cos(KEY_REST.lean)-shelf;assert.ok(gap>=0&&gap<.006,'on the shelf, not in it: '+gap);
 assert.ok(x>1.375&&x+1.7*.226<1.775,'whole between the cabinet’s side and the house post that hides its right half');
 assert.ok(z+ring*Math.abs(Math.sin(KEY_REST.lean))<.47,'behind the shelf’s gold edge');
 const src=read('src/render/music-boxes.js');assert.doesNotMatch(src,/nail/);assert.doesNotMatch(src,/bow\.rotation\.y/);
});

test('Noor’s string of flowers takes a finger; the served tray stays on its table; the bear’s words are after the mending',()=>{
 const f=INTERACTIVE_PROPS.find(p=>p.id==='flower-string');assert.ok(f.size[0]>=.5&&f.size[1]>=1.1);
 assert.ok(ROOMS.length);assert.match(read('src/render/tea-table.js'),/position\.set\(served\?\.03:0/);
 const story=read('src/locale-story.js');for(const line of ['غرزة صغيرة وشجاعة','قليل من الشجاعة','brave little','a little courage'])assert.ok(!story.includes(line),line);for(const line of ['لم ينم منذ',"hasn't slept"])assert.ok(!story.includes(line),line);
});
