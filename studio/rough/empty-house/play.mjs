// Plays the empty house with a real finger, from the title to the next room, and photographs each step.
// Usage: node studio/rough/empty-house/play.mjs <build folder> <picture folder> <en|ar> [short]
import {createRequire} from 'node:module';import fs from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const studio=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../../..'),repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const {skipTo,loadMoments}=await import(studio+'/tools/skip-to.mjs'),{webkit}=createRequire(studio+'/tools/package.json')('playwright-core');
const [,,dist,out,lang='en',short]=process.argv;fs.mkdirSync(out,{recursive:true});const b=await webkit.launch();
const moment={...loadMoments(repo)['first-room'],act:'',until:'window.ownState&&window.ownState().began',settle:3000};
const r=await skipTo(b,repo,moment,{lang,dist,device:'iphone'}),p=r.page;let bad=0;
const ok=(t,v)=>{console.log((v?'ok   ':'FAIL ')+t);if(!v)bad++},st=()=>p.evaluate(()=>window.ownState()),wait=async ms=>{await r.clock.run(ms);await p.waitForTimeout(80)};
const shot=async n=>{await p.waitForTimeout(250);await p.screenshot({path:`${out}/${lang}-${n}.png`})};
const tap=async([x,y],ms=600)=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.up();await wait(ms)};
const drag=async([x,y],[X,Y],mid)=>{await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=10;i++){await p.mouse.move(x+(X-x)*i/10,y+(Y-y)*i/10);await wait(40)}if(mid){await wait(300);await shot(mid)}await p.mouse.up();await wait(700)};
let s=await st();ok('the kitchen is open and bare, 30 coins',s.focus==='kitchen'&&s.coins===30&&!Object.keys(s.own).length);console.log('   ',s.words);await shot('01-empty');if(short){await r.close();await b.close();process.exit()}
await tap(s.things.set.at);s=await st();ok('the tea set is too dear: '+s.words,s.coins===30&&!s.own.set);
await tap([s.lina.x,s.lina.y]);console.log('    Lina:',(await st()).words);await shot('02-lina');
await tap((await st()).things.oven.at,300);await shot('03-oven-flies');await wait(1500);s=await st();ok('the oven is bought: '+s.coins,s.own.oven&&s.coins===12);await shot('04-oven');console.log('   ',s.words);
await tap(s.things.oven.at,1200);await wait(2600);s=await st();ok('lit, Lina gave 10: '+s.coins+' '+s.words,s.lit&&s.coins===22);if(!s.lit){console.log(JSON.stringify(await p.evaluate(()=>window.ownLog)),JSON.stringify(s.things));await r.close();await b.close();process.exit(1)}await shot('05-lit');
await wait(2500);s=await st();ok('the first sign shows: '+s.found,s.found.length===1);
for(const id of ['moon','leaf']){s=await st();const o=s.things.oven.at,to=s.spots[id];await drag(o,[to[0],o[1]],id==='moon'&&'06-pushed');await wait(3200);s=await st();ok('pushed to the '+id+': '+s.found,s.found.includes(id))}await shot('07-signs');
await drag(s.things.oven.at,[s.spots.moon[0],s.things.oven.at[1]]);s=await st();
for(const id of ['star','leaf','cypress'])await tap((await st()).tiles[id],400);await wait(300);await shot('08-wrong');await wait(1500);s=await st();ok('a wrong three comes up again',s.wrong===1&&!s.down.length);const clearOf=s;
await tap(s.tiles.leaf,400);await tap(s.tiles.moon,400);s=await st();if(!s.down.includes('moon')||!s.down.includes('leaf'))console.log('    down',s.down);
const o=s.things.oven.at;await drag(o,[s.spots.leaf[0],o[1]]);await tap((await st()).tiles.baklava,900);await shot('09-coins-hop');await wait(2600);s=await st();ok('the tiles paid 20: '+s.coins,s.solved&&s.coins===42);
await drag((await st()).things.pot.at,(await st()).hob);await wait(1200);s=await st();ok('the teapot, dragged from the box to the oven: '+s.things.pot.on+' '+s.coins,s.own.pot&&s.things.pot.on==='oven'&&s.coins===32);
await tap((await st()).things.set.at,1800);s=await st();ok('the tea set is bought: '+s.coins,s.own.set&&s.coins===0);await wait(4500);s=await st();ok('it boils: '+s.words,s.boiling);await shot('10-all-three');
await drag(s.things.set.at,[s.things.set.at[0]-45,s.things.set.at[1]-6]);s=await st();ok('the table moved: '+s.things.set.x,s.things.set.x<-.7);await shot('11-table-moved');
const tea=async n=>{await tap((await st()).table,1500);ok('pouring '+n,(await st()).pouring);if(n===1)await shot('12-pour');
 for(let i=0;i<3;i++){const a=await p.evaluate(i=>{const a=window.ownApp.state.activities.active,q=window.ownApp.world.teaPositions?.()??[];const c=q.find(k=>k.key==='cup:'+i);return a?.cups[i]&&c?[c.x,c.y]:null},i);if(!a)continue;
  await p.mouse.move(...a);await p.mouse.down();for(let k=0;k<160;k++){await r.clock.run(50);if(await p.evaluate(i=>{const c=window.ownApp.state.activities.active?.cups[i];return !c||c.fill>=c.target-.02},i))break}await p.mouse.up();await wait(400)}
 const t=await p.evaluate(()=>{const c=(window.ownApp.world.teaPositions?.()??[]).find(k=>k.key==='tray');return c&&[c.x,c.y]});if(t)await tap(t,900);if(n===1)await shot('13-served');await wait(3600);if(n===1)await shot('14-she-drinks');await wait(5200);s=await st();ok(`tea ${n} paid: ${s.coins}`,s.teas===n)};
await tea(1);await wait(2500);s=await st();console.log('   ',s.focus||'whole house',s.words);await shot('15-house');
await tap(s.next,900);s=await st();ok('the next room says its price: '+s.words,!s.room);await shot('16-price');await tap(s.up,700);console.log('   ',(await st()).words);
await p.evaluate(()=>window.ownApp.dispatch('focus-room','kitchen'));await wait(2500);s=await st();console.log('   ',s.words);await tap(s.bowls.indigo,1700);s=await st();ok('the oven is indigo',s.colour==='indigo');await shot('17-indigo');
for(const [n,at] of [['window',s.window],['wall',s.wall],['dish',s.dish],['pot',s.things.pot.at],['floor',s.floor]]){const l=await p.evaluate(()=>window.ownLog.length);await tap(at,500);const g=await p.evaluate(l=>window.ownLog.slice(l).map(x=>x.slice(1).join(' ')).join(', '),l);ok('answers a touch, '+n+': '+g,Boolean(g))}
for(let k=2;(await st()).coins<40&&k<6;k++)await tea(k);await p.evaluate(()=>window.ownApp.dispatch('camera'));await wait(2500);await tap((await st()).next,2200);await wait(2500);s=await st();ok('the next room is open: '+s.words,s.room&&s.end);await shot('18-next-room');
console.log('errors',r.errors.length,r.errors.slice(0,3),'faults',bad);await r.close();await b.close();
