import * as T from 'three';
// A face of bisque barely moves: the corners of the lips and the cheeks, the brows, and the lids that close over the
// beads. Blender modelled each as a step from rest (blink, smile, brow); a mood is how much of each.
export const MOODS={content:[0,0],comforted:[.45,.10],delighted:[1,-.35],sleepy:[-.10,-.15],worried:[-.75,1]};
const pose=(face,name,much)=>{for(const m of face){const i=m.morphTargetDictionary?.[name];
 if(i!==undefined)m.morphTargetInfluences[i]=much}};
export function wearMood(v,mood,dt,still){
 const [smile,brow]=MOODS[mood]??MOODS.content,step=Math.max(0,Number.isFinite(dt)?dt:0);v.mood??={smile:0,brow:0};
 for(const [name,goal] of [['smile',smile],['brow',brow]]){let x=still?goal:T.MathUtils.damp(v.mood[name],goal,9,step);
  if(Math.abs(x-goal)<1e-4)x=goal;v.mood[name]=x;pose(v.face,name,x)}
}
// Shut, the lid goes a hair past the rim of the bead, so no light stands between them.
const SHUT=1.13;
// 1: open as she was made; .12 and below: shut.
export function closeEyes(v,openness){
 const open=Number.isFinite(openness)?T.MathUtils.clamp(openness,0,1):1;
 v.lids=Math.min(1,(1-open)/.88)*SHUT;pose(v.face,'blink',v.lids);
}
