// The App Store, as the page sees it. In the iPhone app TasKit answers through the bridge
// (public/tas-bridge.js, a verbatim copy of tas-engine/web/tas-bridge.js, loaded before the game):
// what is owned, the App Store's own prices, and buy/restore/manage. On the web there is no handler,
// so nothing is for sale and every room is open. Purchases are never written into the save.
import {NATIVE_HANDLER} from './native-app.js';
import {OPEN_ACCESS} from './access.js';

// The names in ios/BaitAlDumiah/BaitConfig.swift (persisted: never renamed).
export const APP_NAMES=Object.freeze({handler:NATIVE_HANDLER,bridge:'baitApp',boot:'__baitAppBoot'});
export const PRODUCTS=Object.freeze({fifthRoom:'fifthRoom',canaryMonthly:'canaryMonthly',canaryYearly:'canaryYearly'});

export function accessFrom(bridge){
 if(!bridge?.inApp)return OPEN_ACCESS;
 const fifthRoom=bridge.owns(PRODUCTS.fifthRoom);
 return {fifthRoom,canary:bridge.owns(PRODUCTS.canaryMonthly)||bridge.owns(PRODUCTS.canaryYearly),bought:fifthRoom};
}

export function createAppStore(w=globalThis){
 const listeners=new Set();
 const tell=()=>{for(const fn of listeners){try{fn()}catch{/* one listener's fault */}}};
 let bridge=null;
 try{if(typeof w?.createTasBridge==='function')bridge=w.createTasBridge({window:w,handler:APP_NAMES.handler,
  boot:APP_NAMES.boot,defaultProduct:PRODUCTS.fifthRoom,onUpdate:tell,onStatus:tell})}catch{bridge=null}
 // TasKit calls baitApp.update(u); the page bridge must exist under that name.
 if(bridge?.inApp)w[APP_NAMES.bridge]=bridge;
 const inApp=Boolean(bridge?.inApp);
 const store={
  inApp,bridge,
  get status(){return inApp?bridge.status:''},
  access:()=>accessFrom(bridge),
  owns:key=>inApp?bridge.owns(key):true,
  price:key=>inApp?(bridge.prices[key]||''):'',
  canary:()=>accessFrom(bridge).canary,
  // A purchase or a restore turns the session's rating ask off: the player has been at the shop.
  buy:key=>{store.session.off=true;return inApp&&bridge.buy(key)},
  restore:()=>{store.session.off=true;return inApp&&bridge.restore()},
  refresh:()=>inApp&&bridge.refresh(),
  openPage:name=>inApp&&bridge.openPage(name),
  // Apple's own sheet for changing or cancelling the plan.
  manage:()=>inApp&&bridge.post('manageSubscriptions'),
  // The app's share sheet takes one PNG (a data URL).
  share:dataURL=>inApp&&bridge.share(dataURL),
  // Settings' «قيّم اللعبة» / "Rate the game": this game's own review page (writeReview), never Apple's prompt.
  rate:()=>inApp&&bridge.post('writeReview'),
  // The store's rating ask (requestReview), at most once a session. askForReview decides when; TasKit still
  // keeps its own 90-day gap, and Apple decides whether to show anything.
  review(){
   const s=store.session;
   if(!inApp||s.asked||s.off||typeof bridge.requestReview!=='function')return false;
   s.asked=true;return Boolean(bridge.requestReview());
  },
  // A failed moment (a lost thing) turns the session's rating ask off.
  noteFailure(){store.session.off=true},
  // One page load is one session: asked, off (a failure or a purchase), pending (scheduled, not yet fired).
  session:{asked:false,off:false,pending:false},
  // A stale "buying" (the sheet was dismissed) gives the buttons back when the card opens again.
  clearStatus(){if(inApp&&bridge.status==='buying')bridge.status=''},
  onChange(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
 };
 // Prices sent before this script ran are lost unless the page asks again.
 store.refresh();
 return store;
}

// A won moment gets its quiet beat first: the ask comes after the moment has landed, never over it. If a card
// is still open then (quiet() is false), the ask waits for it to close.
export const REVIEW_PAUSE=4000,REVIEW_WAIT=1000;
export function askForReview(store,later=setTimeout,quiet=()=>true){
 const s=store?.session;
 if(!store?.inApp||!s||s.asked||s.off||s.pending)return false;
 s.pending=true;
 const go=()=>{
  if(s.asked||s.off){s.pending=false;return}
  if(!quiet()){later(go,REVIEW_WAIT);return}
  s.pending=false;store.review();
 };
 later(go,REVIEW_PAUSE);return true;
}
// Nothing on screen is waiting for the player's eye: no sheet, no story card, no visitor's line or notice, no intro,
// no film, no pause, no ritual in hand.
export function quietFor(app){
 return !(app?.ui?.panel||app?.storyUI?.feedback||app?.mischief?.busy||app?.notices?.length||app?.intro?.active||
  app?.filmActive||app?.state?.paused||app?.physicalActivity?.());
}

// The page's one store (the bridge global must exist once, before the game asks).
export const appStore=createAppStore();
