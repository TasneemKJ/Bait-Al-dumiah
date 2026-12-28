// Draft store pictures from the built game, one command, so they can be taken again whenever the look changes.
// It goes to moments of studio/moments.json, photographs them at the store's own sizes and sets one line above each.
// Drafts only: nothing is uploaded. Usage: npm run build && node scripts/store_shots.mjs <folder> [iphone|ipad]
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),studio=path.resolve(repo,'../..');
const {webkit}=createRequire(path.join(studio,'tools/package.json'))('playwright-core');
const {skipTo,loadMoments}=await import(path.join(studio,'tools/skip-to.mjs'));
const SIZE={iphone:{viewport:{width:440,height:956},deviceScaleFactor:3},ipad:{viewport:{width:1024,height:1366},deviceScaleFactor:2}};
// Second set, after a stranger's word on the first (28 December: "a wall of dark purple", "tiny text cards", "looks like an app"):
// the scene fills the picture, the game's own cards are left out, closer in, and the night comes first (the one picture the second stranger kept). A search
// result shows the first three. close: how much nearer; at: the point of the screen (0 to 1) that comes to the middle.
export const SHOTS=[
 {name:'01-missing',moment:'night-trail',night:true,close:1,at:[.5,.5],ar:'كل ليلة يضيع من البيت شيء صغير',en:'Each night, one small thing goes missing'},
 {name:'02-tea',moment:'tea-pour',close:1.3,at:[.5,.47],ar:'صبّ الشاي بيدك',en:'Pour the tea by hand'},
 {name:'03-sewing',moment:'last-stitch',close:1.15,at:[.5,.5],ar:'خِط بيدك، غرزة بعد غرزة',en:'Sew by hand, stitch by stitch'},
 {name:'04-tune',moment:'tune-blooms',close:1.35,at:[.5,.42],ar:'اقرأ اللحن من خيط الأزهار',en:'Read the tune from a string of flowers'},
 {name:'05-chair',moment:'family-portrait',close:1.35,at:[.5,.43],ar:'ثلاث دمى، وكرسيّ رابع فارغ',en:'Three dolls. A fourth chair, empty.'},
];
const BARE='body *:not(canvas):not(:has(canvas)){visibility:hidden!important}';
const page=(shot,lang,{w,h},png)=>{const ar=lang==='ar',wide=w>1500,font=ar?"'DecoType Naskh','Geeza Pro',serif":"Georgia,'Times New Roman',serif";
 const [ink,air]=shot.night?['#fbe9d2','24,17,38']:['#4a2b3f','252,240,226'],size=Math.round((ar?138:104)*(wide?1.2:1)),[x,y]=shot.at,z=shot.close;
 const move=(at,len)=>Math.min(0,Math.max(len*(1-z),len*(.5-at*z)));
 return `<html dir="${ar?'rtl':'ltr'}"><body style="margin:0;width:${w}px;height:${h}px;overflow:hidden;position:relative;font-family:${font}">
<img src="data:image/png;base64,${png.toString('base64')}" style="position:absolute;left:${move(x,w)}px;top:${move(y,h)}px;width:${w*z}px;height:${h*z}px">
<div style="position:absolute;inset:0 0 auto 0;height:${h*.31}px;background:linear-gradient(rgba(${air},.96) 45%,rgba(${air},0))"></div>
<div style="position:absolute;top:${h*.045}px;left:80px;right:80px;height:${h*.13}px;display:flex;align-items:center;justify-content:center;text-align:center;color:${ink};font-size:${size}px;line-height:1.2;text-wrap:balance">${shot[lang]}</div></body></html>`};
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
  await r.page.addStyleTag({content:BARE});await r.page.waitForTimeout(200);
  const png=await r.page.screenshot({type:'png'});await r.close();
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1}),p=await c.newPage();await p.setContent(page(shot,lang,{w,h},png));await p.waitForTimeout(250);
  const dir=path.join(out,device,lang);fs.mkdirSync(dir,{recursive:true});await p.screenshot({path:path.join(dir,shot.name+'.jpg'),type:'jpeg',quality:92});await c.close();console.log('✓',device,lang,shot.name,`${w}x${h}`)}}
}finally{await b.close()}
process.exit(bad);
