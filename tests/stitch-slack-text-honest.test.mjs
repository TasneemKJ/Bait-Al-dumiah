// 2026-12-09, blind runs D2 and D3: "Loose thread" stayed on screen after the seam was sewn, and the repair line still
// said the spool unpicks the section, though since 2026-12-08 a slack thread is rethreaded at the last good stitch and
// keeps the work. A sewn seam says it is sewn; the repair line says what the spool really does.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,beginActivity,stitchStatus} from '../src/simulation.js';
import {stitchView} from '../src/stitch-view.js';
import {translate} from '../src/i18n.js';

test('a fully sewn seam never reads as a loose thread',()=>{
 for(const locale of ['en','ar']){
  const s=createState();s.settings.locale=locale;beginActivity(s,'stitch');const st=stitchStatus(s);
  st.section=st.completedSections=st.sections.length;st.loose=true;
  assert.equal(stitchView(s,st).status,translate(locale,'stitchReadyStatus'),locale);
 }
});
test('the repair line promises the rethread, not an unpick',()=>{
 for(const key of ['stitchRepairInstructions','stitchRepairKeyboard','stitchRepairShort']){
  assert.doesNotMatch(translate('en',key),/unpick/i,key);
  assert.doesNotMatch(translate('ar',key),/تفكّ|يفكّ|فكّ/,key);
 }
});
