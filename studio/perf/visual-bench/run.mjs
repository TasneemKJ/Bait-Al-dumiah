// What each visual effect costs, and what it changes in the picture. The game's files are not touched: one effect at a
// time is cut out of them on the way to the browser (variants.mjs). First, in the game's folder: PORT=4392 node scripts/serve.mjs
//   nice -n 10 node studio/perf/visual-bench/run.mjs pictures <out folder> <version>...   a picture of five views, draws, triangles
//   nice -n 10 node studio/perf/visual-bench/run.mjs time <out folder> <version>...       the full game and the version in turns
//   ... strip <out folder> <version>...   ten pictures a tenth of a second apart, in motion (ONLY= one view)
//   ... who <out folder>   every drawing order by thing, shape and pass · programs <out folder> <version>...   the shader programs
// The version `old` is main: hold a change against it before it is committed, or name an older commit with WAS=. V2=house-late,... and K=17: views and rounds of `time`.
// ONLY=kitchen-day keeps to one view; ONLY=house-rain-night is the wet courtyard. Pages: 1179 x 2556 dots in headless WebKit; a time compares versions, it is not a phone's.
// `time` ends with a picture of the full game (pics/end-*.png): hold it against pics/base-*.png, a page that stuck or died voids the run.
// The full game stays open in two pages. A version that loses the graphics takes them along (batching did): leave it out of `time`.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {CUT,ALWAYS,DENSITY,QUALITY} from './variants.mjs';
const {webkit}=createRequire(new URL('../../../../../tools/package.json',import.meta.url))('playwright-core');
const G=new URL('../../../',import.meta.url).pathname,PORT=Number(process.env.PORT??4392);
const [mode,out,...names]=process.argv.slice(2),D=path.resolve(out)+'/',keep=JSON.parse(fs.readFileSync(new URL('state.json',import.meta.url)));fs.mkdirSync(D+'pics',{recursive:true});
const VIEWS=[...(/rain/.test(process.env.ONLY)?[['house-rain-night',null,1,1]]:[]),['house-day',null,0,1],['kitchen-day','tea kitchen',0,1],['lina-day','tea kitchen',0,0],['house-night',null,1,1],['kitchen-night','tea kitchen',1,1],['house-late',null,1,1],['kitchen-late','tea kitchen',1,1],
 ...[['parlor','jasmine sitting room'],['studio','embroidery room'],['bedroom','moon bedroom']].flatMap(([k,w])=>[[k+'-day',w,0,1],[k+'-night',w,1,1]])];
if(process.env.ONLY)VIEWS.splice(0,VIEWS.length,...VIEWS.filter(v=>v[0]===process.env.ONLY));
import {execFileSync} from 'node:child_process';
const then={},wasThen=f=>then[f]??=execFileSync('git',['-C',G,'show',(process.env.WAS??'main')+':'+path.posix.join('src/render',f)],{encoding:'utf8',maxBuffer:1e8});CUT.old=[];CUT['old-phone']=[];DENSITY['old-phone']=DENSITY.phone;QUALITY['old-phone']=QUALITY.phone; // `old`: the render files as they are on main
const b=await webkit.launch();
async function open(name){
 const c=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:DENSITY[name]??3,hasTouch:true,locale:'en-US'}),p=await c.newPage();p.errors=[];p.name=name;
 p.on('pageerror',e=>p.errors.push(String(e).slice(0,300)));p.on('console',m=>{if(m.type()==='error')p.errors.push(m.text().slice(0,300))});
 const todo=[...ALWAYS,...CUT[name]],done=new Set();let bad=null;
 await p.route('**/src/render/*.js',async r=>{const f=new URL(r.request().url()).pathname.split('/').pop();let t=name.startsWith('old')?wasThen(f):fs.readFileSync(G+'src/render/'+f,'utf8');
  todo.forEach(([file,from,to],i)=>{if(file!==f)return;const n=t.replace(from,to);if(n===t)bad=name+': nothing cut in '+f+' '+from;t=n;done.add(i)});
  await r.fulfill({body:t,contentType:'text/javascript; charset=utf-8'})});
 // The old picture needs the old start too: since 28 December the page waits for the house to say that it is ready.
 if(name.startsWith('old'))await p.route(/\/src\/(main|app-loop)\.js/,r=>r.fulfill({contentType:'text/javascript; charset=utf-8',
  body:wasThen('../'+new URL(r.request().url()).pathname.split('/').pop())}));
 await p.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.__halt?(window.__wait=f,0):raf(f);
  window.__run=()=>{window.__halt=false;const f=window.__wait;window.__wait=null;if(f)raf(f)};
  let s=11;Math.random=()=>(s=s*16807%2147483647)/2147483647});
 await p.goto(`http://127.0.0.1:${PORT}/?debug=1&lang=en`);await p.waitForFunction(()=>window.__w&&document.querySelector('button')&&!document.querySelector('#loading'));await p.waitForTimeout(1500);
 await tap(p,'^(Begin|Start|Enter|Open|Play)');await p.waitForTimeout(900);await tap(p,'Skip');await p.waitForTimeout(1200);
 if(bad||done.size!==todo.length)throw new Error(bad??name+': a cut was never asked for');p.night=0;p.view=null;return p;
}
const tap=(p,re)=>p.evaluate(r=>{const x=new RegExp(r);for(const e of document.querySelectorAll('button,[role=button]')){const t=(e.textContent+' '+(e.getAttribute('aria-label')??'')).trim();if(x.test(t)&&e.offsetParent){e.click();return t}}return null},re);
async function go(p,[view,where,n]){if(p.view===view)return;
 await p.evaluate(()=>window.__halt&&window.__run());
 if(p.view===null&&where!==null){await tap(p,'^House|Whole house|whole house');await p.waitForTimeout(400)}
 if(where===null)await tap(p,'^House|Whole house|whole house');else if(where[0]==='@')await tap(p,'· '+where.slice(1)+'( |$)');else await tap(p,'^\\W*The '+where+'$')??await tap(p,where);
 await p.waitForTimeout(250);p.view=view;
 await p.evaluate(async ({state,n,view,quality})=>{window.__halt=true;await new Promise(r=>setTimeout(r,60));const {renderFrame}=await import('/src/render/world-frame.js'),w=window.__w,gl=w.renderer.getContext(),px=new Uint8Array(4);
  const s=window.__s=structuredClone(state),t0=window.__t0=s.elapsed;s.settings={...s.settings,quality};
  window.__sync=()=>{w.renderer.setRenderTarget(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};window.__draw=dt=>renderFrame(w,s,dt,null);w.canary.setPresent(/late/.test(view));if(/rain/.test(view)){s.arc={...s.arc};Object.defineProperty(w.firstWeek,'rainMix',{get:()=>1})}
  
  for(let i=0;i<n;i++){s.elapsed=t0+i/60;window.__draw(1/60);window.__sync();if(i%30===29)await new Promise(r=>setTimeout(r,0))}},{state:keep[view]??keep[view.replace('-rain','').replace(/^(parlor|studio|bedroom)/,'kitchen')],n:120,view,quality:QUALITY[p.name]??'high'});
 if(view==='lina-day')await p.evaluate(()=>{const w=window.__w,d=w.residents.dolls.find(d=>/lina/i.test(d.id??d.name??d.root.name))??w.residents.dolls[0];const c=w.camera,t=w.controls.target,q=d.root.getWorldPosition(t.clone());q.y+=.55;const m=q.sub(t);t.add(m);c.position.add(m);c.zoom*=3;c.updateProjectionMatrix();for(let i=0;i<40;i++)window.__draw(1/60);window.__sync()});
}

const batch=p=>p.evaluate(()=>{window.__s.elapsed=window.__t0+2;for(let i=0;i<4;i++){window.__draw(1/60);window.__sync()}
 const a=performance.now();let c=0;for(let i=0;i<24;i++){window.__s.elapsed+=1/60;const u=performance.now();window.__draw(1/60);c+=performance.now()-u;window.__sync()}return [(performance.now()-a)/24,c/24]});
const count=p=>p.evaluate(()=>{const w=window.__w,i=w.renderer.info;i.autoReset=false;let d=0,t=0,most=0;for(let k=0;k<12;k++){i.reset();window.__s.elapsed+=1/60;window.__draw(1/60);d+=i.render.calls;t+=i.render.triangles;most=Math.max(most,i.render.calls)}i.autoReset=true;
  return {draws:d/12,most,triangles:t/12,programs:i.programs.length,textures:i.memory.textures,size:[w.canvas.width,w.canvas.height],fine:w.st.fine,look:w.st.look}});
const shot=(p,f)=>p.evaluate(()=>{const s=window.__s;s.elapsed=window.__t0+3;s.settings.reducedMotion=true;for(let i=0;i<8;i++)window.__draw(1/60);const u=window.__w.canvas.toDataURL('image/png');s.settings.reducedMotion=false;return u}).then(u=>fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64')));
const who=p=>p.evaluate(()=>{const w=window.__w,R=w.renderer,old=R.renderBufferDirect,all=new Map(),N=4;let pass='';
 const name=o=>{const n=[];for(let x=o;x&&n.length<4;x=x.parent)if(x.name)n.push(x.name);return n.slice(0,3).join('<')||o.type};
 const sigs=new WeakMap(),hash=g=>{if(sigs.has(g))return sigs.get(g);const a=g.attributes.position?.array??[];let h=a.length;for(let i=0;i<a.length;i+=Math.max(1,a.length>>9))h=(h*31+Math.round(a[i]*1e3))|0;sigs.set(g,h);return h};
 const mats=new Map(),mid=m=>{const k=[m.type,m.color?.getHexString(),m.roughness,m.metalness,m.map?.uuid?.slice(0,4),m.transparent,m.side,m.vertexColors,m.opacity].join('/');return k};
 const sig=(g,m,o)=>'{'+hash(g)+' '+mid(o.material.length?o.material[0]:o.material)+' '+o.material.uuid?.slice(0,4)+' s'+[o.castShadow,o.receiveShadow,o.renderOrder].map(Number).join('')+'}';
 const path=o=>{const n=[];for(let x=o;x;x=x.parent)if(x.name)n.push(x.name);const w=o.getWorldPosition(o.position.clone()).toArray().map(v=>v.toFixed(1)).join(',');return n.slice(0,3).join('<')+'@'+w};
 R.renderBufferDirect=function(cam,sc,g,m,o,gr){const t=R.getRenderTarget(),shadow=m.isMeshDepthMaterial||m.type==='MeshDepthMaterial'||/epth/.test(m.type),ps=shadow?'shadow':t?`target ${t.width}x${t.height}`:'screen';
  const k=ps+'|'+path(o)+' '+sig(g,m,o)+'|'+(o.isInstancedMesh?'I'+o.count:'')+'|'+(g.index?.count??g.attributes.position?.count??0)/3;all.set(k,(all.get(k)??0)+1);return old.apply(this,arguments)};
 for(let i=0;i<N;i++){window.__s.elapsed+=1/60;window.__draw(1/60)}delete R.renderBufferDirect;R.renderBufferDirect=old;
 return [...all].map(([k,n])=>[k,n/N])});
const m=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
try{
 if(mode==='programs'){for(const n of names){const p=await open(n);const R=[];for(const v of VIEWS){await go(p,v);R.push([v[0],await p.evaluate(()=>window.__w.renderer.info.programs.map(q=>[q.name,q.cacheKey.length>4000?q.cacheKey.slice(-700):q.cacheKey.slice(-700),q.usedTimes]))])}fs.writeFileSync(D+'programs-'+n+'.json',JSON.stringify(R));await p.context().close()}}
 else if(mode==='who'){const p=await open('base');for(const v of VIEWS){await go(p,v);fs.writeFileSync(D+'who-'+v[0]+'.json',JSON.stringify({c:await count(p),l:await who(p)}))}}
 else if(mode==='strip')for(const n of names){const p=await open(n);for(const v of VIEWS){await go(p,v);for(let k=0;k<10;k++)fs.writeFileSync(`${D}pics/${n}-${v[0]}-strip${k}.png`,Buffer.from((await p.evaluate(k=>{const s=window.__s;s.elapsed=window.__t0+3+k*.1;window.__draw(.1);return window.__w.canvas.toDataURL('image/png')},k)).split(',')[1],'base64'))}
  console.log(n,p.errors.join().slice(0,600));await p.context().close()}
 else if(mode==='pictures')for(const n of names){let p;try{p=await open(n);const r={name:n,views:{}};
   for(const v of VIEWS){await go(p,v);r.views[v[0]]=await count(p);await shot(p,`${D}pics/${process.env.TAG??''}${n}-${v[0]}.png`)}
   r.errors=p.errors;fs.appendFileSync(D+mode+'.json',JSON.stringify(r)+'\n');console.log(n,'ok',r.errors.slice(0,1).join())}
  catch(e){console.log(n,'FAILED',String(e).slice(0,300))}finally{await p?.context().close()}}
 else{const V2=VIEWS.filter(v=>(process.env.V2??'kitchen-day,house-night').split(',').includes(v[0])),A={};
  for(const v of V2){A[v[0]]=await open('base');await go(A[v[0]],v)}
  for(const n of names){let B;try{B=await open(n);const r={name:n,views:{}};
   for(const v of V2){const P=A[v[0]],x={full:[],cut:[]};await go(B,v);
    for(let k=0;k<Number(process.env.K??7);k++)for(const [p,w] of k%2?[[B,'cut'],[P,'full']]:[[P,'full'],[B,'cut']])x[w].push(await batch(p));r.views[v[0]]=x}
   r.errors=B.errors;fs.appendFileSync(D+mode+'.json',JSON.stringify(r)+'\n');
   console.log(n,Object.entries(r.views).map(([k,x])=>`${k} ${m(x.full.map(q=>q[0])).toFixed(1)}→${m(x.cut.map(q=>q[0])).toFixed(1)} (${m(x.full.map((q,i)=>q[0]-x.cut[i][0])).toFixed(2)})`).join(' | '),r.errors.slice(0,1).join())}
   catch(e){console.log(n,'FAILED',String(e).slice(0,300))}finally{await B?.context().close()}}
  for(const v of V2)await shot(A[v[0]],`${D}pics/end-${v[0]}.png`)}
}finally{await b.close()}
