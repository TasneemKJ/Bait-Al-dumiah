// The midnight visitor on screen: no sheet, list or button. A short paper line appears beside the empty
// place (or the doll) and fades; the search is a touch on the house itself; the journal keeps the record.
import * as sim from './simulation.js';
import {appStore,askForReview,quietFor} from './app-store.js';

const MARGIN=16,TOP=176,BOTTOM=236;
// The first night is taught; later nights name the two signs, never what they say.
export function whereKey(m){
 return m.scope==='first'?'mischief-first':'mischief-where-signs';
}
// The short lines an event says, one slip each: what is missing, then where to look; an elegy, then who is quiet.
export function mischiefLines(event,t){
 // What is at stake (2026-12-09: a cost never said reads as no cost). What is missing and where to look is on the
 // paper, which opens by itself: said there once, never again on a slip (2026-12-22).
 if(event.type==='mischief-take')return [t('mischief-stake-'+event.doll)];
 if(event.type==='mischief-dusk')return [t('mischief-dusk-'+event.doll)];
 if(event.type==='mischief-dawn')return [t('mischief-dawn-'+event.doll)];
 if(event.type==='mischief-stir')return [t('mischief-stir')];
 // The cause first, in a few words, then who is quiet (kit PRESSURE: named after). The mock elegy waits in the
 // album: a joke at the moment of the loss made light of it (blind buyer, 2026-12-22).
 const why=event.why==='dawn'||event.why==='stirred'?[t('mischief-why-'+event.why)
  .replace('{item}',t('mischief-item-'+event.item))]:[];
 if(event.type==='mischief-lost')return [...why,
  t((event.why==='stirred'?'mischief-quiet-next-':'mischief-quiet-')+event.doll)];
 if(event.type==='mischief-found')return [t('mischief-found-'+event.item)];
 return [];
}
// The first night's prints cross this floor: a touch there is about them, not about the doll (three of three buyers
// touched them and saw her wave, 2026-12-28).
export function printsAnswer(state,room){const m=sim.missing(state);return m?.scope==='first'&&m.room===room}
const ANSWERS=new Set(['mischief-found','mischief-stir']); // said in the next frame
// The oven below the taught place is no wrong guess (sim-mischief.js): it says so, and where to look.
// The sign sends the player there: the answer waits for no line and is said each time (beginner 8, 2026-12-29).
const belowIt=r=>r.spot==='oven'&&r.near&&!r.stirred;
// Seconds a line stays: long enough to read twice, never a wall.
export const lineSeconds=text=>Math.min(8,3.6+text.length*.04);
// Clamp a centred paper slip of `w`x`h` above an anchor, inside the playfield and clear of the HUD.
export function placeLine(point,w,h,vw,vh){
 const x=Math.max(MARGIN+w/2,Math.min(vw-MARGIN-w/2,Number.isFinite(point?.x)?point.x:vw/2));
 const want=Number.isFinite(point?.y)?point.y-h-26:vh*.42;
 return {x,y:Math.max(TOP,Math.min(vh-BOTTOM-h,want))};
}

// The find (or the loss) has been read: the next errand opens, and only then the news that waited for the night.
function afterNight(app,kind){if(kind!=='found'&&kind!=='lost')return;
 if(kind==='found')app.ui.tellPaper?.();app.mischiefOver?.()}

// A loss that a touch caused is the answer to it (`why` stirred): it came 6 s late, under the next task, and neither
// player knew they had lost (two of two, 2026-12-29). Any loss retires a 'where to look' still waiting.
export function installMischief(app){
 const node=document.createElement('p');node.className='mischief-line';node.setAttribute('role','status');
 node.setAttribute('aria-live','polite');node.hidden=true;
 const queue=[];let current=null;
 const blocked=()=>Boolean(app.ui?.panel||app.physicalActivity?.()||app.state.paused||app.intro?.active||
   app.filmActive);
 function anchor(entry){const w=app.world;if(!w)return null;
  if(entry.at==='canary')return w.canaryPoint?.()??null;
  if(entry.doll){const p=w.project(entry.doll,1.75);if(p&&p.x>0&&p.x<window.innerWidth&&p.y>0&&
   p.y<window.innerHeight)return p}
  return w.mischiefPoint?.('home',entry.item)??null}
 function show(entry,now){
  current={...entry,until:now+lineSeconds(entry.text)*1000};if(!node.isConnected)app.host.append(node);
  node.dataset.kind=entry.kind;node.dir=app.state.settings.locale==='ar'?'rtl':'ltr';node.textContent=entry.text;
  node.hidden=false;node.dataset.state='enter';
  if(entry.now)app.ui.foldPaper?.();else app.ui.hushPaper?.();
 }
 function hide(){if(!queue.length)afterNight(app,current?.kind);current=null;node.dataset.state='fading';
  setTimeout(()=>{if(!current)node.hidden=true},app.state.settings.reducedMotion?0:450)}
 function tick(now){
  if(current&&node.dataset.state==='enter')node.dataset.state='shown';
  // A sheet, a ritual or a close look mid-line puts it back to wait, unless it has mostly been read (it lay over the
  // very mark it speaks of: two of two players, 2026-12-29).
  const covered=e=>blocked()||!e.now&&Boolean(app.storyUI?.selected);
  if(current&&covered(current)&&current.until-now>2000)queue.unshift(current);
  if(current&&(now>=current.until||covered(current)))hide();
  // The answer to a touch (`now`) waits for no paper and no news.
  if(!current&&queue.length&&!covered(queue[0])&&(queue[0].now||now>=app.noticeAt&&!app.ui.paperSpeaking?.()&&
   !(app.dueNotice?.()>=0)))show(queue.shift(),now);
  if(!current)return;
  const {x,y}=placeLine(anchor(current),node.offsetWidth,node.offsetHeight,window.innerWidth,window.innerHeight);
  if(node.style){node.style.left=x+'px';node.style.top=y+'px'}
 }
 function line(event,extra={}){
  for(const text of mischiefLines(event,app.ui.t))if(queue.length<6)queue.push({text,kind:event.type.slice(9),
   item:event.item,now:ANSWERS.has(event.type),...extra})}
 function event(e){
  if(e.type==='mischief-take')line(e);
  if(e.type==='mischief-dusk'||e.type==='mischief-dawn')line(e,{doll:e.doll});
  if(e.type==='mischief-lost'){appStore.noteFailure();queue.length=0;
   if(current)hide();line(e,{doll:e.doll,now:e.why==='stirred'});app.audio.effect('elegy')}
 }
 // A touch on a hiding place in the focused room.
 function search(spot){
  const result=sim.search(app.state,spot);if(!result.ok)return result;
  if(result.found){app.world?.mischiefFound?.(result.item,result.spot);app.world?.greet?.(result.doll);
   app.audio.effect('found');queue.length=0;if(current)hide();
   line({type:'mischief-found',item:result.item});app.save();app.ui.tick();
   askForReview(appStore,setTimeout,()=>quietFor(app))}
  else{app.world?.mischiefPuff?.(result.spot,result.near);app.audio.effect(result.near?'search-cold':'search-dust');
   if(belowIt(result)){queue.length=0;if(current)hide();app.lastSaid=null;app.answer(app.ui.t('mischief-not-oven'))}
   // The last wrong nook the visitor will let pass says so at once, before the next one costs the thing.
   if(result.warn){queue.length=0;if(current)hide();line({type:'mischief-stir'})}}
  return result;
 }
 // A line of the house's own beside something in it (the canary's morning word), on the same paper slip.
 const aside=(text,at)=>{if(queue.length<6)queue.push({text,kind:at,at})};
 app.mischief={event,search,tick,aside,get line(){return current?.text??null},
  get busy(){return Boolean(current||queue.length)},get node(){return node}};
}
