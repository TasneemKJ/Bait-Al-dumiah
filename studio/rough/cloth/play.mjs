// Plays "The unfinished cloth" from a new save with a real finger, wrong first and then right, and photographs each step.
// Usage: node studio/rough/cloth/play.mjs <build folder> <picture folder> <en|ar> [boards]
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
const {webkit}=createRequire('/Users/tasnimkhaled/Projects/tas-games-studio/tools/package.json')('playwright-core');
const [,,dir,out,lang='en',only]=process.argv;fs.mkdirSync(out,{recursive:true});
const type={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.json':'application/json','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];fs.readFile(path.join(dir,u==='/'?'index.html':decodeURIComponent(u)),(e,b)=>{
 r.writeHead(e?404:200,{'content-type':type[path.extname(u)]??(u==='/'?'text/html':'application/octet-stream')});r.end(b)})});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const b=await webkit.launch(),c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,locale:lang}),p=await c.newPage();
let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});const wait=ms=>p.waitForTimeout(ms),st=()=>p.evaluate(()=>window.clothState?.());
const shot=async n=>{await p.screenshot({path:`${out}/${lang}-${n}.png`})},tap=async([x,y],ms=500)=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.up();await wait(ms)};
const until=(f,n,ms=25000)=>p.waitForFunction(f,null,{timeout:ms}).catch(async()=>{console.log('STUCK at',n,JSON.stringify(await st()),JSON.stringify(await p.evaluate(()=>window.clothLog?.slice(-12))));await shot('stuck');process.exit(1)});
const home=async()=>{await p.evaluate(()=>window.theCloth.dispatch('camera'));await wait(1200)},into=async r=>{await home();await tap((await st()).rooms[r],1500)};
const button=async i=>{await p.locator('.clo-ask button').nth(i).click({timeout:4000});await wait(500)},spot=id=>p.evaluate(i=>window.clothBoard.spot(i),id);
await p.goto(`http://127.0.0.1:${srv.address().port}/?lang=${lang}`);await wait(2500);
await p.locator('button:visible').filter({hasText:/New|Open|Play|Start|Begin|جديد|ابد|افتح|ادخل|العب/}).first().click({timeout:8000});await wait(1500);
await until(()=>window.clothState?.().phase==='look','start',40000);await wait(700);await shot('01-house');
await into('bedroom');await shot('02-bedroom');await tap((await st()).quilt,900);await shot('03-patch-knots');await tap(await spot('patch'),900);await shot('04-patch-front');await button(0);
await into('studio');await shot('05-sewing-room');await tap((await st()).cloth,900);await shot('06-both');await tap(await spot('sampler'),900);await shot('07-sampler-back');await tap(await spot('sampler'),900);
if(only){await tap(await spot('patch'),900);await shot('08-both-knots');console.log(bad?'ERRORS '+bad:'BOARDS SEEN');await b.close();process.exit(0)}
await button(0);await home();for(const id of ['lina','noor','sami']){const d=(await st()).dolls[id];await tap([d.x,d.y],600)}await shot('09-memories');console.log('told',(await st()).told.join(' '));
await into('parlor');await shot('10-sitting-room');await into('studio');await tap((await st()).lamp.studio,400);await shot('11-asked');console.log('asked',(await st()).asked);
await button(0);await wait(3200);await shot('12-wrong-night');await until(()=>window.clothState().phase==='look','wrong night');await wait(500);await shot('13-nobody-came');
for(const r of ['bedroom','parlor']){await into(r);await tap((await st()).lamp[r],400);await button(0);await wait(3200);await until(()=>window.clothState().phase==='look','wrong '+r);await wait(500);await shot('13-'+r)}
await into('kitchen');await shot('14-kitchen');await tap((await st()).lamp.kitchen,400);console.log('asked',(await st()).asked);await button(0);await wait(2300);await shot('15-lamp');await until(()=>window.clothState().phase==='glow','glow');await wait(400);await shot('16-glow');
await tap((await st()).table,300);await until(()=>window.clothState().phase==='under','under');await wait(2700);await shot('17-under');await tap([195,430],900);await until(()=>window.clothState().phase==='moon','moon');await wait(500);await shot('18-moon');
await button(0);if((await st()).board!=='both'){console.log('NO WAY BACK TO THE CLOTHS');process.exit(1)}await wait(600);await shot('18-cloths-again');await tap(await spot('sampler'),900);await button(0);if((await st()).board!=='moon'){console.log('NO WAY BACK TO THE MOON');process.exit(1)}await wait(400);
const sew=async c=>{await tap(await spot('spool:'+c),700);const [x,y]=await spot('moon');await p.mouse.move(x,y-75);await p.mouse.down();for(let i=0;i<=30;i++){await p.mouse.move(x+(i%2?14:-22),y-75+i*5.2);await wait(35);if(i===14)await shot('19-sewing-'+c)}await p.mouse.up()};
await sew('blue');await wait(900);await until(()=>window.clothState().phase==='moon'&&document.querySelector('.clo-dark').style.opacity==='0','unpicked');await wait(400);await shot('20-unpicked');
await sew('gold');await until(()=>window.clothState().phase==='morning','morning');await wait(900);await shot('21-morning');await wait(3000);await tap(await spot('thing'),700);await shot('21-thing');await button(0);await until(()=>window.clothState().phase==='door','door');await wait(2300);await shot('22-door');await wait(480);await shot('23-knock');await wait(2000);await shot('24-knocked');await wait(900);await tap([195,430],300);await until(()=>window.clothState().phase==='end','end');await wait(1500);await shot('25-end');
console.log(JSON.stringify(await st()));console.log(bad?'ERRORS '+bad:'PLAYED TO THE END');await b.close();srv.close();
