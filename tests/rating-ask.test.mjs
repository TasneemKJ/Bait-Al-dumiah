// The store's rating ask (requestReview): after a won moment only, once a session, never after a failure or a
// purchase in it, and never over an open card (it waits for the card to close).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createAppStore,askForReview,quietFor,REVIEW_PAUSE,REVIEW_WAIT,APP_NAMES} from '../src/app-store.js';

const src=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
function page({inApp=true}={}){
 const posts=[],w={posts};
 if(inApp)w.webkit={messageHandlers:{[APP_NAMES.handler]:{postMessage:m=>posts.push(m)}}};
 vm.runInNewContext(readFileSync(new URL('../public/tas-bridge.js',import.meta.url),'utf8'),{window:w});
 return w;
}
const types=w=>w.posts.map(p=>p.type);

test('the ask is asked once a session: a second won moment schedules nothing',()=>{
 const w=page(),store=createAppStore(w),later=[];w.posts.length=0;
 assert.equal(askForReview(store,(fn,ms)=>later.push([fn,ms])),true);
 assert.equal(later[0][1],REVIEW_PAUSE);
 later[0][0]();assert.deepEqual(types(w),['requestReview']);
 assert.equal(askForReview(store,(fn,ms)=>later.push([fn,ms])),false);
 assert.equal(later.length,1,'no second ask this session');
});

test('never after a failure in the session',()=>{
 const w=page(),store=createAppStore(w),later=[];
 store.noteFailure();
 assert.equal(askForReview(store,(fn)=>later.push(fn)),false);
 assert.equal(later.length,0);
});

test('never after a purchase or a restore in the session',()=>{
 const w=page(),store=createAppStore(w),later=[];
 store.buy('fifthRoom');
 assert.equal(askForReview(store,(fn)=>later.push(fn)),false);
 const w2=page(),s2=createAppStore(w2),later2=[];
 s2.restore();assert.equal(askForReview(s2,(fn)=>later2.push(fn)),false);
 assert.equal(later.length+later2.length,0);
});

test('a pending ask is dropped when a failure comes before it fires',()=>{
 const w=page(),store=createAppStore(w),later=[];w.posts.length=0;
 askForReview(store,(fn,ms)=>later.push([fn,ms]));
 store.noteFailure();later[0][0]();
 assert.deepEqual(types(w),[],'nothing posted');
});

test('the ask waits for an open card to close, then asks',()=>{
 const w=page(),store=createAppStore(w),later=[];let open=true;w.posts.length=0;
 askForReview(store,(fn,ms)=>later.push([fn,ms]),()=>!open);
 later[0][0]();
 assert.deepEqual(types(w),[],'not over the card');
 assert.equal(later[1][1],REVIEW_WAIT,'checks again later');
 open=false;later[1][0]();
 assert.deepEqual(types(w),['requestReview']);
});

test('quietFor: a sheet, a story card, a mischief line, a notice, the intro or a pause keeps it waiting',()=>{
 assert.equal(quietFor({}),true);
 assert.equal(quietFor({ui:{panel:'settings'}}),false);
 assert.equal(quietFor({storyUI:{feedback:{message:'x',complete:true}}}),false);
 assert.equal(quietFor({mischief:{busy:true}}),false);
 assert.equal(quietFor({notices:['x']}),false);
 assert.equal(quietFor({intro:{active:true}}),false);
 assert.equal(quietFor({filmActive:true}),false);
 assert.equal(quietFor({state:{paused:true}}),false);
});

test('the call sites: a found item and the story’s end ask through quietFor, and a loss is a failure',()=>{
 assert.match(src('mischief-ui.js'),/line\(\{type:'mischief-found',item:result\.item\}\);app\.save\(\);app\.ui\.tick\(\);\s*askForReview\(appStore,setTimeout,\(\)=>quietFor\(app\)\)\}/);
 assert.match(src('mischief-ui.js'),/if\(e\.type==='mischief-lost'\)\{appStore\.noteFailure\(\);/);
 assert.match(src('cmd-story.js'),/if\(result\.chapterComplete&&sim\.storyStatus\(app\.state\)\.finished\)askForReview\(appStore,setTimeout,\(\)=>quietFor\(app\)\)/);
 assert.match(src('story-ui.js'),/get feedback\(\)\{return feedback\}/);
});
