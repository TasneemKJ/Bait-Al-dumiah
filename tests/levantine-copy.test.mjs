import test from 'node:test';
import assert from 'node:assert/strict';
import {strings, translate, number} from '../src/i18n.js';
import {createState, restore} from '../src/simulation.js';

test('Arabic is plain fusha: the language is named العربية and resident wishes carry no dialect verbs', () => {
  assert.equal(strings.ar.languageArabic, 'العربية');
  assert.match(strings.ar.linaWish, /تشتهي/);
  assert.match(strings.ar.noorWish, /تريد/);
  assert.match(strings.ar.samiWish, /يريد/);
  for (const [key, value] of Object.entries(strings.ar)) {
    assert.doesNotMatch(value, /(^|[\s«(])(شو|هيك|مش|ليش|هلّق|هلق|لسّا|لسا|كمان|شوي|بكرا|مبارح|عم|رح|بدّ?[هوين]ا?)(?=$|[\s.,،؛:!؟»)])/, key);
  }
  assert.equal(strings.ar.household, 'أهل البيت');
});
test('all six whispers use authored fusha stories and preserve mystery rather than dismissing it', () => {
  for (const key of ['music-box','small-footsteps','portrait','jasmine','tea-for-four','welcome-home']) {
    assert.ok(strings.ar[key+'Text'].length > 80, key);
  }
  assert.match(strings.ar['welcome-homeText'], /الدقّات/);
  assert.match(strings.en['welcome-homeText'], /knock/);
  assert.doesNotMatch(strings.en['welcome-homeText'], /never haunted/);
});
test('care copy says the kindness in words, not in points, and existing Arabic saves keep their locale', () => {
  const state=createState();state.settings.locale='ar';
  const saved=restore(JSON.stringify(state));
  assert.equal(saved.settings.locale,'ar');
  assert.equal(translate(saved.settings.locale,'household'),'أهل البيت');
  assert.equal(strings.ar.teaEffect,'كوب دافئ');assert.equal(strings.ar.sootheEffect,'هدّئ البيت');
  assert.equal(number('ar',38),'٣٨');
});
