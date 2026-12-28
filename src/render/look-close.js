// Looking close (2026-12-22): a chosen thing fills the picture. Letting it go gives back the very view it was chosen
// from (2026-12-24): the game moves the camera only for a thing the player touched, and puts it back where it was.
const eyeOf=(camera,controls)=>['x','y','z'].map(k=>camera.position[k]-controls.target[k]);
// Where the player's own view stands: where a glide is going, or the live pose with its pan and zoom.
function ownView({camera,controls,cameraMove,focusPose}){
 if(cameraMove.active)return focusPose();
 const {left,right,top,bottom}=camera,height=top-bottom;
 return {target:controls.target.toArray(),eyeOffset:eyeOf(camera,controls),zoom:camera.zoom,height,
  aspect:(right-left)/height};
}
export const lookApi=w=>{
 const {objects,st,working,cameraMove,focusPose}=w;
 const glide=pose=>{st.panBase=null;if(!working())cameraMove.moveTo(pose,st.reducedMotion)};
 return {selectObject(key,state){if(state)objects.sync(state);if(!objects.select(key))return false;
  if(state)objects.sync(state);
  if(!working()){if(!st.lean)st.back=ownView(w);st.lean=key;glide(focusPose())}return true},
  clearObjectSelection(){objects.clear();if(!st.lean)return;
   st.lean=null;const back=st.back??focusPose();st.back=null;glide(back)}};
};
// What one finger may do to the view. In a close-up it only touches: before, a touch cancelled the glide and the
// phone's pan limits pushed the picture sideways under the finger.
export const panRules=({phone,lean})=>({pan:phone&&!lean,rotate:!lean,clamp:phone&&!lean});
// A room may settle round its papers for a moment after it is opened; after that only the player moves it.
export const SETTLE_MS=1500;
export const settling=st=>performance.now()<(st.settleBy??0);
export const letSettle=st=>{st.settleBy=performance.now()+SETTLE_MS;st.back=null};
