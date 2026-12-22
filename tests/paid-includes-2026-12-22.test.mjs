// Bait is a paid game (owner, 2026-12-22): its price opens a named list, The Fifth Room and the canary.
// A room added later is its own purchase, so the list is fixed by name. The room is played open, as on the
// web: it is never handed over at once with free mendings, which was the old purchase's welcome.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createAppStore,APP_NAMES,PRODUCTS,INCLUDED} from '../src/app-store.js';
import {fifthRoomLocked,welcomeFifthRoom,doorCost} from '../src/access.js';
import {createState} from '../src/simulation.js';
import {DOOR_STEPS} from '../src/content.js';
import {ringKeys} from '../src/key-ring.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const swiftIncluded = (src) => (/includedKeys: \[([^\]]*)\]/.exec(src)?.[1] || "").split(",").map((x) => x.trim().replace(/^Catalog\./, "").replace(/\.key$/, "")).filter(Boolean).sort();
function app(owned={}){
 const w={webkit:{messageHandlers:{[APP_NAMES.handler]:{postMessage(){}}}},[APP_NAMES.boot]:{owned}};
 vm.runInNewContext(read('public/tas-bridge.js'),{window:w});return createAppStore(w);
}
test('the Fifth Room and the canary are here with no purchase',()=>{
 assert.deepEqual(app().access(),{fifthRoom:true,canary:true,bought:false});
});
test('the app saying they are owned does not hand the room over: it is opened by playing',()=>{
 const a=app({fifthRoom:true,canaryMonthly:true,canaryYearly:true}).access(),s=createState();
 assert.equal(a.bought,false);assert.equal(fifthRoomLocked(s,a),false);
 assert.equal(welcomeFifthRoom(s,a),false);assert.equal(s.door,0);
 for(const step of DOOR_STEPS)assert.equal(doorCost(step,a),step.cost);
});
test('the page and the app name the same included content',()=>{
 assert.deepEqual(swiftIncluded(read('ios/BaitAlDumiah/BaitConfig.swift')),[...INCLUDED].sort());
 assert.ok(INCLUDED.every(k=>k in PRODUCTS));
});
test('a product that is not on the list stays locked until it is bought',()=>{
 assert.equal(app().owns('aLaterRoom'),false);
});
test('with nothing on sale the store is in neither the key ring nor Settings',()=>{
 const st=app(),s=createState();s.day=5;assert.equal(st.sells,false);
 assert.ok(!ringKeys(s,{store:st.sells}).some(k=>k.action==='panel-store'));
 assert.match(read('src/main.js'),/store:\(\)=>appStore\.sells/);
 assert.match(read('src/panels-ui.js'),/appStore\.sells\?`<div\s+class="setting-row"><span>\$\{t\('storeSettings'\)/);
});
