// "Analyze it", then "Yes" (owner, 29 December 2026): the grain over the whole game goes, a phone keeps the full sharpness of
// its screen however slow it is, and Settings says how fast the pictures come, measured in play.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {detail,pixelGovernor} from '../src/render/visual-policy.js';
import {createSpeedLog} from '../src/speed-log.js';
import {settingsMarkup} from '../src/panels-ui.js';
import {button} from '../src/shell-markup.js';
import {createState} from '../src/simulation.js';
import {translate,number} from '../src/i18n.js';

const read=f=>readFileSync(new URL(`../src/${f}`,import.meta.url),'utf8');
test('no grain lies over the game, only the soft shade at the edge',()=>{
 const rule=read('visual-upgrade.css').match(/#app::after\{[^}]*\}/)[0];
 assert.doesNotMatch(rule,/feTurbulence|url\(/);assert.match(rule,/radial-gradient\(ellipse at 50% 46%,transparent 58%,#4a32301f 100%\)/);
});
test('a phone draws every dot of its screen however slow, held at 30 or not, and whatever it kept before',()=>{
 for(const [w,h,dpr] of [[390,844,3],[844,390,3],[375,667,2]])for(const dt of [1/60,.026,1/30,.045,.09])for(const start of [null,1.5,2]){
  const {floor,pixelRatio}=detail(w,h,'auto',dpr),g=pixelGovernor({floor,start});let low=9;
  for(let t=0;t<240;t+=dt)low=Math.min(low,g.ratio(pixelRatio,g.resting()?1/60:dt));
  assert.equal(low,dpr,`${w}x${h} at ${dt}s from ${start}`);
 }
 assert.ok(detail(390,844,'low',3).pixelRatio<2,'the player\'s own Low stays');
});
test('the speed is that of the last ten seconds of play, and says nothing before there is enough',()=>{
 const log=createSpeedLog();for(let i=0;i<50;i++)log.add(20,5);assert.equal(log.read(),null);
 for(let i=0;i<2000;i++)log.add(100,50);for(let s=0,i=0;s<11000;i++){const ms=i%10?20:40;log.add(ms,8);s+=ms}
 const {fps,...ms}=log.read();assert.deepEqual(ms,{typical:20,slow:40,work:8});assert.ok(Math.abs(fps-45.45)<1,`${fps}`);
 log.add(NaN,1);log.add(5000,1);assert.equal(log.read().slow,40,'a phone that was put away is no slow picture');
});
test('Settings shows it in both languages, and nothing where nothing was measured',()=>{
 for(const locale of ['ar','en']){
  const s=createState();s.settings.locale=locale;const c={t:k=>translate(locale,k),n:v=>number(locale,v),button,resetConfirm:false};
  const html=settingsMarkup(s,{...c,speed:()=>({fps:42,typical:24,slow:38,work:11,sharp:1.25/3})});
  for(const v of [42,24,38,11,42])assert.ok(html.includes(number(locale,v)),`${locale} ${v}`);assert.doesNotMatch(html,/\{\w+\}|undefined|NaN/);
  assert.doesNotMatch(settingsMarkup(s,c),/speed-now/);
  assert.match(settingsMarkup(s,{...c,speed:()=>({sharp:1})}),/speed-now/);
  assert.ok(!settingsMarkup(s,{...c,speed:()=>({sharp:1})}).includes(number(locale,100)),'no sharpness before it is measured');
 }
});
test('another picture quality begins the measure anew, before the sheet is drawn again',()=>{
 const log=createSpeedLog();for(let i=0;i<100;i++)log.add(20,5);log.clear();assert.equal(log.read(),null);
 for(let i=0;i<100;i++)log.add(10,5);assert.equal(log.read().fps,100);
 assert.match(read('cmd-home.js'),/app\.state\.settings\.quality=value\.value;\s*app\.speed\?\.clear\(\)/);
});
test('Low Power Mode twice in one sitting is asked about twice, and the soft background stays; a slow phone is asked once',()=>{
 const play=(g,dt,s)=>{let asks=0,was=false;for(let t=0;t<s;t+=dt){g.ratio(3,dt);if(g.resting()&&!was)asks++;was=g.resting()}return asks};
 const g=pixelGovernor({floor:3});play(g,1/60,10);
 for(let i=0;i<3;i++){assert.equal(play(g,1/30,60),1);play(g,1/60,30)}assert.equal(g.spent(),false);
 const s=pixelGovernor({floor:3});let asks=0,was=false;
 for(let t=0;t<120;t+=.04){s.ratio(3,s.resting()?1/60:.04);if(s.resting()&&!was)asks++;was=s.resting()}
 assert.equal(asks,1);assert.equal(s.spent(),true);
});
test('only play is measured: not the start, not an open sheet, not a pause',()=>{
 const loop=read('app-loop.js');assert.match(loop,/if\(app\.world&&!app\.world\.warming&&!app\.ui\.panel&&!app\.state\.paused\)app\.speed\.add\(/);
});
