// Draft store pictures from the built game, one command, so they can be taken again whenever the look changes.
// It goes to moments of studio/moments.json, photographs them at the store's own sizes and sets one line above each.
// Drafts only: nothing is uploaded. Usage: npm run build && node scripts/store_shots.mjs <folder> [iphone|ipad]
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),studio=path.resolve(repo,'../..');
const {webkit}=createRequire(path.join(studio,'tools/package.json'))('playwright-core');
const {skipTo,loadMoments}=await import(path.join(studio,'tools/skip-to.mjs'));
const SIZE={iphone:{viewport:{width:440,height:956},deviceScaleFactor:3},ipad:{viewport:{width:1024,height:1366},deviceScaleFactor:2}};
// Order: the first three are what a search result shows, so they carry the place, the hand and the question.
export const SHOTS=[
 {name:'01-night',moment:'table-mirror',ar:'ثلاث دمى، وكرسيّ رابع فارغ',en:'Three dolls. A fourth chair, empty.'},
 {name:'02-portrait',moment:'family-portrait',ar:'فنجان لكلّ دمية. ولمن الرابع؟',en:'A cup for each doll. Who is the fourth for?'},
 {name:'03-trail',moment:'night-trail',ar:'كل ليلة يضيع من البيت شيء صغير',en:'Each night, one small thing goes missing'},
 {name:'04-tune',moment:'tune-blooms',ar:'اقرأ اللحن من خيط الأزهار',en:'Read the tune from a string of flowers'},
 {name:'05-tea',moment:'tea-pour',ar:'صبّ الشاي بيدك',en:'Pour the tea by hand'},
];
const page=(shot,lang,{w,h},png)=>{const ar=lang==='ar',k=w/1320,wide=w>1500,font=ar?"'DecoType Naskh','Geeza Pro',serif":"Georgia,'Times New Roman',serif";
 const pad=wide?300:110,top=wide?400:430,iw=w-2*pad;
 return `<html dir="${ar?'rtl':'ltr'}"><body style="margin:0;width:${w}px;height:${h}px;overflow:hidden;font-family:${font};background:radial-gradient(120% 60% at 50% 0%,#3d3150 0%,#2a2236 50%,#1b1624 100%)">
<div style="position:absolute;top:${wide?110:120}px;left:70px;right:70px;height:${top-(wide?150:170)}px;display:flex;align-items:center;justify-content:center;text-align:center;color:#f6dfe6;font-size:${Math.round((ar?112:84)*(wide?1.15:1))}px;line-height:1.22;text-wrap:balance">${shot[lang]}</div>
<img src="data:image/png;base64,${png.toString('base64')}" style="position:absolute;top:${top}px;left:${pad}px;width:${iw}px;border-radius:${Math.round(58*k)}px;border:4px solid #c995a8;box-sizing:border-box;box-shadow:0 40px 110px rgba(10,5,15,.5)"></body></html>`};
const [,,out,only]=process.argv;if(!out)throw new Error('name a folder');const moments=loadMoments(repo),b=await webkit.launch();let bad=0;
try{for(const device of only?[only]:Object.keys(SIZE)){const size=SIZE[device],w=size.viewport.width*size.deviceScaleFactor,h=size.viewport.height*size.deviceScaleFactor;
 const sharp={newContext:o=>b.newContext({...o,...size})};
 for(const lang of ['ar','en'])for(const shot of SHOTS){
  // Twice in twenty the first touch came too early and the title screen was photographed (28 December): look, try again.
  let r;for(let go=0;go<3;go++){r=await skipTo(sharp,repo,moments[shot.moment],{device,lang});
   const title=await r.page.evaluate(()=>[...document.querySelectorAll('button')].some(b=>
    /^(العب|واصل|Play|Continue)$/.test(b.innerText.trim())&&b.checkVisibility({opacityProperty:true,visibilityProperty:true})));
   if(!title)break;console.log('title screen, again:',device,lang,shot.name);if(go===2)r.reached=false;else await r.close()}
  if(!r.reached||r.errors.length){bad=1;console.log('✗',device,lang,shot.name,r.errors.join(' | '))}
  const png=await r.page.screenshot({type:'png'});await r.close();
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1}),p=await c.newPage();await p.setContent(page(shot,lang,{w,h},png));await p.waitForTimeout(250);
  const dir=path.join(out,device,lang);fs.mkdirSync(dir,{recursive:true});await p.screenshot({path:path.join(dir,shot.name+'.jpg'),type:'jpeg',quality:92});await c.close();console.log('✓',device,lang,shot.name,`${w}x${h}`)}}
}finally{await b.close()}
process.exit(bad);
