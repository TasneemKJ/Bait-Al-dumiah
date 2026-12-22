// Looking close: one thing of the house fills the picture. Its width takes LEAN_FILL of the screen, unless its height
// would leave the free playfield between the task card above and the paper below; then its height decides.
export const LEAN_FILL=.58;
// The screen the picture may use: below the task card, above the ribbon and what is in the hand.
export function leanRoom(w,h){
 const phone=w<700&&h>w,short=h<560;
 return {top:phone?150:short?40:110,bottom:phone?Math.min(300,Math.round(h*.36)):short?120:190};
}
export function leanFraming(width,height,center,size){
 const w=Number.isFinite(width)?Math.max(1,width):390,h=Number.isFinite(height)?Math.max(1,height):844,aspect=w/h;
 const {top,bottom}=leanRoom(w,h);
 const usable=Math.max(120,h-top-bottom),zoom=1.8;
 const span=Math.max(size[0]/LEAN_FILL/aspect,size[1]*1.15*h/usable);
 const offset=((top+usable/2)/h-.5)*span;
 return {height:span*zoom,zoom,aspect,target:[center[0],center[1]+offset,center[2]]};
}
// The front of the house opens for a thing on the back wall: the near plane slides past the front drape and pillar, and
// slides back when the player lets go. `centre` is a world point, `forward` the unit view direction.
export const OPEN_ROOM=.95;
export function openNear(base,eye,forward,centre,size){
 if(!centre)return base;
 return Math.max(base,centre.reduce((d,v,i)=>d+(v-eye[i])*forward[i],0)-size[2]/2-OPEN_ROOM);
}
