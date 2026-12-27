// Look sample only: serves the game's own source untouched and, when asked, adds the noise at load time in the browser.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const STUDIO='/Users/tasnimkhaled/Projects/tas-games-studio', G=STUDIO+'/games/Bait-Al-dumiah', HERE=path.dirname(new URL(import.meta.url).pathname);
const { skipTo, loadMoments } = await import(STUDIO+'/tools/skip-to.mjs');
const { webkit } = createRequire(STUDIO+'/tools/package.json')('playwright-core');
const [,, mode, names, device='iphone'] = process.argv, V={'three.module.min.js':'node_modules/three/build/three.module.min.js','three.core.min.js':'node_modules/three/build/three.core.min.js','OrbitControls.js':'node_modules/three/examples/jsm/controls/OrbitControls.js'};
const b = await webkit.launch(), wrap = { newContext: async o => { const c = await b.newContext(o);
  await c.route('**/vendor/*', r => { const f=V[path.basename(new URL(r.request().url()).pathname)]; return f ? r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(G,f))}) : r.continue(); });
  if (mode !== 'now' || process.env.COST) { await c.route('**/src/render/world-scene.js', r => r.fulfill({contentType:'text/javascript', body: fs.readFileSync(G+'/src/render/world-scene.js','utf8').replace('export function buildScene(canvas){','import {addNoise} from "./__noise.js";\nexport function buildScene(canvas){const rig=buildSceneNow(canvas);addNoise(rig,'+JSON.stringify(mode)+');return rig}\nfunction buildSceneNow(canvas){')}));
    await c.route('**/src/render/__noise.js', r => r.fulfill({contentType:'text/javascript', body: fs.readFileSync(HERE+'/noise.js','utf8')})); }
  return c; } };
const all = loadMoments(G);
// two views without the panels, to see the house itself
all['bare-day']={...all['first-room'],bare:1}; all['bare-night']={...all['first-trail'],bare:1};
all['whole-day']={...all['first-room'],bare:1,house:1}; all['whole-night']={...all['first-trail'],bare:1,house:1};
for (const n of names.split(',')) { const r = await skipTo(wrap, G, all[n], { device, lang:'en', dist: G }); r.page.on("console",m=>console.log("  console:",m.text().slice(0,600))); 
  await r.page.addStyleTag({content:'.debug-overlay{display:none!important}'});
  if(all[n].house){await r.page.evaluate(()=>document.querySelector('[data-action="room-all"],[data-room="all"]')?.click()??[...document.querySelectorAll('button')].find(b=>/House/.test(b.textContent))?.click());await r.clock.run(5000);await r.page.waitForTimeout(500)}
  if(process.env.COST){const out=[];for(let k=0;k<7;k++){const t=process.hrtime.bigint();await r.page.evaluate(()=>{const {renderer:R,scene,camera}=window.__rig,g=R.getContext(),p=new Uint8Array(4);for(let i=0;i<40;i++){R.render(scene,camera);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,p)}});out.push(Number(process.hrtime.bigint()-t)/4e7)}
   out.sort((a,b)=>a-b);console.log('COST',mode,n,'ms per frame, middle of 7:',out[3].toFixed(2),'range',out[0].toFixed(2),out[6].toFixed(2));await r.close();continue}
  if(process.env.FILM){await r.page.addStyleTag({content:'#ui,#ui *{visibility:hidden!important}'});fs.mkdirSync(HERE+'/film-'+mode,{recursive:true});for(let k=0;k<84;k++){await r.clock.run(83.33);await r.page.screenshot({path:`${HERE}/film-${mode}/${String(k).padStart(3,'0')}.jpg`,type:'jpeg',quality:92})}await r.close();continue}
  if(all[n].bare)await r.page.addStyleTag({content:'#ui{visibility:hidden!important}#ui *{visibility:hidden!important}'}),await r.page.waitForTimeout(200);
  await r.page.screenshot({ path: `${HERE}/${mode}-${n}.png` }); console.log(JSON.stringify(await r.page.evaluate(()=>window.__nz||null)));console.log(mode, n, 'reached', r.reached, r.errors.slice(0,3).join(' | ')); await r.close(); }
await b.close();
