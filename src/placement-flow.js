// The decor placer: which item is being placed or moved, and the room and slot it is aimed at.
import {slotTaken} from './simulation.js';
import {ROOMS} from './content.js';
import {placementMarkup} from './panels-ui.js';
import {button} from './shell-markup.js';

export function createPlacementFlow(host,getState,dispatch,{t,n,closeSheet}){
 let placement=null,moveId=null,room='kitchen',slot=0,byKey=false;
 // The lists come up only for someone who came here with the keyboard.
 host.addEventListener?.('keydown',()=>{byKey=true},true);host.addEventListener?.('pointerdown',()=>{byKey=false},true);
 const focusRoomPicker=()=>host.querySelector('#place-room')?.focus();
 const firstFreeSlot=()=>[0,1,2].find(i=>!slotTaken(getState(),room,i,moveId))??0;
 function render(){
  const root=host.querySelector('.placement');if(!root)return;root.hidden=!placement;if(!placement)return;
  root.innerHTML=placementMarkup(getState(),{t,n,button,placement,moveId,room,slot,hint:hint()});
 }
 // One line of words: open a room, touch a lit spot, or this room is full.
 function hint(){if(!host.dataset?.focusRoom)return 'placeHintHouse';
  return slotTaken(getState(),room,slot,moveId)?'placeHintFull':'placeHint'}
 const preview=()=>dispatch('placement-preview',{item:placement,room,slot,moveId});
 function begin(item,id,fromRoom,fromSlot){
  closeSheet();placement=item;moveId=id;room=fromRoom;slot=fromSlot;
  dispatch('placement',item);preview();render();if(byKey)focusRoomPicker();
 }
 function clear(){placement=null;moveId=null;render()}
 return {
  get item(){return placement},get moveId(){return moveId},render,clear,
  // A sheet opening over the placer cancels it, so the world never keeps a stale ghost.
  cancelIfActive(){if(!placement)return;clear();dispatch('placement-cancel')},
  // A new keepsake aims at a free spot: the room in view first, then the first room with space.
  chooseItem(id){const s=getState(),view=ROOMS.find(r=>r.id===host.dataset?.focusRoom)?.id;
   const rooms=[...new Set([view,'kitchen',...ROOMS.map(r=>r.id)].filter(Boolean))];
   const free=r=>[0,1,2].find(i=>!slotTaken(s,r,i));const at=rooms.find(r=>free(r)!==undefined)??'kitchen';
   begin(id,null,at,free(at)??0)},
  beginMove(id){const d=getState().decor.find(d=>d.id===id);if(!d)return false;
   dispatch('focus-room',d.room);begin(d.item,id,d.room,d.slot);return true},
  cancel(){clear();dispatch('placement-cancel')},
  confirm(){dispatch(moveId!==null?'relocate-object':'place',{id:moveId,item:placement,room,slot})},
  // A room touched while the thing is in the hand: it follows, onto the first free spot there.
  aimRoom(next){room=next;slot=firstFreeSlot();preview();render()},
  changeRoom(next){dispatch('focus-room',next);room=next;slot=firstFreeSlot();preview();render();
   if(byKey)focusRoomPicker()},
  changeSlot(next){slot=next;preview()},
 };
}
