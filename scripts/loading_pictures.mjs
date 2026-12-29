/* global window, document */
// The two pictures of the loading screen, taken from the game: the house alone in the evening, its lamps out and its lamps
// lit, at the title's own pose. Take them again when the look of the house changes. First: PORT=4392 node scripts/serve.mjs
//   nice -n 10 node scripts/loading_pictures.mjs <folder> && python3 scripts/loading_cut.py <folder>
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';
const {webkit}=createRequire(new URL('../../../tools/package.json',import.meta.url))('playwright-core');
const out=path.resolve(process.argv[2]),PORT=process.env.PORT??4392,file=f=>fs.readFileSync(new URL('../src/render/'+f,import.meta.url),'utf8');
const swap={
 'world.js':['const w={...parts,','const w=window.__w={...parts,'],
 // How far the lamps sink, asked for here in place of the visitor's hush.
 'visual-policy.js':['export function visitorHush(state){','export function visitorHush(state){return window.__out??0;'],
};
fs.mkdirSync(out,{recursive:true});
const b=await webkit.launch(),c=await b.newContext({viewport:{width:820,height:1100},deviceScaleFactor:2,locale:'ar'}),p=await c.newPage();
for(const [f,[from,to]] of Object.entries(swap))await p.route('**/src/render/'+f,r=>{const t=file(f).replace(from,to);
 if(t===file(f))throw Error(f+' has changed: '+from);return r.fulfill({body:t,contentType:'text/javascript; charset=utf-8'})});
await p.goto(`http://127.0.0.1:${PORT}/?debug=1`);
await p.waitForFunction(()=>window.__w&&!document.querySelector('#loading'),null,{timeout:120000});
for(const [name,sunk] of [['lit',0],['out',1]]){
 const u=await p.evaluate(async sunk=>{const w=window.__w,{renderFrame}=await import('/src/render/world-frame.js');
  const s=window.dollhouse.state();s.clock=122;s.lastSecretDay=s.day;s.settings={...s.settings,reducedMotion:true,quality:'high'};window.__out=sunk;
  Object.defineProperty(w.ghost.root,'visible',{configurable:true,get:()=>false,set(){}}); // the visitor is not met yet
  w.scene.traverse(o=>{if(/^(sleep-crescent|comfort-hearts|wish-glow|tea-steam)$/.test(o.name))o.layers.set(30),o.traverse(c=>c.layers.set(30))});
  for(let i=0;i<40;i++){for(const o of w.scene.children)if(o.type!=='Group'&&!o.isLight)o.visible=false;renderFrame(w,s,1/60,null)}
  return w.canvas.toDataURL('image/png')},sunk);
 fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(u.split(',')[1],'base64'));
}
await b.close();
