// A slow phone, in the browser: every frame is held back by LOAD milliseconds. Does the game stand still when glow and
// blur go, and does the next start begin at the sharpness that worked? First: PORT=4392 node scripts/serve.mjs
//   nice -n 10 node studio/perf/visual-bench/slow.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';import {ALWAYS} from './variants.mjs';
const {webkit}=createRequire(new URL('../../../../../tools/package.json',import.meta.url))('playwright-core');
const G=new URL('../../../',import.meta.url).pathname,PORT=Number(process.env.PORT??4392),LOAD=Number(process.env.LOAD??45);
const b=await webkit.launch();
try{
 const c=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:3,hasTouch:true,locale:'en-US'});
 const [file,from,to]=ALWAYS[0]; // only the scene is handed over: the sharpness steps by itself here
 await c.route('**/src/render/'+file,r=>r.fulfill({body:fs.readFileSync(G+'src/render/'+file,'utf8').replace(from,to),contentType:'text/javascript; charset=utf-8'}));
 await c.addInitScript(()=>{window.__load=0;window.__log=[];const raf=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>raf(t=>{const a=performance.now();f(t);const own=performance.now()-a,w=window.__w;
   while(performance.now()-a<window.__load);if(w)window.__log.push([a,own,w.st.pixelRatio,w.st.fine,w.renderer.info.programs?.length])})});
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 const tap=re=>p.evaluate(r=>{for(const e of document.querySelectorAll('button,[role=button]'))if(new RegExp(r).test((e.textContent+' '+(e.getAttribute('aria-label')??'')).trim())){e.click();return}},re);
 const start=async load=>{await p.goto(`http://127.0.0.1:${PORT}/?debug=1&lang=en`);await p.waitForFunction(()=>window.__w&&document.querySelector('button'));await p.waitForTimeout(1500);
  await tap('^(Begin|Start|Enter|Open|Play|Continue)');await p.waitForTimeout(900);await tap('Skip');await p.waitForTimeout(3000);
  await p.evaluate(l=>{window.__log=[];window.__load=l},load)};
 const read=()=>p.evaluate(()=>window.__log),say=(name,l)=>{const steps=[];for(const [t,own,r,fine,n] of l){const s=`${r}x fine=${fine} programs=${n}`;if(steps.at(-1)?.s!==s)steps.push({s,at:((t-l[0][0])/1000).toFixed(1)})}
  const own=l.map(x=>x[1]).sort((x,y)=>x-y);console.log(name,'| frames',l.length,'| own work: middle',own[own.length>>1]?.toFixed(1),'longest',own.at(-1)?.toFixed(1),'ms |',steps.map(x=>`${x.at}s ${x.s}`).join(' → '))};
 await start(LOAD);await p.waitForTimeout(25000);say('first play',await read());
 console.log('kept',await p.evaluate(()=>localStorage.getItem('bait-al-dumiah.sharpness')));
 await start(0);await p.waitForTimeout(12000);say('next start',await read());console.log('errors',errors.length,errors[0]??'');
}finally{await b.close()}
