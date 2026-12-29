// The tea a doll wished for is carried to her: the tray is seen going, then the view is hers while she drinks, then the
// whole house is seen again (blind play, 2026-12-28: four of four never saw anyone drink it). A tea poured for practice
// stays at the table, to pour again. A wish answered from her card is seen the same way (two of two, 2026-12-29).
import * as sim from './simulation.js';
import {buttonsWord,number} from './locale-data.js';

export const TRAY_SECONDS=1.1;
// The picture shows her drinking; the line says only what it cannot: what she gave, and once what that is for.
export const teaThanks=(t,locale,earned,first)=>t(first?'teaSuccessFirst':'teaSuccess')
 .replace('{n}',number(locale,earned)+' '+buttonsWord(locale,earned));
// A tea with somewhere to go: a wish, or the guest's cup (asked to touch the tray twice, two of two, 2026-12-29).
export const teaGoing=tea=>tea?.phase==='served'&&Boolean(tea.result?.wish||tea.mode==='guest');
export function createTeaToHer(app){
 let servedFor=0,watched=null;
 function carry(dt){
  const tea=sim.teaStatus(app.state),going=teaGoing(tea);
  servedFor=going?servedFor+dt:0;if(!going||servedFor<TRAY_SECONDS)return;
  const {result}=tea,{wish}=result;if(!wish){servedFor=0;app.leaveWork('tea');return}
  const earned=(result.reward??0)+(result.bonus??0),first=app.state.cares===1;
  servedFor=0;app.leaveWork('tea');
  if(app.world?.focusDoll?.(wish)){app.host.dataset.focusDoll=watched=wish;app.host.dataset.focusRoom=''}
  app.roomViews.update();if(earned)app.answer(teaThanks(app.ui.t,app.state.settings.locale,earned,first));
 }
 // A wish answered: the view goes to her, also from another room (the nap and the game went by unseen upstairs while
 // the sitting room was in view, three of three beginners, 2026-12-29). Beside her already, it stays where it is.
 function see(id){
  const {focusRoom,focusDoll}=app.host.dataset;
  if(focusDoll===id||focusRoom===sim.dollRoom(app.state,id)||!app.world?.focusDoll?.(id))return;
  app.host.dataset.focusDoll=watched=id;app.host.dataset.focusRoom='';app.roomViews.update();
 }
 const busy=id=>app.state.dolls.some(d=>d.id===id&&d.action!=='idle'&&d.actionUntil>app.state.elapsed);
 // Unless the player has already gone somewhere.
 function backToTheHouse(){
  if(busy(watched))return;
  const stays=app.host.dataset.focusDoll===watched&&!app.panelOpen&&!app.host.dataset.objectSelected;
  watched=null;if(stays)app.dispatch('camera');
 }
 return {see,tick(active,dt){if(active==='tea')carry(dt);else if(watched&&!active)backToTheHouse()}};
}
