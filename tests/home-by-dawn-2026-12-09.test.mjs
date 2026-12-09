import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
import {strings} from '../src/i18n.js';
import {mischiefLines} from '../src/mischief-ui.js';
import {MISCHIEF_SPOTS,ROOMS} from '../src/content.js';
import {NIGHT_LIVED,DAWN_WARN} from '../src/sim-mischief.js';
import {probe,SEEDS} from '../tools/pressure-probe.mjs';

// 2026-12-09 (studio kit/PRESSURE.md): blind players saw about four minutes and never a loss, because the
// visitor came at minute two and a missed thing was lost only at the next nightfall, a day later. Now a new house
// opens at mid-morning, the thing must be home by dawn, the scene warns before dawn, and careless searching is heard.
const wait=(s,n)=>{for(let i=0;i<n;i++)sim.step(s,1)};
const fresh=()=>{const s=sim.createState();for(const d of s.dolls)d.comfort=50;return s};
const toClock=(s,c)=>wait(s,Math.ceil((c-s.clock+240)%240));
const floorOf=room=>ROOMS.find(r=>r.id===room).y;

test('the first threat comes inside the first 90 seconds of a new house',()=>{
 const s=fresh();let at=null;
 for(let t=1;t<=90&&at===null;t++){sim.step(s,1);if(s.events.some(e=>e.type==='mischief-take'))at=t}
 assert.ok(at!==null&&at<=90,`taken at ${at}`);
});

test('left alone, the first thing is lost at dawn: warned on the scene first, then named, and it costs',()=>{
 const s=fresh();const seen=[];
 for(let t=1;t<=240;t++){sim.step(s,1);for(const e of s.events.splice(0))seen.push({...e,t})}
 const take=seen.find(e=>e.type==='mischief-take'),warn=seen.find(e=>e.type==='mischief-dawn'),
  lost=seen.find(e=>e.type==='mischief-lost');
 assert.ok(take&&warn&&lost,'take, dawn warning and loss inside four minutes');
 assert.equal(lost.why,'dawn');assert.equal(warn.doll,lost.doll);
 assert.ok(lost.t-warn.t>=2,`warned ${lost.t-warn.t}s ahead`);
 assert.equal(seen.filter(e=>e.type==='mischief-dawn').length,1,'said once');
 const lines=mischiefLines(lost,k=>strings.en[k]??k);
 assert.equal(lines[0],strings.en['mischief-why-dawn'],'the cause comes first');
});

test('a hurried dawn after a short night loses nothing; a lived night hurried away still does',()=>{
 const s=fresh();toClock(s,121);assert.ok(sim.missing(s));
 wait(s,NIGHT_LIVED-20);sim.changeLight(s);wait(s,2);assert.ok(sim.missing(s),'the light control loses nothing');
 const l=fresh();toClock(l,121);wait(l,NIGHT_LIVED+5);sim.changeLight(l);wait(l,2);
 assert.equal(sim.missing(l),null);assert.equal(sim.goneItem(l),'teaspoon');
});

test('a panel or ritual open at dawn holds the loss until it closes',()=>{
 const s=fresh();toClock(s,121);toClock(s,239);s.activities.active={id:'tea'};wait(s,3);
 assert.ok(sim.missing(s),'not lost behind a ritual');assert.equal(s.mischief.due,true);
 s.activities.active=null;wait(s,1);assert.equal(sim.goneItem(s),'teaspoon');
});

test('careless searching is heard: the last allowed wrong nook warns, one more and the visitor carries it off',()=>{
 const s=fresh();toClock(s,121);const m=sim.missing(s);
 const wrong=MISCHIEF_SPOTS.filter(p=>p.id!==m.spot);
 const first=sim.search(s,wrong[0].id);assert.deepEqual([first.stirred,first.warn,first.lost],[true,true,undefined]);
 s.events.length=0;const second=sim.search(s,wrong[1].id);
 assert.deepEqual([second.lost,second.item],[true,'teaspoon']);
 const [lost]=s.events.filter(e=>e.type==='mischief-lost');assert.equal(lost.why,'stirred');
 assert.equal(sim.missing(s),null);
});

test('each allowance covers a clue reader at worst: room nights 2, floor 3, house 5 wrong nooks',()=>{
 for(const [scope,room] of [['room','kitchen'],['floor','kitchen'],['house','kitchen']]){
  const own=MISCHIEF_SPOTS.filter(p=>p.room===room).length,
   rooms=new Set(MISCHIEF_SPOTS.filter(p=>scope==='house'||floorOf(p.room)===floorOf(room)).map(p=>p.room)).size;
  const worst=scope==='room'?own-1:(rooms-1)+(own-1);
  assert.ok(sim.STIRS[scope]>=worst,`${scope}: allows ${sim.STIRS[scope]}, a reader may need ${worst}`);
 }
 assert.equal(sim.STIRS.first,1,'the glint needs none; one slip is forgiven');
});

test('the save keeps the dawn deadline and the stirs, and clamps junk',()=>{
 const s=fresh();toClock(s,121);sim.search(s,MISCHIEF_SPOTS.find(p=>p.id!==sim.missing(s).spot).id);
 toClock(s,239);s.activities.active={id:'tea'};wait(s,3);
 const back=sim.restore(JSON.stringify(s));
 assert.deepEqual([back.mischief.due,back.mischief.stirs],[true,1]);
 const junk=JSON.parse(JSON.stringify(s));Object.assign(junk.mischief,{due:'yes',stirs:-4,dawnWarned:1e9});
 const j=sim.restore(JSON.stringify(junk)).mischief;
 assert.deepEqual([j.due,j.stirs],[false,0]);assert.ok(j.dawnWarned<=back.day);
});

test('the dawn warning, the stir and the causes read in both languages, plainly',()=>{
 for(const lang of ['en','ar'])for(const k of ['mischief-stir','mischief-why-dawn','mischief-why-stirred',
  'mischief-dawn-lina','mischief-dawn-noor','mischief-dawn-sami']){
  const v=strings[lang][k];assert.ok(v,lang+' '+k);assert.doesNotMatch(v,/[!—]/,k);
 }
 assert.ok(DAWN_WARN<240&&240-DAWN_WARN>=2);
});

test('the pressure probe: idle loses the first stake, a clue reader keeps it, blind tapping mostly loses it',()=>{
 const run=p=>SEEDS.map(sd=>probe(p,sd));
 const idle=run('idle'),att=run('attentive'),spam=run('spam'),mean=rs=>rs.reduce((a,x)=>a+x.loss,0)/rs.length;
 assert.ok(idle.every(x=>x.firstStakeLost===true&&x.firstThreat<=90));
 assert.ok(att.every(x=>x.firstStakeLost===false));
 assert.ok(mean(idle)>=0.15*idle[0].holding);assert.ok(mean(spam)>=0.8*mean(idle),`spam ${mean(spam)}`);
 assert.ok(idle.flatMap(x=>x.warn).every(w=>w>=2));
});
