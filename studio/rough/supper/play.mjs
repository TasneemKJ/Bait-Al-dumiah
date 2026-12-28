// Plays the rough chapter from a new save with a real finger, wrong first and then right, and photographs each step.
// Usage: node studio/rough/supper/play.mjs <build folder> <picture folder> <en|ar>
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
const {webkit}=createRequire('/Users/tasnimkhaled/Projects/tas-games-studio/tools/package.json')('playwright-core');
const [,,dir,out,lang='en']=process.argv;fs.mkdirSync(out,{recursive:true});
const type={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.json':'application/json','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];fs.readFile(path.join(dir,u==='/'?'index.html':decodeURIComponent(u)),(e,b)=>{
 r.writeHead(e?404:200,{'content-type':type[path.extname(u)]??(u==='/'?'text/html':'application/octet-stream')});r.end(b)})});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const b=await webkit.launch(),c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,locale:lang}),p=await c.newPage();
let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
const shot=async n=>{await p.screenshot({path:`${out}/${lang}-${n}.png`})},wait=ms=>p.waitForTimeout(ms),st=()=>p.evaluate(()=>window.supperState?.());
await p.goto(`http://127.0.0.1:${srv.address().port}/?lang=${lang}`);await p.waitForFunction(()=>document.querySelector('[data-action="home-play"],[data-action="home-new"],[data-action="home-start"]'),null,{timeout:60000}).catch(()=>{});
await wait(2500);await shot('00-home');
const buttons=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>[e.dataset.action,e.textContent.trim().slice(0,30)]));console.log(JSON.stringify(buttons).slice(0,500));
const first=p.locator('button:visible').filter({hasText:/New|Open|Play|Start|Begin|جديد|ابد|افتح|ادخل|العب/}).first();await first.click({timeout:5000}).catch(e=>console.log('no start',e.message.slice(0,80)));
await wait(2500);await shot('01-open');await p.waitForFunction(()=>window.supperState?.().phase==='place',null,{timeout:60000});await wait(800);await shot('02-house');
const box=await p.locator('#world').boundingBox();
const at=async f=>{const s=await st();return f(s)};
const tap=async(x,y)=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.up();await wait(500)};
const doll=async id=>{const d=(await st()).dolls[id];return [d.x,d.y]};
const home=async()=>{await p.evaluate(()=>window.supperApp.dispatch('camera'));await wait(1300)};
const spot={kitchen:[-2.4,0],parlor:[2.4,0],studio:[-2.4,3.2],bedroom:[2.4,3.2]};
const inRoom=r=>p.evaluate(([x,y])=>{const a=window.supperApp,h=a.world.scene.getObjectByName('supper').parent,V=a.world.camera.position.clone().set(x,y+1.4,1.2);h.localToWorld(V).project(a.world.camera);return [(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight]},spot[r]);
const carry=async(id,r)=>{const [x,y]=await doll(id),[X,Y]=await inRoom(r);await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=14;i++){await p.mouse.move(x+(X-x)*i/14,y+(Y-y)*i/14);await wait(30)}await wait(250);await p.mouse.up();await wait(1900)};
for(const id of ['lina','noor','sami']){await tap(...await doll(id));await wait(500)}await shot('03-memories');
const chalk=async()=>(await st()).at.chalk;
await tap(...await chalk());await wait(1600);await shot('04-sitting-room');console.log('after chalk 1',(await st()).focus,(await st()).knocks);
await tap(...await chalk());await wait(2600);await shot('05-knocking');await wait(3800);await shot('06-nobody-stirs');console.log('wrong',JSON.stringify(await st()));
await home();await tap(...await inRoom('kitchen'));await wait(1300);await tap(...(await st()).at.table);await shot('06b-cloth-early');await home();{const a=await p.evaluate(()=>window.supperApp.world.camera.position.toArray()),d=(await st()).dolls;await p.mouse.move(60,740);await p.mouse.down();await p.mouse.move(200,700,{steps:8});await p.mouse.up();await wait(500);const b=await p.evaluate(()=>window.supperApp.world.camera.position.toArray());console.log('a missed drag moves the house by',Math.hypot(...a.map((v,i)=>v-b[i])).toFixed(3))}await carry('sami','parlor');await shot('07-moved');await carry('noor','studio');await carry('lina','bedroom');console.log('rooms',(await st()).rooms.join(' '));await shot('08-placed');
await tap(...await chalk());await wait(5600);console.log((await st()).phase);await wait(4200);await shot('09-they-look');
const k=await inRoom('kitchen');await tap(...k);await wait(1800);await shot('10-kitchen');await tap(...(await st()).at.table);await wait(300);await shot('11-lifting');await wait(1100);await shot('12-half');await wait(2400);await shot('13-under');
await tap(195,430);await p.waitForFunction(()=>window.supperState().phase==='door',null,{timeout:15000}).catch(async()=>{console.log('STUCK',JSON.stringify(await p.evaluate(()=>window.supperLog)));process.exit(1)});await wait(2200);await shot('14-door');await tap(195,430);await wait(700);await shot('15-latch');await wait(1700);await shot('15a-opening');await wait(2800);await shot('15b-open');await tap(195,430);await p.waitForFunction(()=>window.supperState().phase==='end',null,{timeout:30000});await wait(1500);await shot('16-end');
console.log(JSON.stringify(await p.evaluate(()=>window.supperLog)));console.log(bad?'ERRORS '+bad:'PLAYED TO THE END');await b.close();srv.close();
