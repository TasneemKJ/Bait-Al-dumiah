// The house waits for the lamp, and the lines say «انقر المصباح». Until today the thing to touch was a moon in a tile that
// hid itself while the house was at rest. The lamp is now the pair of lanterns in the garden, and the time card carries a lantern.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {lanternGlow} from '../src/render/visual-policy.js';import {icon} from '../src/icons.js';
import {createState} from '../src/sim-state.js';import {houseWaits} from '../src/sim-queries.js';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('the lanterns are dark by day, lit at night, and breathe only while the house waits',()=>{
 assert.equal(lanternGlow(0,false,3,false),0);assert.ok(lanternGlow(1,false,3,false)>1.2);
 assert.equal(lanternGlow(1,false,3,false),lanternGlow(1,false,4.1,false),'no flicker for its own sake');
 const seen=[];for(let t=0;t<6;t+=.1)seen.push(lanternGlow(0,true,t,false));
 assert.ok(Math.max(...seen)-Math.min(...seen)>.8,'it breathes');assert.ok(Math.min(...seen)>.3,'it never goes out');
 for(let i=1;i<seen.length;i++)assert.ok(Math.abs(seen[i]-seen[i-1])<.25,'a breath, not a blink');
});
test('reduced motion holds a waiting lantern steady and lit',()=>{
 assert.equal(lanternGlow(0,true,1,true),lanternGlow(0,true,2.3,true));assert.ok(lanternGlow(0,true,1,true)>1);
});
test('both garden lanterns are touched like the button: the same command, an exact touch only',()=>{
 assert.match(read('src/main.js'),/data\.lampTap\)return dispatch\('light'\)/);
 const p=read('src/render/world-pointers.js');assert.match(p,/lanterns\?\.targets/);
 assert.doesNotMatch(p.match(/nearestTarget\(targets[^;]*;/)[0],/lantern/,'a near miss never ends the day');
 const g=read('src/render/ornaments.js');assert.match(g,/lampTap:true/);
});
test('the time card shows a lantern, says when it waits, and does not hide then',()=>{
 assert.notEqual(icon('lantern'),icon('spark'),'the icon exists');const h=read('src/hud-sync.js');
 assert.match(h,/icon\('lantern'\)/);assert.match(h,/dataset\.waits/);assert.match(h,/view\.counters\|\|houseWaits\(s\)/);
 const css=read('src/visual-upgrade.css');assert.match(css,/#light-button\[data-waits=true\]/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{[^}]*#light-button/);assert.match(css,/\.reduced-motion #light-button/);
});
test('a new house does not wait in the morning',()=>assert.equal(houseWaits(createState()),false));
test('what is in the hand is drawn as itself: three spools in their three colours, a key, an ewer',async()=>{
 const {STORY_ITEMS}=await import('../src/content.js');const {THREAD_COLORS}=await import('../src/render/thread-props.js');
 for(const [name,hex] of Object.entries(THREAD_COLORS)){
  const svg=icon(STORY_ITEMS.find(i=>i.id===name+'-thread').icon);assert.ok(svg.includes('#'+hex.toString(16)),name)}
 for(const id of ['brass-key','water-ewer'])assert.notEqual(icon(STORY_ITEMS.find(i=>i.id===id).icon),icon('spark'),id);
 assert.notEqual(STORY_ITEMS.find(i=>i.id==='water-ewer').icon,'tea');
});
test('the card never says morning while the evening waits',()=>
 assert.match(read('src/hud-sync.js'),/isNight\(s\)\?'evening':houseWaits\(s\)\?'duskLight':'morning'/));
