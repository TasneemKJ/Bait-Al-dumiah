import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bootHome} from './helpers/main-home-harness.mjs';
import {translate} from '../src/i18n.js';
import {createState,restore} from '../src/simulation.js';
import {nextStep} from '../src/objective-ui.js';
import {journalMarkup} from '../src/panels-ui.js';
import {button} from '../src/shell-markup.js';
import {SECRETS} from '../src/content.js';
import {LESSON_SECONDS,WAVE_SECONDS} from '../src/first-touch.js';

// Four of four beginners pressed the button on the opening paper first, and two never tried the house itself. The first
// deed of the game is now a touch on a room and on a doll (owner, 2026-12-29: "Yes").
const next=(s,room='',lang='en')=>nextStep(s,key=>translate(lang,key),String,room);
const play=()=>{const game=bootHome();game.button('play').click();game.frame(1000);return game};

test('the opening paper names the kitchen, then Lina, and shows no button',()=>{
 for(const [lang,room,doll] of [['en',/Touch the kitchen/,/Touch Lina/],['ar',/انقر المطبخ/,/انقر لينا/]]){
  const s=createState(),house=next(s,'',lang),near=next(s,'kitchen',lang);
  assert.equal(house.lesson,'lina');assert.match(house.copy,room);
  assert.ok(house.copy.startsWith(translate(lang,'linaWish')),'what she would like is still said first');
  assert.equal(near.lesson,'lina');assert.match(near.copy,doll);
  assert.equal(house.action,'care','a keyboard and VoiceOver still have the step itself');
 }
});

test('nobody is left standing: the button comes back with time, in another room, and never leaves again after a care',()=>{
 const s=createState();s.elapsed=LESSON_SECONDS+1;assert.ok(!next(s).lesson);assert.equal(next(s).copy,translate('en','linaWish'));
 assert.ok(!next(createState(),'bedroom').lesson,'Lina is not here: the paper leads');
 const cared=createState();cared.cares=1;assert.ok(!next(cared).lesson);
 const later=createState();later.day=2;assert.ok(!next(later).lesson);
});

test('going into the kitchen gives the time again to touch her',()=>{
 const game=play(),s=game.live();game.dispatch()('camera');s.elapsed=LESSON_SECONDS-1;game.pick({roomTap:'kitchen'});
 s.elapsed=LESSON_SECONDS+5;assert.equal(next(s,'kitchen').lesson,'lina');
 s.elapsed=LESSON_SECONDS*2;assert.ok(!next(s,'kitchen').lesson);
 assert.equal(restore(JSON.stringify(s)).hints.lessonAt,undefined,'nothing of it is kept in a save');
});

test('the game opens in the kitchen: one touch on Lina pours her tea; from the whole house it first goes in',()=>{
 const near=play();assert.equal(near.host.dataset.focusRoom,'kitchen');
 near.pick({doll:'lina'});assert.equal(near.state().activities.active?.id,'tea');
 const far=play();far.dispatch()('camera');far.pick({doll:'lina'});
 assert.equal(far.host.dataset.focusRoom,'kitchen');assert.ok(!far.state().activities.active,'first she is seen');
 assert.ok(far.greeted().includes('lina'));
 far.pick({doll:'lina'});assert.equal(far.state().activities.active?.id,'tea');
});

const waves=(game,id)=>game.greeted().filter(x=>x===id).length;
test('while the paper waits, Lina waves by herself; not before, and once',()=>{
 const game=play();for(let t=1300;t<4000;t+=300)game.frame(t);assert.equal(waves(game,'lina'),0);
 game.live().elapsed=WAVE_SECONDS+.1;game.frame(5000);assert.equal(waves(game,'lina'),1);
 game.frame(5400);assert.equal(waves(game,'lina'),1,'once, not at every look');
 game.live().elapsed=LESSON_SECONDS+9;for(let t=5800;t<8000;t+=300)game.frame(t);assert.equal(waves(game,'lina'),1);
});

test('after the tea, with the whole house in view, the question asks for Noor\'s room; in it the button is there',()=>{
 for(const [lang,words] of [['en',/Touch Noor's room to go in\.$/],['ar',/انقر غرفة نور لتدخل إليها\.$/]]){
  const game=play(),s=game.live();s.cares=1;s.wishes.push('lina');s.elapsed=70;
  assert.ok(!next(s,'',lang).lesson,'not before the house is seen');
  game.dispatch()('camera');game.frame(2000);
  const paper=next(s,'',lang);assert.equal(paper.lesson,'noor');assert.match(paper.copy,words);
  assert.equal(paper.copy.match(/[?؟]/g).length,1,'one question still');assert.equal(paper.value,'prop:noor-bear');
  assert.ok(!next(s,'bedroom',lang).lesson,'inside, the paper leads to the bear');
  s.elapsed=70+WAVE_SECONDS+1;game.frame(2400);assert.equal(waves(game,'noor'),1);
  s.elapsed=70+LESSON_SECONDS+1;assert.ok(!next(s,'',lang).lesson,'the button is back');
 }
});

test('nothing on the first papers looks like a thing to press',()=>{
 const css=readFileSync(new URL('../src/quiet.css',import.meta.url),'utf8');
 assert.match(css,/\[data-lesson=lina\],\[data-lesson=noor\]\) :is\(#objective-action,\.clue-toggle\):not\(:focus-visible\)\{position:absolute;width:1px/);
});

// The line for the big goal, in the owner's approved words (2026-12-29). It promises traces, never the answer: that is
// behind the door, and in the app the door is bought.
test('the goal stands under the first whisper, then at the head of the page, and goes when all are heard',()=>{
 for(const lang of ['en','ar']){const line=translate(lang,'whispersGoal');
  const page=n=>{const s=createState();s.journal=SECRETS.slice(0,n);
   return journalMarkup(s,{t:k=>translate(lang,k),n:String,button})};
  assert.ok(!page(0).includes(line));assert.ok(!page(6).includes(line));
  assert.ok(page(1).indexOf(line)>page(1).indexOf('</article>'),'under the first');
  assert.ok(page(3).includes(line)&&page(3).indexOf(line)<page(3).indexOf('<article>'),'at the head');
 }
 assert.equal(translate('en','whispersGoal'),'Hear all six whispers: each holds a trace of whoever the fourth chair belongs to.');
 assert.equal(translate('ar','whispersGoal'),'اسمع الهمسات الستّ: في كلّ واحدة أثر من صاحب الكرسي الرابع.');
});
