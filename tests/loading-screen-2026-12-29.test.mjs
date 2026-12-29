// "Add a loading screen so the game doesn't look stuck" (owner, 29 December 2026). There was one, a still moon: nothing on
// it moved while the house was built. Now the house itself stands there and its rooms light up as the work goes on.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import './helpers/dolls.mjs';
import {countingChip,page} from './helpers/counting-chip.mjs';
import {createWorld} from '../src/render/world.js';
import {createState} from '../src/simulation.js';

const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),html=read('index.html'),css=read('src/loading.css');
test('the house stands on the loading page before any script, with a lamp for each room, and its pictures are light',()=>{
 const card=html.slice(html.indexOf('id="loading"'),html.indexOf('<noscript>'));
 const asked=[...card.matchAll(/<img[^>]*src="\.\/([^"]+)"/g)].map(m=>m[1]);
 assert.equal(asked.filter(f=>/house/.test(f)).length,1);assert.equal(asked.filter(f=>/lit/.test(f)).length,4);
 for(const f of new Set(asked)){assert.ok(existsSync(new URL('../public/'+f,import.meta.url)),f);
  assert.ok(statSync(new URL('../public/'+f,import.meta.url)).size<90000,f+' keeps the page waiting')}
 assert.ok(html.indexOf('id="loading"')<html.indexOf('src/main.js'));assert.doesNotMatch(card,/☾/);
 assert.match(card,/نفتح باب البيت الصغير…/);assert.match(card,/Opening the little house…/);
});
test('the room in hand glows by opacity alone, which goes on while the page itself stands still',()=>{
 const steps=css.match(/@keyframes loadingLamp\{(.*?\})\}/s)[1];
 assert.deepEqual([...new Set([...steps.matchAll(/([\w-]+):/g)].map(m=>m[1]))],['opacity']);
 assert.match(css,/prefers-reduced-motion:no-preference/);
 for(const n of [1,2,3]){assert.match(css,new RegExp(`\\[data-step="${n}"\\] \\.loading-lamp:nth-of-type\\(-n\\+${n}\\)`));}
});
test('a step only goes forward, and a page without the card is no trouble',async()=>{
 const card={dataset:{}},was=globalThis.document;let there=card;globalThis.document={querySelector:q=>q==='#loading'?there:null};
 try{const {loadingStep}=await import('../src/loading-step.js');
  loadingStep(2);assert.equal(card.dataset.step,'2');loadingStep(1);assert.equal(card.dataset.step,'2');
  loadingStep(3);assert.equal(card.dataset.step,'3');there=null;loadingStep(3);
 }finally{globalThis.document=was}
});
test('the page is given time to draw the card before the long work begins, and never waits for ever',async()=>{
 const {painted}=await import('../src/loading-step.js');let frames=0;
 await painted({frame:f=>{frames++;setTimeout(f,0)},pictures:[]});assert.equal(frames,2);
 const began=Date.now();await painted({frame(){},pictures:[{decode:()=>new Promise(()=>{})}],longest:50});
 assert.ok(Date.now()-began<1000);
 const gate=read('src/loading-gate.js'),main=read('src/main.js');
 assert.match(gate,/import '\.\/render\/doll-ready\.js'/);assert.match(gate,/loadingStep\(1\);\s*await painted\(/);
 assert.ok(main.indexOf("import './loading-gate.js'")<main.indexOf("from './render/world.js'"));
});
test('the world says once when its shaders are built, before Play is offered',t=>{
 page(t);const chip=countingChip(),state=createState(),said=[];
 const world=createWorld(chip.canvas(),{onPick(){},onError(){},onDrawing(){said.push('drawing')},onReady(){said.push('ready')}});
 for(let i=0;i<2000&&!said.includes('ready');i++)world.render(state,1/60,null);
 assert.deepEqual(said,['drawing','ready']);
});
test('on the iPhone the same dark house stands there from the first touch, where the page will draw it',()=>{
 const set='ios/BaitAlDumiah/Assets.xcassets/LaunchHouse.imageset/',app=read('ios/BaitAlDumiah/BaitAlDumiahApp.swift');
 assert.match(read('ios/BaitAlDumiah/Info.plist'),/<key>UIImageName<\/key>\s*<string>LaunchHouse<\/string>/);
 assert.match(app,/Image\("LaunchHouse"\)/);assert.match(app,/backgroundColor = \.clear/);
 for(const {idiom,scale,filename} of JSON.parse(read(set+'Contents.json')).images){
  const wide=readFileSync(new URL('../'+set+filename,import.meta.url)).readUInt32BE(16)/parseInt(scale,10);
  assert.ok(css.includes(idiom==='ipad'?`width:${wide}px`:`min(${wide}px,`),`${idiom} ${wide} points`)}
});
test('on a short, wide screen the house is smaller and higher, so that the words stay on it',()=>{
 const short=css.match(/@media\(max-height:599px\)\{([\s\S]*?\})\}/)?.[1];assert.ok(short);
 const [,top,wide]=short.match(/loading-house\{top:(\d+)%;width:min\(336px,94vw,(\d+)vh\)/).map(Number);
 const [,at,half,gap]=short.match(/loading-words\{top:calc\((\d+)% \+ ([\d.]+)vh \+ (\d+)px\)/).map(Number);
 assert.equal(at,top);assert.ok(half>=wide*892/1120/2,'the words begin under the house');
 for(const h of [360,390,430])assert.ok(h*(at+half)/100+gap+125<=h,`${h} high`);
});
