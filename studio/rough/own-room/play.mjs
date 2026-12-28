// Plays the furnishing test with a real finger from a saved start and photographs each step.
// Usage: node studio/rough/own-room/play.mjs <build folder> <picture folder> <en|ar> [night]
import {createRequire} from 'node:module';import fs from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const studio=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../../..'),repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const {skipTo,loadMoments}=await import(studio+'/tools/skip-to.mjs'),{webkit}=createRequire(studio+'/tools/package.json')('playwright-core');
const [,,dist,out,lang='en',night]=process.argv;fs.mkdirSync(out,{recursive:true});const b=await webkit.launch(),name=lang+(night?'-night':'');
const r=await skipTo(b,repo,{...loadMoments(repo)['first-room']},{lang,dist,device:'iphone'}),p=r.page;let bad=0;
const ok=(t,v)=>{console.log((v?'ok   ':'FAIL ')+t);if(!v)bad++},st=()=>p.evaluate(()=>window.ownState()),wait=async ms=>{await r.clock.run(ms);await p.waitForTimeout(120)};
const shot=async n=>{await p.waitForTimeout(250);await p.screenshot({path:`${out}/${name}-${n}.png`})};
const tap=async([x,y])=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.up();await wait(500)};
const drag=async([x,y],[X,Y],mid)=>{await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=10;i++){await p.mouse.move(x+(X-x)*i/10,y+(Y-y)*i/10);await wait(40)}if(mid){await wait(300);await shot(mid)}await p.mouse.up();await wait(700)};
await wait(3000);for(let i=0;i<4;i++){const open=await p.evaluate(()=>{const e=[...document.querySelectorAll('[data-action="home-play"],[data-action="home-start"]')].find(x=>x.offsetParent);e?.click();return Boolean(window.ownApp.session?.entered&&!e)});await wait(2500);if(open)break}
if(night)await p.evaluate(()=>{const s=window.ownApp.state;s.clock=s.dayTime=230});
await p.evaluate(()=>window.ownApp.dispatch('focus-room','parlor'));await wait(4000);await shot('0-room');let s=await st();console.log(JSON.stringify(s.things),JSON.stringify(s.bowls));
ok('inside the room',s.inside);
await tap(s.bowls.sage);s=await st();ok('the bowl is taken: '+s.dip,s.dip==='sage');await shot('1-dipped');
await tap(s.spots.wall);await shot('2-spreading');await wait(1200);await shot('3-spreading');await wait(4000);s=await st();ok('the wall is sage',s.wall==='#adb69c');await shot('4-wall');
await tap(s.bowls.indigo);await tap((await st()).spots.rug);await wait(5000);s=await st();ok('the rug is indigo',s.rug==='#3f5069');await shot('5-rug');
await tap(s.spots.sofaBack);await wait(300);await shot('6-on-furniture');await tap((await st()).bowls.indigo);s=await st();ok('the bowl is put down',s.dip===null);console.log(await p.evaluate(()=>{const e=document.querySelector('.own'),r=e.getBoundingClientRect();return [e.hidden,e.textContent,getComputedStyle(e).cssText.length,r.x,r.y,r.width,r.height,getComputedStyle(e).opacity,getComputedStyle(e).display].join(' | ')}));
const go=async(id,place,want,n)=>{s=await st();const to=s.spots[place];await drag(s.things[id].at,[to[0],to[1]+46-14],n&&n+'-held');s=await st();ok(`${id} to ${place}: ${s.things[id].top} ${s.things[id].x} ${s.things[id].z}`,s.things[id].top===want);if(n)await shot(n)};
await go('radio','mantel','mantel','7-radio-mantel');await go('plant','table','table','8-plant-table');await go('lamp','front','floor','9-lamp-front');
await go('plant','sofa','sofa');{const to=(await st()).spots.sofa;await drag((await st()).things.radio.at,[to[0],to[1]+32]);ok('a full sofa takes no second thing',(await st()).things.radio.top!=='sofa')};await go('lamp','floorLeft','floor');
s=await st();const a=[s.things.radio,s.things.plant];ok('two things on one seat stand apart',Math.hypot(a[0].x-a[1].x,a[0].z-a[1].z)>.35);
await tap(s.things.lamp.at);s=await st();ok('the lamp is out',!s.lit);await wait(600);await shot('11-lamp-out');await tap(s.things.lamp.at);ok('and lit',(await st()).lit);
await tap((await st()).things.radio.at);await wait(400);
for(const id of ['lamp','plant','radio'])for(const to of [[60,520],[330,690],[200,600],[20,690],[380,560]]){s=await st();await drag(s.things[id].at,to);s=await st();const t=s.things[id];
 ok(`${id} let go at ${to}: ${t.top} ${t.x} ${t.z}`,Number.isFinite(t.x)&&Math.abs(t.x)<2.3&&(t.top!=='floor'||!(t.x>-.4&&t.x<.7&&t.z>.09&&t.z<.81)))}
await shot('12-after-many');console.log(JSON.stringify(await p.evaluate(()=>window.ownLog)).slice(0,900));console.log('errors',r.errors.length,'faults',bad);await r.close();await b.close();
