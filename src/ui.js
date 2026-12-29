import {physicalActivity} from './simulation.js';
import {settleIn} from './sheet-settle.js';
import {createUIEvents} from './ui-events.js';
import {shellMarkup,button} from './shell-markup.js';
import {setDock,prependNotice,wireSheet,focusOrigin,restoreFocus,applyDocumentState,syncHud,syncClue,
  createToaster,focusActivityControl,createPaper} from './hud-sync.js';
import {nextStep,opensFirst} from './objective-ui.js';
import {sheetMarkup} from './panels-ui.js';
import {createPlacementFlow} from './placement-flow.js';
import {objectInfo} from './object-ui.js';
import {avatarMarkup} from './resident-portraits.js';
import {translate,number} from './i18n.js';
export function createUI(host,getState,dispatch,{speed}={}){
 let panel=null,selected='lina',previousFocus=null,resetConfirm=false,portraits={};
 let activityResult=null,selectedObject=null,toolsExpanded=false,clueExpanded=true,readClue='',renderedPanel=null;
 const t=key=>translate(getState().settings.locale,key),n=value=>number(getState().settings.locale,value);
 const avatar=id=>avatarMarkup(id,portraits[id]);
 const placer=createPlacementFlow(host,getState,dispatch,{t,n,closeSheet:()=>close()});
 function build(){
  const s=getState();applyDocumentState(s,t);
  host.innerHTML=shellMarkup(s,{t,n,button,clueExpanded,toolsExpanded});
  const sheet=wireSheet(host,close);
  if(panel){renderPanel();sheet.showModal()}placer.render();tick();toaster.refresh();
 }
 function open(name,id){placer.cancelIfActive();panel=name;resetConfirm=false;if(id)selected=id;
  previousFocus=focusOrigin(host);toolsExpanded=false;setDock(host,false);
  renderPanel();settleIn(host.querySelector('#sheet'));dispatch('panel-state',name);
  // From its top: the last sheet's place was kept, and the new one opened half way down (2026-12-29).
  host.querySelector('#sheet').scrollTop=0;host.querySelector('#sheet [data-action="close"]').focus()}
 function close(){host.querySelector('#sheet')?.close();panel=null;renderedPanel=null;resetConfirm=false;
  toaster.leave();dispatch('panel-state',null);
  restoreFocus(host,previousFocus,Boolean(physicalActivity(getState())))}
 function renderPanel(){
  const s=getState(),root=host.querySelector('#sheet-content');if(!panel)return;
  // Re-rendering the same sheet keeps its latest notice, so a collected reward stays visible.
  const notice=renderedPanel===panel?root.querySelector('.panel-notice')?.textContent:null;renderedPanel=panel;
  root.innerHTML=sheetMarkup(panel,s,{t,n,button,avatar,selected,selectedObject,activityResult,resetConfirm,speed});
  if(notice)prependNotice(root,notice);toaster.refresh();
 }
 const paper=createPaper(host,getState,{setClue,busy:()=>Boolean(panel||placer.item)});
 function tick(){syncHud(host,getState(),{t,n,panel,placement:placer.item,selected});paper.tick()}
 const toaster=createToaster(host,()=>panel),toast=message=>toaster.show(message);
 function refresh(){if(panel)host.querySelector('#sheet')?.close();build()}
 function setTools(expanded){toolsExpanded=expanded;setDock(host,expanded);dispatch('tools-state',expanded)}
 function setClue(expanded){const read=syncClue(host,t,expanded,readClue);
  if(read===null)return;clueExpanded=expanded;readClue=read}
 const asking=()=>opensFirst(nextStep(getState(),t,n,host.dataset.focusRoom));
 function unfoldQuestion(){const asks=asking(),was=clueExpanded;paper.turn(asks);tick();return asks&&!was}
 const unbindEvents=createUIEvents(host,{dispatch,open,close,renderPanel,panelOpen:()=>Boolean(panel),
  toggleTools:()=>setTools(!toolsExpanded),toggleClue:()=>paper.turn(!clueExpanded),
  unfoldQuestion,paperActs:()=>!asking(),select(id){selected=id;dispatch('select',id);renderPanel();
   host.querySelector(`[data-action="select"][data-id="${id}"]`)?.focus()},
  chooseItem:placer.chooseItem,cancelPlacement:placer.cancel,confirmPlacement:placer.confirm,
  askReset(on){resetConfirm=on;renderPanel();
   if(on)host.querySelector('.reset-section')?.scrollIntoView?.({block:'end',
    behavior:getState().settings.reducedMotion?'auto':'smooth'})},
   changeRoom:placer.changeRoom,changeSlot:placer.changeSlot});build();
 return {paperSpeaking:paper.speaking,hushPaper:paper.hush,foldPaper:()=>paper.turn(false),tellPaper:paper.tell,
  collapseTools(){if(toolsExpanded)setTools(false)},
  openObject(key){if(!objectInfo(getState(),key))return false;selectedObject=key;open('object');return true},
  clearObject(){selectedObject=null},beginMove:placer.beginMove,get moveId(){return placer.moveId},
  open,close,refresh,tick,toast,renderPanel,setSaveWarning:toaster.setWarning,
  objective:()=>nextStep(getState(),t,n,host.dataset.focusRoom),
  clearPlacement:placer.clear,aimRoom:placer.aimRoom,
  setActivityResult(result){activityResult=result;
   const choice=host.querySelector('#sheet [data-choice]:focus')?.dataset.choice;renderPanel();
   focusActivityControl(host,result,choice)},
  setPortraits(values){portraits=values??{};if(panel==='household')renderPanel()},
  setSelected(id){selected=id;tick()},
  get selected(){return selected},get panel(){return panel},get placement(){return placer.item},
  get t(){return t},get n(){return n},dispose(){paper.dispose();toaster.dispose();unbindEvents()}};
}
