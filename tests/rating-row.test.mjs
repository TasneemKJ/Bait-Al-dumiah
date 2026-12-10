// Settings «قيّم اللعبة» / "Rate the game": the app only, on the title preferences and in the in-game Settings,
// posting writeReview (this game's review page), never requestReview.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {appInfoMarkup} from '../src/app-info.js';
import {button} from '../src/shell-markup.js';
import {translate} from '../src/i18n.js';
import {createAppStore,APP_NAMES} from '../src/app-store.js';

const src=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const ctx=lang=>({t:key=>translate(lang,key),button});
function page({inApp=true}={}){
 const posts=[],w={posts};
 if(inApp)w.webkit={messageHandlers:{[APP_NAMES.handler]:{postMessage:m=>posts.push(m)}}};
 vm.runInNewContext(readFileSync(new URL('../public/tas-bridge.js',import.meta.url),'utf8'),{window:w});
 return w;
}

test('the in-game Settings carry «قيّم اللعبة» / "Rate the game" above the small print, in the app only',()=>{
 assert.equal(translate('ar','rateGame'),'قيّم اللعبة');
 assert.equal(translate('en','rateGame'),'Rate the game');
 for(const lang of ['en','ar']){
  const html=appInfoMarkup(ctx(lang),{inApp:true,haptics:true});
  assert.match(html,/data-action="store-rate"/);
  assert.ok(html.includes(translate(lang,'rateGame')),lang);
  assert.ok(html.indexOf('store-rate')<html.indexOf('app-pages'),'above Support and Privacy');
 }
 assert.doesNotMatch(appInfoMarkup(ctx('en'),{inApp:false,haptics:true}),/store-rate/,'never on the web');
});

test('the title preferences carry the same row, in the app only',()=>{
 const home=src('src/home-ui.js'),main=src('src/main.js');
 assert.match(home,/const rate=button\('rate',\(\)=>dispatch\('home-rate'\)\)/);
 assert.match(home,/\.\.\.\(canRate\?\[rate\]:\[\]\)/,'appended only when canRate');
 assert.match(home,/rate\.textContent=t\('rateGame'\)/);
 assert.match(main,/canRate:appStore\.inApp/);
 assert.match(src('src/cmd-home.js'),/'home-rate':\(\)=>\{appStore\.rate\(\);return;\}/);
});

test('the row is routed to the store, which posts writeReview and never requestReview',()=>{
 assert.match(src('src/ui-events.js'),/IDS=\['focus-doll','begin-activity','restore-room','store-buy','store-page','store-rate'\]/);
 assert.match(src('src/cmd-store.js'),/'store-rate':app=>\{appStore\.rate\(\);return;\}/);
 const w=page(),store=createAppStore(w);w.posts.length=0;
 assert.equal(store.rate(),true);
 assert.deepEqual(w.posts.map(p=>p.type),['writeReview']);
 assert.equal(createAppStore(page({inApp:false})).rate(),false,'nothing on the web');
 assert.doesNotMatch(src('src/app-store.js'),/requestReview\(\)\s*\{[^}]*rate/);
});

test('the app config names the game’s App Store ID (the review page)',()=>{
 assert.match(src('ios/BaitAlDumiah/BaitConfig.swift'),/appStoreID: "6834162759"/);
});

// Found in play: the title's row sent nothing, because only listed commands run before the house is entered.
test('the title row’s command is allowed before the house is entered',()=>{
 assert.match(src('src/app-commands.js'),/const BEFORE_ENTRY=\[[^\]]*'home-rate'/);
});

test('the in-game Settings link to the other Tas games, in the app only',()=>{
 assert.equal(translate('ar','moreGames'),'ألعاب أخرى من Tas Games');
 assert.equal(translate('en','moreGames'),'More games by Tas Games');
 for(const lang of ['en','ar']){
  const html=appInfoMarkup(ctx(lang),{inApp:true,haptics:true});
  assert.match(html,/data-action="store-page"[^>]*data-id="more"|data-id="more"[^>]*data-action="store-page"/,lang);
  assert.ok(html.includes(translate(lang,'moreGames')),lang);
 }
 assert.doesNotMatch(appInfoMarkup(ctx('en'),{inApp:false,haptics:true}),/data-id="more"/,'never on the web');
 assert.match(src('ios/BaitAlDumiah/BaitConfig.swift'),/"more": SiteLinks\.moreGames/,'the app knows the page');
});
