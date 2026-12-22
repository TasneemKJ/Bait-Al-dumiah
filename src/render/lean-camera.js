// Looking close: one thing of the house fills the picture. Its width takes LEAN_FILL of the screen, unless its height
// would leave the free playfield between the task card above and the paper below; then its height decides.
export const LEAN_FILL=.58;
// The screen the picture may use: below the task card, above the ribbon and what is in the hand.
export function leanRoom(w,h){
 const phone=w<700&&h>w,short=h<560;
 return {top:phone?150:short?40:110,bottom:phone?Math.min(300,Math.round(h*.36)):short?120:190};
}
export function leanFraming(width,height,center,size,fill=LEAN_FILL,room=leanRoom){
 const w=Number.isFinite(width)?Math.max(1,width):390,h=Number.isFinite(height)?Math.max(1,height):844,aspect=w/h;
 const {top,bottom}=room(w,h);
 const usable=Math.max(120,h-top-bottom),zoom=1.8;
 const span=Math.max(size[0]/fill/aspect,size[1]*1.15*h/usable);
 const offset=((top+usable/2)/h-.5)*span;
 return {height:span*zoom,zoom,aspect,target:[center[0],center[1]+offset,center[2]]};
}
// Placing: the room's floor lies in the free part of the screen, wall to wall, so every lit spot can be touched.
export const FLOOR=[4.3,2.2,1];
// The task card steps aside while a thing is in the hand; only the clock above and one strip of words below stay.
export function floorRoom(w,h){return h<560?{top:20,bottom:90}:{top:130,bottom:Math.round(h*.2)}}
export function floorFraming(width,height,room,origin=[0,0,0]){
 return leanFraming(width,height,[origin[0]+room.x,origin[1]+room.y+.95,origin[2]+1.2],FLOOR,.96,floorRoom);
}
// The front of the house opens for a thing on the back wall: the near plane slides past the front drape and pillar, and
// slides back when the player lets go. `centre` is a world point, `forward` the unit view direction.
export const OPEN_ROOM=1.35;
export function openNear(base,eye,forward,centre,size){
 if(!centre)return base;
 return Math.max(base,centre.reduce((d,v,i)=>d+(v-eye[i])*forward[i],0)-size[2]/2-OPEN_ROOM);
}
