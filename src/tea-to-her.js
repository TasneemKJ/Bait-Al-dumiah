// The tea a doll wished for is carried to her: the tray is seen going, then the view is hers while she drinks, then the
// whole house is seen again (blind play, 2026-12-28: four of four never saw anyone drink it). A tea poured for practice
// stays at the table, to pour again.
import * as sim from './simulation.js';

export const TRAY_SECONDS=1.1;
export function createTeaToHer(app){
 let servedFor=0,watched=null;
 function carry(dt){
  const {phase,result}=sim.teaStatus(app.state)??{},wish=phase==='served'&&result?.wish;
  servedFor=wish?servedFor+dt:0;if(!wish||servedFor<TRAY_SECONDS)return;
  servedFor=0;app.leaveWork('tea');
  if(app.world?.focusDoll?.(wish)){app.host.dataset.focusDoll=watched=wish;app.host.dataset.focusRoom=''}
  app.roomViews.update();app.answer(app.ui.t('teaSuccess'));
 }
 // Unless the player has already gone somewhere.
 function backToTheHouse(){
  if(sim.teaDrunkBy(app.state)===watched)return;
  const stays=app.host.dataset.focusDoll===watched&&!app.panelOpen&&!app.host.dataset.objectSelected;
  watched=null;if(stays)app.dispatch('camera');
 }
 return {tick(active,dt){if(active==='tea')carry(dt);else if(watched&&!active)backToTheHouse()}};
}
