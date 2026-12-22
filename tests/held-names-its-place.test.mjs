// 2026-12-09, three blind runs (2026-12-08 11-39, 13-46, 22-24): the red thread came from the tin during tea, its chip
// said only "Drag to an object", and players dropped it on the kettle, the table and Lina until they gave up. What the
// player holds now names where it goes, on the chip and in the "not here" reply.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {strings,translate} from '../src/i18n.js';
import {storyMarkup} from '../src/story-ui.js';
import {STORY_ITEMS} from '../src/content.js';

function holding(locale){
 const s=sim.createState();s.settings.locale=locale;sim.interactStory(s,'prop:mint-tin','red');
 // Since 2026-12-22 the place is named only after help is asked for (story-is-worked-out-2026-12-22.test.mjs).
 assert.equal(sim.askStoryHelp(s).ok,true);
 const status=sim.storyStatus(s);assert.equal(status.held,'red-thread');
 const t=k=>translate(locale,k),held=STORY_ITEMS.find(i=>i.id===status.held);
 return {s,t,held};
}
for(const locale of ['en','ar'])test(`${locale}: the red thread's chip and its misses name Sami's sewing machine`,()=>{
 const {s,t,held}=holding(locale),place=strings[locale]['object-sewing-machine'];
 const chip=storyMarkup(s,{t,held,object:null,action:null,feedback:null});
 assert.ok(chip.includes(place),'the chip does not say where the thread goes');
 assert.ok(!chip.includes('{place}'));
 for(const miss of ['storyDropMiss','storyHeldNotHere']){
  const reply=storyMarkup(s,{t,held,object:null,action:null,feedback:{message:miss}});
  assert.ok(reply.split(place).length>2,miss+' does not name the place');
 }
});
