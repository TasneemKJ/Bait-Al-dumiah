// The last stitch ends the seam by itself, a moment after the finger lifts, and the mended bear is looked at before it
// goes home in the hand (blind play, 2026-12-28: six of six were asked for two more presses and never saw it mended).
// An embroidery stays on the table when it is done, to look at or to sew again.
import * as sim from './simulation.js';

export const LAST_STITCH=.7,BEAR_SHOWN=3.2;
export function createSeamDone(app){
 let waited=0,step=null;
 return {tick(active,dt){
  const seam=active==='stitch'?sim.stitchStatus(app.state):null;
  const now=seam?.ready?'ready':seam?.phase==='finished'&&seam.mode==='mend'?'shown':null;
  if(now!==step){step=now;waited=0}if(!now)return;
  waited+=dt;if(waited<(now==='ready'?LAST_STITCH:BEAR_SHOWN))return;
  waited=0;if(now==='ready')app.dispatch('stitch-finish');else app.leaveWork('stitch');
 }};
}
