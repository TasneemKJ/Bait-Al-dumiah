// A world drawn in node on a counting chip, at the start state unless a state is given.
import '../dolls.mjs';
import {countingChip,page} from '../counting-chip.mjs';
import {createWorld} from '../../../src/render/world.js';
import {createState} from '../../../src/simulation.js';
export function buildWorld(t,state=createState()){
 page(t,2);const chip=countingChip({width:786,height:1704});
 let up=false,frames=0;
 const world=createWorld(chip.canvas(),{onPick(){},onError(e){throw new Error(e)},onReady(){up=true},quality:'auto'});
 const frame=()=>{state.elapsed+=1/60;world.render(state,1/60,null)};while(!up&&frames++<2000)frame();
 return {world,state,frame};
}
