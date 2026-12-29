// The first night answers what is touched. Three of three buyers wanted to stop there on 28 December 2026
// (studio/sell/first-night-2026-12-28.md): the prints made Lina wave, the oven under the kettle only breathed, and
// «home again» waited six seconds behind the next errand, so the one who found the spoon never knew.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import './helpers/dolls.mjs';import * as T from 'three';import {textureCanvas} from './helpers/render-node.mjs';import * as sim from '../src/simulation.js';
import * as nightUi from '../src/mischief-ui.js';import {strings} from '../src/i18n.js';
import * as nightArt from '../src/render/mischief.js';import {installFeedback} from '../src/app-feedback.js';
import {storyObjective} from '../src/story-ui.js';import {createQuiet} from '../src/quiet-hud.js';import {houseCommands} from '../src/cmd-house.js';

const {installMischief,printsAnswer}=nightUi,{createMischief,WALK_SECONDS}=nightArt;
const node=()=>({dataset:{},style:{},setAttribute(){},append(){},addEventListener(){},isConnected:true,offsetWidth:200,offsetHeight:40,textContent:'',hidden:true});
globalThis.window??={innerWidth:393,innerHeight:852};
globalThis.document??={createElement:node,querySelector:()=>null};
const night=(nights=0)=>{const s=sim.createState();s.cares=3;s.elapsed=1000;s.story.chapter=3;s.mischief.nights=nights;
 s.clock=119;sim.changeLight(s);for(let i=0;i<100&&!s.mischief.item;i++)sim.step(s,.5);s.events=[];assert.ok(s.mischief.item);return s};
// The game round the search, with the next errand's paper open and news waiting: how it stood when the spoon was found.
function game(state){const heard=[],folds=[];
 const app={state,host:node(),noticeAt:1e9,dueNotice:()=>0,world:{mischiefFound(){},greet(){},mischiefPuff(){},project:()=>null,mischiefPoint:()=>null},
  audio:{effect:k=>heard.push(k)},save(){},told:[],answer(m){this.told.push(m)},ui:{t:k=>strings.en[k]??k,tick(){},paperSpeaking:()=>true,hushPaper(){},foldPaper:()=>folds.push(false),tellPaper:()=>folds.push(true)}};
 installMischief(app);return {app,heard,folds}}

test('a found thing is told in the next frame, before the next errand, and then the errand opens',()=>{
 const {app,folds}=game(night());let over=0;app.mischiefOver=()=>over++;assert.equal(app.mischief.search('kettle').found,true);
 app.mischief.tick(5000);assert.equal(app.mischief.line,strings.en['mischief-found-teaspoon']);assert.deepEqual(folds,[false]);assert.equal(over,0);
 app.mischief.tick(5000+9000);assert.equal(app.mischief.line,null);assert.deepEqual(folds,[false,true]);
 assert.equal(over,1);
 const quiet=createQuiet();quiet.set(0,false);quiet.tell(1);assert.equal(quiet.speaking(),true,'news waits until the errand is read');
});
test('the oven under the taught kettle says it is not there and sends the eye up, never names the thing, and costs nothing',()=>{
 const s=night(),{app}=game(s);app.mischief.search('oven');
 assert.deepEqual(app.told,[strings.en['mischief-not-oven']]);assert.equal(s.mischief.stirs,0);assert.equal(s.mischief.item,'teaspoon');
 assert.match(strings.ar['mischief-not-oven'],/الفرن/);assert.doesNotMatch(strings.ar['mischief-not-oven']+strings.en['mischief-not-oven'],/kettle|إبريق|غلاية|!/);
});
test('later nights keep their riddle: a near place that is wrong says no more than it did',()=>{
 const s=night(1),m=sim.missing(s);assert.equal(m.scope,'signs');const {app}=game(s);
 const near=sim.missing(s)&&[...['kettle','jars','oven','hearth','floor-lamp','portrait','yarn','books','spools','curtain','hatbox','quilt']].find(id=>id!==m.spot);
 app.mischief.search(near);app.mischief.tick(5000);assert.equal(app.mischief.line,strings.en['mischief-stir']);
});
test('a touch on the floor the first prints cross is about the prints; anywhere else the doll still waves',()=>{
 const s=night();assert.equal(printsAnswer(s,'kitchen'),true);assert.equal(printsAnswer(s,'studio'),false);
 assert.equal(printsAnswer(night(1),sim.missing(night(1)).room),false);assert.equal(printsAnswer(sim.createState(),'kitchen'),false);
 const did=[];houseCommands['follow-prints']({ui:{t:k=>k},world:{walkPrints:()=>did.push('walk')},audio:{effect:k=>did.push(k)}});assert.deepEqual(did,['walk','search-dust']);
 assert.match(readFileSync(new URL('../src/main.js',import.meta.url),'utf8'),/roomTouch&&printsAnswer\(app\.state,data\.roomTouch\)\)return dispatch\('follow-prints'\)/);
});
test('the prints are laid again one after another, whole steps, from the door to the stove, then all stay',t=>{textureCanvas(t);
 const s=night(),root=new T.Group(),m=createMischief(root);m.update(s,.05);
 const first=root.getObjectByName('visitor-first-trail'),laid=()=>{let n=0,all=0;first.traverse(o=>{if(!o.isMesh)return;
  const total=(o.geometry.index??o.geometry.attributes.position).count;all+=total;n+=Math.min(total,o.geometry.drawRange.count)});return n/all};
 assert.equal(laid(),1);m.walk();m.update(s,.05);const a=laid();for(let i=0;i<8;i++)m.update(s,.05);const b=laid();
 assert.ok(a<.25&&b>a&&b<1,`${a} ${b}`);for(let i=0;i<WALK_SECONDS*25;i++)m.update(s,.05);assert.equal(laid(),1);
});
test('a line that nothing needs you is not said while something is missing, and the visitor\'s pointer waits for the find',()=>{
 const said=[],app={state:night(),host:{querySelector:()=>null},session:{entered:false,save:()=>true},syncPause(){},physicalActivity:()=>false,
  audio:{effect(){}},ui:{t:k=>k,n:String,toast:m=>said.push(m),tick(){},hushPaper(){},paperSpeaking:()=>true}};
 installFeedback(app);const got=[];app.mischief={event:e=>got.push(e.type)};
 app.tellNews('calmDayOne');app.tellNews('firstNightHint');app.tellNews('other');
 app.announce({type:'mischief-take',item:'teaspoon',doll:'lina'});assert.deepEqual(app.notices,['other']);
 app.mischiefOver();assert.deepEqual(app.notices,['other','firstNightHint']);assert.equal(app.mischiefOver,null);
});
test('in the order the game itself tells them, the first night never points away from the search',()=>{
 const said=[],s=sim.createState();s.cares=3;s.elapsed=1000;s.story.chapter=3;s.clock=119;sim.changeLight(s);s.dayTime=60;s.events=[]; // an evening after a whole day
 const app={state:s,host:{querySelector:()=>null},session:{entered:false,save:()=>true},syncPause(){},physicalActivity:()=>false,
  audio:{effect(){}},ui:{t:k=>k,n:String,toast:m=>said.push(m),tick(){},hushPaper(){},paperSpeaking:()=>false}};
 installFeedback(app);app.mischief={event(){},line:null};
 for(let i=0;i<100;i++){sim.step(s,.5);const told=s.events.splice(0);told.forEach(e=>app.announce(e));app.showNotice(1e12+i*1e4)}
 assert.ok(s.mischief.item);assert.ok(!said.includes('firstNightHint'),said.join());
 s.mischief.item='';app.mischiefOver();for(let i=0;i<5;i++)app.showNotice(1e13+i*1e4);assert.ok(said.includes('firstNightHint'),'said after the find');
});
test('the card names a thing inside its sentence with a small letter',()=>{
 const s=sim.createState();s.story.chapter=2;s.story.step=0;const t=k=>strings.en[k]??k;
 const {label}=storyObjective(s,t,'kitchen');assert.match(label,/little water basin/);assert.doesNotMatch(label,/ The /);
});
test('the first night teaches the hand the later nights use: one floury handprint, on the place the prints stop under',()=>{
 const taught=sim.missing(night());assert.deepEqual(nightArt.markedPlaces(taught),['kettle']);
 const later=sim.missing(night(1));assert.equal(nightArt.markedPlaces(later).length,3,'later nights still show where, never which');
});
