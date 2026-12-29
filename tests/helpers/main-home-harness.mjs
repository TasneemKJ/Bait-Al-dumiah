import {readFileSync} from 'node:fs';
import * as sim from '../../src/simulation.js';
import {DOLLS,ROOMS,SAVE_KEY,ACTIVITIES,ACTIVITY_ROOM,TEA_TABLE,HOUSE_THINGS} from '../../src/content.js';
import {createHomeSession} from '../../src/home-session.js';
import {createSharpness} from '../../src/sharpness.js';
import {createHomeUI} from '../../src/home-ui.js';
import {translate} from '../../src/i18n.js';
import {returnGreeting,waveSchedule,waveRoom} from '../../src/return-greeting.js';
import {homeDOM} from './home-dom.mjs';
import {appStore} from '../../src/app-store.js';
import {nextStep} from '../../src/objective-ui.js';
import {fifthRoomOpen,fifthRoomLocked,welcomeFifthRoom,clampImport} from '../../src/access.js';
import {visitorHush} from '../../src/render/visual-policy.js';
import {sceneObjectAction} from '../../src/object-ui.js';
import {wishKey} from '../../src/panels-ui.js';

// Executes the actual main wiring. Only browser/renderer adapters are replaced;
// simulation, save boundary, Home UI and emitted event callbacks are real.
export function bootHome({saved=null,preferences=null,readFails=false,writeFails=false,audioSucceeds=true,introHolds=false,store=appStore}={}){
 const {document,root}=homeDOM(),home=root,app=document.createElement('div'),host=document.createElement('div'),canvas=document.createElement('canvas');
 app.dataset.screen='home';host.hidden=true;host.inert=true;canvas.inert=true;canvas.setAttribute('aria-hidden','true');canvas.setAttribute('tabindex','-1');
 canvas.removeAttribute=name=>delete canvas.attributes[name];canvas.closest=()=>null;host.querySelector=()=>null;
 app.append(canvas,host,home);document.hidden=false;document.handlers={};document.addEventListener=(name,fn)=>document.handlers[name]=fn;
 const loading={remove(){this.removed=true}};document.querySelector=key=>({'#world':canvas,'#ui':host,'#home':home,'#app':app,'#loading':loading}[key]??null);
 const storage=new Map();if(saved!==null)storage.set(SAVE_KEY,saved);if(preferences!==null)storage.set(SAVE_KEY+'.preferences',preferences);const writes=[];
 const localStorage={getItem(key){if(readFails&&key===SAVE_KEY)throw Error('read');return storage.get(key)??null},setItem(key,value){if(writeFails)throw Error('quota');writes.push({key,value});storage.set(key,value)}};
 let accessPick=null,liveState=null;const reviewAsks=[],opens=[],visitLog=[],skips=[],window={handlers:{},addEventListener(name,fn){this.handlers[name]=fn}},audioEvents=[],renders=[],focuses=[],notices=[],welcomeEvents=[];let intro,nextFrame,now=0,pick,dispatch,ui,reloadCount=0,rendererError,resizeCallback,viewportSyncs=0;
 class Audio{constructor(){this.enabled=false;this.paused=false}async enable(){audioEvents.push('enable');this.enabled=audioSucceeds;return audioSucceeds}setPaused(value){this.paused=value;audioEvents.push(['paused',value])}mute(){audioEvents.push('mute');this.enabled=false}tick(){audioEvents.push('tick')}effect(){audioEvents.push('effect')}stopVoices(){}chime(){} }
 const noop=()=>{},adapter=()=>({update:noop,cancel:noop,clear:noop,collapse:noop,cancelDrag:noop,layout:noop,respond:noop});
 const greets=[],said=[];const world={picture:(s,use)=>use({width:1170,height:2532}),greet(id){greets.push(id)},setVisit(v){visitLog.push(v)},stirCurtain(){visitLog.push('stir')},canarySing(){visitLog.push('sing')},mischiefSpots:()=>[],renderer:{info:{render:{},memory:{}}},getPortraits:()=>({}),setEnabled:noop,syncViewport:()=>{viewportSyncs++;return true},focusRoom(id){focuses.push(id);return true},clearObjectSelection:noop,render(state,dt){renders.push({elapsed:state.elapsed,dt})},project:()=>null,home:noop,welcomeBack:times=>welcomeEvents.push(times),setPresentation:noop,introSkip(...args){skips.push(args);return true},orbit:noop,setTeaActive:noop,setStitchActive:noop,setChimeActive:noop,setPlacement:noop};
 const scope={sim,loadingStep:noop,storyStatus:sim.storyStatus,DOLLS,ROOMS,SAVE_KEY,ACTIVITIES,HOUSE_THINGS,ACTIVITY_ROOM,TEA_TABLE,visitorHush,inNativeApp:()=>false,useAppWording:noop,installTouchFeedback:noop,composeCard:()=>'data:image/png;base64,AAAA',cardLines:()=>({}),setHaptics:noop,appStore:store,askForReview:()=>reviewAsks.push('review'),fifthRoomOpen,fifthRoomLocked,welcomeFifthRoom,clampImport,downloadSave:noop,readSaveFile:async()=>null,createHomeSession,createSharpness,createHomeUI,returnGreeting,waveSchedule,waveRoom,localStorage,document,window,location:{search:'?debug=1',reload(){reloadCount++}},matchMedia:()=>({matches:false}),performance:{now:()=>now},requestAnimationFrame:fn=>{nextFrame=fn},createWorld(canvas,callbacks){pick=callbacks.onPick;rendererError=callbacks.onError;callbacks.onReady?.();return world},DollhouseAudio:Audio,
  createUI(host,getState,handler){dispatch=handler;liveState=getState;let warning;ui={selected:'lina',panel:null,placement:null,t:key=>translate(getState().settings.locale,key),n:String,
   objective:()=>nextStep(getState(),key=>translate(getState().settings.locale,key),String,null),setPortraits:noop,setActivityResult:noop,refresh:noop,tick:noop,toast:message=>notices.push(message),setSaveWarning(message){if(message&&message!==warning)notices.push(message);warning=message},collapseTools:noop,open(name='household'){opens.push(name);this.panel=name;handler('panel-state',name)},close(){this.panel=null;handler('panel-state',null)},clearPlacement(){this.placement=null},clearObject:noop};return ui},
  createFilmUI:()=>({open:noop,close:noop,active:false}),createIntroSound:()=>({start:noop,advance:noop,finish:noop}),createIntroUI(root,options){intro={starts:0,updates:0,active:false,start(){this.starts++;if(introHolds){this.active=true;return true}options.onFinish();return true},update(){if(this.active)this.updates++},skip(result={skipped:true,seconds:1,still:false}){if(!this.active)return;this.active=false;options.onFinish(result)},beat:0};return intro},
  createResidentLabel:adapter,createRoomViews:adapter,createKeyRing:adapter,createHouseAccess:(host,getState,options)=>{accessPick=options.onPick;return adapter()},createPorterBell:()=>({tick:noop,dispose:noop}),createObjectControls:adapter,createStoryUI:()=>({...adapter(),respond:m=>said.push(m)}),createTeaUI:adapter,createStitchUI:adapter,createChimeUI:adapter,createPlayfieldLayout:(host,fit,resize)=>{resizeCallback=resize;return{measure:noop}},bindPlacementEscape:noop,objectInfo:()=>null,wishKey,sceneObjectAction};
 // main.js is a thin composition root over the app-*.js modules; run them as one scope with imports and exports removed.
 const files=['speed-log','first-touch','news','app-feedback','tea-to-her','seam-done','app-view','cmd-home','cmd-camera','cmd-story','cmd-activities','cmd-house','cmd-save','cmd-store','app-commands','app-loop','debug-seam','idle-life','mischief-ui','start-trouble','main'];
 const source=files.map(name=>readFileSync(new URL(`../../src/${name}.js`,import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace(/^export /gm,'')).join('\n');new Function(...Object.keys(scope),source)(...Object.values(scope));
 const button=action=>home.all().find(node=>node.getAttribute('data-home-action')===action);
 return {said:()=>said,access:data=>accessPick(data),reviews:()=>reviewAsks.length,opens,visitLog,greeted:()=>greets,intro:()=>intro,skips,home,app,host,canvas,document,window,storage,writes,renders,audioEvents,focuses,notices,welcomeEvents,button,reloads:()=>reloadCount,viewportSyncs:()=>viewportSyncs,resize:()=>resizeCallback(),contextLost:()=>rendererError("context"),setReadFailure(value){readFails=value},dispatch:()=>dispatch,state:()=>window.dollhouse.state(),live:()=>liveState(),frame(time){now=time;nextFrame(time)},pick:data=>pick(data),ui:()=>ui,hidden(value){document.hidden=value;document.handlers.visibilitychange()},pagehide(){window.handlers.pagehide()},key(key,code=key){window.handlers.keydown({key,code,target:canvas,defaultPrevented:false,preventDefault(){}})}};
}
