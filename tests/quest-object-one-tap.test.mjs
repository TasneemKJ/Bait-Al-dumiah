// Blind runs 2026-12-08 (11-39, 13-46, 22-24: «Tapping tin needed 2 taps») stalled on the story's next object: the first
// touch only selected it and asked «انقره مرة أخرى». The object the story is waiting for now acts on the first touch, like
// the first tea; every other object still selects first, so a touch never does something the player did not aim at.
import test from 'node:test';
import assert from 'node:assert/strict';
import {bootHome} from './helpers/main-home-harness.mjs';
import {createState,storyStatus} from '../src/simulation.js';

const house=()=>{const s=createState();s.cares=1;s.clock=130;
 const game=bootHome({saved:JSON.stringify(s)});game.button('play').click();game.frame(1000);return game};

test('one touch on the object the story waits for acts at once',()=>{
 const game=house();assert.equal(storyStatus(game.state()).next.object,'mint-tin');
 game.pick({object:'prop:mint-tin',room:'kitchen'});
 assert.equal(storyStatus(game.state()).held,'red-thread','the tin gives the red thread on the first touch');
});

test('any other object still selects first',()=>{
 const game=house();const before=JSON.stringify(game.state().story);
 game.pick({object:'prop:sewing-machine',room:'workroom'});
 assert.equal(JSON.stringify(game.state().story),before,'a first touch elsewhere changes nothing in the story');
});
