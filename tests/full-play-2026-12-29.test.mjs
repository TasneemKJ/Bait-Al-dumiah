// Two new players played the whole game (studio/play/evidence/2026-12-29-full-play/every-moment.md). What each test holds
// was met by one or both of them; T and S are the teacher's and the student's moments there.
import test from 'node:test';import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';import {createState} from '../src/sim-state.js';
import {DOLLS} from '../src/content.js';import {translate} from '../src/i18n.js';
import {installFeedback} from '../src/app-feedback.js';import {houseCommands} from '../src/cmd-house.js';
import {lampNext} from '../src/hud-sync.js';

const told=(s,locale='ar')=>{const shown=[],app={state:s,session:{entered:true},audio:{effect(){}},host:{querySelector:()=>null},
  physicalActivity:()=>false,ui:{t:id=>translate(locale,id),n:String,toast:m=>shown.push(m)}};
 installFeedback(app);app.noticeAt=Infinity;return {app,shown,next(){app.noticeAt=0;app.showNotice(1e9)}}};
const finished=s=>{s.story.chapter=3;s.story.lastActionAt=-1e3;s.cares=5;s.hints.calm=s.hints.evening=true;return s};

test('S27: no line said for a care holds a brace, whoever is cared for and whatever is done',()=>{
 for(const locale of ['ar','en'])for(const d of DOLLS)for(const action of ['tea','rest','play','soothe']){
  const s=finished(createState()),said=[];s.buttons=99;s.elapsed=99;s.wishes=['lina'];s.unease=60;s.dolls.forEach(x=>{x.hunger=x.energy=x.comfort=20});
  houseCommands.care({state:s,say:m=>said.push(m),answer:m=>said.push(m),save(){},audio:{effect(){}},world:null,host:{dataset:{}},roomViews:{update(){}},dispatch(){},
   ui:{close(){},tick(){},t:id=>translate(locale,id),n:String}},{id:d.id,action});
  assert.doesNotMatch(said.join(' '),/[{}]/,`${locale} ${d.id} ${action}`)}
});
test('T16 S19: news that is no longer true is dropped, not told late',()=>{
 const s=finished(createState()),{app,shown,next}=told(s),t=app.ui.t;
 app.announce({type:'calm'});app.announce({type:'evening-waits'});app.announce({type:'full-house',streak:1});
 s.clock=130;for(let i=0;i<4;i++)next();
 assert.deepEqual(shown,[],'the day is over: '+shown.join(' / '));
 app.noticeAt=Infinity;app.announce({type:'first-night'});s.clock=2;s.day=2;for(let i=0;i<3;i++)next();
 assert.ok(!shown.includes(t('firstNightHint')),'no night line in the morning');
});
test('S15: while a thing is searched for at night, other news waits',()=>{
 const s=finished(createState()),{app,shown,next}=told(s);s.day=2;s.clock=125;
 s.mischief.item='teaspoon';s.mischief.spot='oven';assert.ok(sim.missing(s));
 app.announce({type:'milestone',id:'first-care'});next();assert.deepEqual(shown,[]);
 s.mischief.item='';next();assert.equal(shown.length,1,'told after the search');
});
test('T15 T27 S24: when the day can end, or the night, the lantern stays on the house',()=>{
 const s=finished(createState());s.clock=40;s.wishes=DOLLS.map(d=>d.id);
 assert.equal(lampNext(s),true,'every wish is answered');
 s.wishes=['lina'];assert.equal(lampNext(s),false,'a wish is open');
 s.wishes=DOLLS.map(d=>d.id);s.story.chapter=1;assert.equal(lampNext(s),false,'the first story is open');
 finished(s);s.clock=130;s.lastSecretDay=s.day;assert.equal(lampNext(s),true,'the night has nothing more');
 s.lastSecretDay=0;assert.equal(lampNext(s),false,'the visitor waits');
 s.lastSecretDay=s.day;s.mischief.item='teaspoon';s.mischief.spot='oven';assert.equal(lampNext(s),false,'a thing is missing');
});
const night=(day,extra={})=>{const s=finished(createState());s.day=day;s.clock=121;s.dayTime=90;s.elapsed=1000*day;Object.assign(s.mischief,extra);return s};
test('T26: the thing never hides twice running in one place, and the last place is kept in the save',()=>{
 let last='';const s=finished(createState());
 for(let n=1;n<200;n++)if(n%3){Object.assign(s,{day:n,clock:121,dayTime:90});s.elapsed=1000*n;s.lastActionAt=0;s.events=[];
  Object.assign(s.mischief,{item:'',spot:'',due:false});for(let i=0;i<40&&!s.mischief.item;i++)sim.step(s,.5);
  assert.ok(s.mischief.item,'night '+n);assert.notEqual(s.mischief.spot,last,'night '+n);last=s.mischief.spot}
 assert.equal(sim.restore(JSON.stringify(s)).mischief.lastSpot,last);
 assert.equal(sim.restore(JSON.stringify({...s,mischief:{...s.mischief,lastSpot:'<b>'}})).mischief.lastSpot,'');
});
test('T24 S25: one task a night: the music boxes wait while a thing is searched for, and never blame a night they had no part in',()=>{
 const s=night(3,{item:'ribbon',spot:'yarn',nights:2,takenDay:3,takenAt:2990,lastDay:3}),seen=[];
 const run=n=>{for(let i=0;i<n;i++){sim.step(s,.5);seen.push(...s.events.splice(0).map(e=>e.type))}};
 run(20);assert.ok(!seen.some(e=>e.startsWith('musicbox')),seen.join());
 s.mischief.item='';run(4);assert.ok(seen.includes('musicbox-dusk'),'after the find, before midnight');
 const late=night(3,{item:'ribbon',spot:'yarn',nights:2,takenDay:3,takenAt:2990,lastDay:3});late.events=[];
 for(let i=0;i<110;i++)sim.step(late,.5);late.mischief.item='';for(let i=0;i<4;i++)sim.step(late,.5);
 assert.ok(!late.events.some(e=>e.type.startsWith('musicbox')),'midnight has passed');
});
test('T24: three silent boxes are one line, and it is not told the next morning',()=>{
 const s=night(3),{app,shown,next}=told(s);app.announce({type:'musicbox-midnight',danced:[],stilled:['lina','noor','sami']});
 for(let i=0;i<4;i++)next();assert.equal(shown.length,1,shown.join(' / '));
 app.noticeAt=Infinity;app.announce({type:'musicbox-midnight',danced:['lina'],stilled:['noor','sami']});s.clock=1;s.day=4;const n=shown.length;
 for(let i=0;i<4;i++)next();assert.equal(shown.length,n);
});
test('T25 S26: a line about the search never lies over a thing that is looked at close',async()=>{
 const {readFileSync}=await import('node:fs'),src=readFileSync(new URL('../src/mischief-ui.js',import.meta.url),'utf8');
 assert.match(src,/storyUI\?\.selected/);
});
test('T25: the words say what the two signs mean, what ends the night, and which lamp',()=>{
 const ar=k=>translate('ar',k),en=k=>translate('en',k);
 assert.match(ar('mischief-where-signs'),/بعلوّ النجمة/);assert.match(en('mischief-where-signs'),/as far up as the star/);
 for(const d of DOLLS){assert.match(ar('mischief-dawn-'+d.id),/القنديل/);assert.match(en('mischief-dawn-'+d.id),/lantern/)}
 for(const k of ['eveningWaits','lampAsk']){assert.match(ar(k),/القنديل/);assert.match(en(k),/lantern/)}
});
test('T18: the place the whispers are kept has one name',async()=>{
 const {strings}=await import('../src/i18n.js');
 for(const [k,v] of Object.entries(strings.ar))if(typeof v==='string'&&!k.startsWith('gift-'))assert.doesNotMatch(v,/الدفتر|دفتر الهمسات|محطّة/,k);
});
test('S13 T13 T20: a wish answered from the card is seen: the view goes to her while she does it, then home',()=>{
 const s=finished(createState()),went=[];s.buttons=99;s.elapsed=50;s.wishes=['lina'];s.unease=60;
 const app={state:s,say(){},answer(){},save(){},audio:{effect(){}},world:{},host:{dataset:{}},ui:{close(){},tick(){},t:k=>k,n:String},dispatch:(...a)=>went.push(a.join(' '))};
 app.seeHer=id=>went.push('see '+id);
 houseCommands.care(app,{id:'noor',action:sim.wishFor(s,'noor')});assert.deepEqual(went,['see noor']);
 s.elapsed+=5;houseCommands.care(app,{id:'noor',action:'play'});assert.equal(went.length,1,'an extra care moves nothing');
});
test('T23 S17: a renovation says what came and where, and it is set down in view',async t=>{
 const {textureCanvas}=await import('./helpers/render-node.mjs');textureCanvas(t);
 const {RESTORED}=await import('../src/content.js'),{arrangements,createRestoration}=await import('../src/render/restoration.js'),T=await import('three');
 for(const [room,items] of Object.entries(arrangements))assert.deepEqual(RESTORED[room],items.map(i=>i[0]));
 for(const l of ['ar','en'])for(const [room,items] of Object.entries(RESTORED))for(const i of items){assert.notEqual(translate(l,i),i);assert.notEqual(translate(l,room),room)}
 const s=createState(),view=createRestoration(new T.Group()),g=view.root.getObjectByName('restoration-kitchen-1');
 view.update(s,0,.016);assert.equal(g.visible,false);s.restoration.kitchen=1;
 view.update(s,0,.016);assert.equal(g.visible,false,'the view arrives first');
 let high=0;for(let i=0;i<200;i++){view.update(s,0,.016);if(g.visible)high=Math.max(high,g.position.y-0)}
 assert.ok(g.visible);const rest=createRestoration(new T.Group());rest.update(s,0,.016);const at=rest.root.getObjectByName('restoration-kitchen-1');
 assert.equal(at.visible,true,'an old house opens as it was');assert.ok(Math.abs(at.position.y-g.position.y)<1e-6);assert.ok(high>at.position.y+.1,'it comes down to its place');
});
test('S23: a pull while the moon song plays is answered on the strip, and only then',async()=>{
 const {renderChimeStrip}=await import('../src/chime-view.js'),part=()=>({textContent:'',setAttribute(){},querySelector:()=>({textContent:''})});
 const parts=Object.fromEntries(['title','progress','instructions','short','status','exit','readout','demo'].map(k=>[k,part()]));
 const s=createState();sim.beginActivity(s,'lullaby');const o={t:k=>k,n:String,input:'pointer',selection:0};
 assert.notEqual(renderChimeStrip(parts,sim.chimeStatus(s),o).status,'chimeListening');
 assert.equal(renderChimeStrip(parts,sim.chimeStatus(s),{...o,early:true}).status,'chimeListening');
 s.activities.active.phase='echo';assert.notEqual(renderChimeStrip(parts,sim.chimeStatus(s),{...o,early:true}).status,'chimeListening');
});
test('T22: the song\'s own notes swing their charm, the same note twice swings twice',async()=>{
 const {createMoonChimes}=await import('../src/render/moon-chimes.js'),T=await import('three'),{textureCanvas}=await import('./helpers/render-node.mjs');
 textureCanvas({after(){}});const v=createMoonChimes(new T.Group()),s=createState();sim.beginActivity(s,'lullaby');const a=s.activities.active;a.pattern=[2,2,1];
 const charm=v.root.getObjectByName('chime-grab-2').parent,swing=at=>{a.listenTime=at;v.update(s);return Math.abs(charm.rotation.z)};
 assert.ok(swing(.35+.08)>.02);assert.ok(swing(.35+.7)<.001,'rest between');assert.ok(swing(.35+.8+.08)>.02);
});
test('T11: a ready table is served by a tap on a cup as well as on the tray',async()=>{
 const {readFileSync}=await import('node:fs'),src=readFileSync(new URL('../src/tea-input-bindings.js',import.meta.url),'utf8');
 assert.match(src,/tea\.ready&&!poured\)invoke\('tea-serve'\)/);
});
test('what a care or a renovation says is the answer to the touch: it goes before waiting news',()=>{
 const s=finished(createState()),order=[];s.elapsed=50;s.dolls.forEach(d=>{d.comfort=20});
 houseCommands.care({state:s,say:()=>order.push('say'),answer:()=>order.push('answer'),save(){},audio:{effect(){}},world:null,
  host:{dataset:{}},ui:{close(){},tick(){},t:k=>k}},{id:'noor',action:'soothe'});assert.deepEqual(order,['answer']);
});
test('T14: what stands aside for a room\'s picture comes back as it was, even when it is named twice',async()=>{
 const {standAside}=await import('../src/render/reflection-probe.js'),marks={visible:true},ghost={visible:false};
 const back=standAside([marks,ghost,marks,undefined]);assert.equal(marks.visible,false);back();
 assert.equal(marks.visible,true,'the lit spots for a keepsake');assert.equal(ghost.visible,false);
});
