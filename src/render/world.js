import {buildScene,disposeScene} from './world-scene.js';
import {ROOMS} from '../content.js';
import {leanFraming,floorFraming} from './lean-camera.js';
import {bindScenePointers,firstHit,nearestTarget} from './world-pointers.js';
import {applyWorkActivity} from './world-work.js';
import {cameraApi} from './world-camera.js';
import {renderFrame} from './world-frame.js';
import {takePicture} from './world-picture.js';
import {visualStatus} from './world-status.js';
import {houseFraming,homeFraming} from './house-framing.js';
import {portraitFraming} from './doll-camera.js';
import * as T from 'three';
import {createWorkPicking} from './work-picking.js';
import {createTapGesture} from '../pointer-gesture.js';
import {teaFraming} from './tea-camera.js';
import {stitchFraming} from './stitch-camera.js';
import {chimeFraming} from './chime-camera.js';
import {createCameraMove} from './camera-motion.js';
import {createRoomPresentation} from './room-presentation.js';
import {lookApi,letSettle,settling} from './look-close.js';

// The camera pose for what the player is looking at: a ritual table, a resident, a room or the whole house.
function focusPoseFor(st,canvas,residents,house,presentation,objects){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(st.chimeActive)return chimeFraming(w,h);if(st.teaActive)return teaFraming(w,h,st.fewCups);
 if(st.stitchActive)return stitchFraming(w,h,st.mending);
 const near=st.lean&&objects.closeUp(st.lean);
 if(near)return {...leanFraming(w,h,house.root.localToWorld(new T.Vector3(...near.at)).toArray(),near.size,near.fill),
  ...(near.eye&&{eyeOffset:near.eye})};
 if(st.placement&&st.focusedRoom)
  return floorFraming(w,h,ROOMS.find(r=>r.id===st.focusedRoom),house.root.position.toArray());
 const p=st.focusedDoll?residents.position(st.focusedDoll):null;
 if(p){p.add(house.root.position);return portraitFraming(w,h,p.toArray())}
 if(st.homeStage&&!st.focusedRoom)return homeFraming(w,h,st.homeStage);
 return houseFraming(w,h,st.focusedRoom,st.subject?{...presentation.value,subject:st.subject}:presentation.value);
}
// The story object under a screen point, or null outside the canvas.
// A finger is wider than a doll's teacup: a tap that misses every object still takes the nearest one whose
// centre lies within PICK_SLOP CSS pixels on screen (2026-11-14, owner: "most things are not tappable").
const PICK_SLOP=36,GIVE_SLOP=60,pickPoint=new T.Vector3();
function pickObject({canvas,camera,ray,mouse,objects},x,y){
 const rect=canvas.getBoundingClientRect();
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)return null;
 mouse.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);ray.setFromCamera(mouse,camera);
 const hit=firstHit(ray.intersectObjects(objects.targets,false))?.userData.object;
 if(hit)return hit;
 let best=null,bestD=PICK_SLOP*PICK_SLOP;
 for(const target of objects.targets){
  if(!target.userData.object)continue;
  target.getWorldPosition(pickPoint).project(camera);
  if(pickPoint.z<-1||pickPoint.z>1)continue;
  const dx=rect.left+(pickPoint.x+1)/2*rect.width-x,dy=rect.top+(1-pickPoint.y)/2*rect.height-y,d=dx*dx+dy*dy;
  if(d<bestD){bestD=d;best=target.userData.object}
 }
 return best;
}
// The doll under a screen point: a thing in the hand can be offered to her.
function pickDoll({canvas,camera,ray,mouse,residents},x,y){
 const r=canvas.getBoundingClientRect();if(!Number.isFinite(x)||!Number.isFinite(y))return null;
 mouse.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(mouse,camera);
 // A thing let go beside her is for her: a finger covers what it holds.
 return (firstHit(ray.intersectObjects(residents.targets,false))??
  nearestTarget(residents.targets,camera,r,x,y,GIVE_SLOP))?.userData.doll??null;
}
// A point in the house's own space, in CSS pixels on the page (null when there is none).
function screenPoint(canvas,camera,house,p){if(!p)return null;house.root.updateWorldMatrix(true,false);
 p.applyMatrix4(house.root.matrixWorld).project(camera);const r=canvas.getBoundingClientRect();
 return {x:r.left+(p.x+1)/2*r.width,y:r.top+(1-p.y)/2*r.height}}
// The canary (the App Store's answer, never saved): present or not, a song, and a point above its cage.
const canaryApi=(canary,canvas,camera,house)=>({setCanary(on){canary.setPresent(on)},
 canarySing(t,soft){canary.sing(t,soft)},canaryPoint(){return canary.root.visible?screenPoint(canvas,camera,house,
  canary.root.position.clone().add(new T.Vector3(0,.55,0))):null}});
// The midnight visitor: a found thing flies home, a wrong place puffs; points are for the caption.
function mischiefApi({mischief},canvas,camera,house,objects){
 // A story object that doubles as a hiding place (the quilt) answers from its own touch volume.
 mischief.setPropPoint(id=>objects.targets.find(o=>o.userData.object==='prop:'+id)?.position.clone()??null);
 return {mischiefFound(item,spot){mischief.found(item,spot)},mischiefPuff(spot,near){mischief.puff(spot,near)},
  walkPrints(){mischief.walk()},
  mischiefPoint(kind,id){return screenPoint(canvas,camera,house,mischief.point(kind,id))},
  mischiefSpots(){return mischief.targets.map(t=>({key:t.userData.nook,room:t.userData.room,
   ...screenPoint(canvas,camera,house,t.position.clone())}))}};
}
function fitViewport(canvas,camera,renderer,height){
 const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/Math.max(1,h);
 camera.left=-height*aspect/2;camera.right=height*aspect/2;camera.top=height/2;camera.bottom=-height/2;
 camera.updateProjectionMatrix();renderer.setSize(w,h,false);
}

// The music box key (src/render/music-boxes.js): carrying it lifts it, and where a box or the key is on screen.
const musicApi=(boxes,canvas,camera)=>({holdKey:on=>boxes.hold(on),
 musicPoint(kind,id){const p=boxes.point(kind,id);if(!p)return null;p.project(camera);
  const r=canvas.getBoundingClientRect();return {x:r.left+(p.x+1)/2*r.width,y:r.top+(1-p.y)/2*r.height}}});
// Things that answer a touch by themselves: the fountain's water and the beads of the tune.
// Her tin stands on the shelf to the left of where she stands.
const TIN_SIDE=-1;
const answersApi=({storyProps,courtyard,residents})=>({strumPins:storyProps.strum,
 stirWater:courtyard.stirWater,tellTin(){storyProps.tinStirs();residents.glance('lina',TIN_SIDE)}});
// Home's own framing and room backdrop (house-framing.js, home-backdrop.js); null on Play glides back.
const homeStageApi=({st,working,resize,cameraMove,focusPose})=>({setHomeStage(stage){
 const was=JSON.stringify(st.homeStage??null);st.homeStage=stage?{rtl:Boolean(stage.rtl)}:null;
 if(JSON.stringify(st.homeStage)===was||working())return;
 resize();cameraMove.moveTo(focusPose(),st.reducedMotion||Boolean(stage))}});
function panStart(cameraMove,controls,st,working){
 return ()=>{cameraMove.cancel();if(!working()&&!st.homeStage)st.panBase={y:controls.target.y,z:controls.target.z}};
}
// A thing in the hand: the floor of the open room comes into view with its free spots lit.
const placingApi=({st,cameraMove,focusPose},slots,preview)=>({setPlacement(item){
 st.placement=item;slots.setActive(item);
 if(!item){st.previewPose=null;preview.clear();return}
 st.lean=null;st.subject=null;letSettle(st);cameraMove.moveTo(focusPose(),st.reducedMotion)}});
// What lies under a screen point: a thing of the house, or a doll.
const pointApi=(parts,off)=>({objectAt:(x,y)=>off()?null:pickObject(parts,x,y),
 dollAt:(x,y)=>off()?null:pickDoll(parts,x,y)});
export function createWorld(canvas,{onPick,onError,onReady,onDrawing,quality='auto',sharpness=null}){
 const parts=buildScene(canvas,quality);
 const {renderer,scene,camera,controls,house,residents,portraitCache,preview,objects,teaTable,sewingPlay,
   moonChimes,slots}=parts;
 const st={focusedRoom:null,focusedDoll:null,reducedMotion:false,teaActive:false,stitchActive:false,
   chimeActive:false,chimeSelection:-1,requestedEnabled:true,
   previewPose:null,stitchSections:[],placement:null,disposed:false,lost:false,quality:'',pixelRatio:0,
   nightMix:0,lightingReady:false};
 const working=()=>st.teaActive||st.stitchActive||st.chimeActive;const cameraMove=createCameraMove(camera,controls);
 const cancelCameraMove=panStart(cameraMove,controls,st,working);controls.addEventListener('start',cancelCameraMove);
 const scenePointers=new Set();
 const presentation=createRoomPresentation(resized=>{if(st.focusedRoom&&
   !st.focusedDoll)cameraMove.moveTo(focusPose(),st.reducedMotion||resized)},
   ()=>!settling(st)||Boolean(objects.selected)||!st.requestedEnabled||scenePointers.size>0);
 function focusPose(){return focusPoseFor(st,canvas,residents,house,presentation,objects)}
 function applyFraming(){st.panBase=null;cameraMove.moveTo(focusPose(),true)}
 function home(){if(working())return;st.focusedRoom=null;st.focusedDoll=null;st.lean=null;letSettle(st);applyFraming()}
 home();
 const ray=new T.Raycaster(),mouse=new T.Vector2();
 const tapGesture=createTapGesture();
 const setWorkActivity=(id,mode)=>applyWorkActivity(w,id,mode);
 const workSwitch=(id,flag)=>active=>{if(active)setWorkActivity(id,active);else if(st[flag])setWorkActivity(null)};
 const setTeaActive=workSwitch('tea','teaActive'),setStitchActive=workSwitch('stitch','stitchActive');
 const setChimeActive=workSwitch('lullaby','chimeActive');
 const picking=createWorkPicking({canvas,camera,house,ray,mouse,teaTable,sewingPlay,
   moonChimes,isActive:id=>id==='tea'?st.teaActive:id==='stitch'?
   st.stitchActive:st.chimeActive,isLost:()=>st.lost,sections:()=>st.stitchSections});
 const unbindPointers=bindScenePointers({...parts,st,canvas,camera,controls,ray,mouse,slots,tapGesture,
   scenePointers},{onPick,onError});
 const resize=()=>{st.resized=true;fitViewport(canvas,camera,renderer,focusPose().height)};
 let viewportWidth=0,viewportHeight=0;
 function syncViewport(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(w===viewportWidth&&h===viewportHeight)return false;
  viewportWidth=w;viewportHeight=h;scenePointers.clear();tapGesture.cancel();resize();
  if(st.focusedRoom||st.focusedDoll||st.homeStage){st.panBase=null;applyFraming()}return true;
 }
 syncViewport();
 const w={...parts,sharpness,onReady,onDrawing,st,canvas,cameraMove,presentation,picking,working,
   setWorkActivity,resize,focusPose,applyFraming,tapGesture};
 return {
  ...picking,renderer,camera,scene,home,syncViewport,setTeaActive,setStitchActive,setChimeActive,
    setChimeSelection(index){st.chimeSelection=Number.isInteger(index)&&index>=0&&index<4?index:-1},
  nudgeThing:id=>parts.things?.nudge(id)??false,rattleBox:id=>parts.musicBoxes.rattle(id),
  welcomeBack(times){residents.greetAll(times)},greet(id){residents.greet(id)},
...lookApi(w),...pointApi({canvas,camera,ray,mouse,objects,residents},()=>st.lost||working()),
    objectPositions(){return objects.project(camera,canvas.clientWidth,canvas.clientHeight)},
  setPresentation(value,viewport){if(!working())presentation.update(value,viewport)},...homeStageApi(w),
  visualStatus(){return visualStatus(w)},getPortraits(){return portraitCache.getAll()},
  ...cameraApi(w),...placingApi(w,slots,preview),
  setPreview(pose){st.previewPose=pose},picture:(s,use)=>takePicture(w,s,use),stirCurtain:parts.roomEffects.stir,
  ...mischiefApi(parts,canvas,camera,house,objects),
  ...canaryApi(parts.canary,canvas,camera,house),setVisit:parts.residents.setVisit,
  ...musicApi(parts.musicBoxes,canvas,camera),...answersApi(parts),
  get warming(){return !(st.shown>1)},render(state,dt,selected){renderFrame(w,state,dt,selected)},
  dispose(){st.disposed=true;portraitCache.dispose();controls.dispose();
  controls.removeEventListener('start',cancelCameraMove);unbindPointers();parts.mirrors.dispose();
  parts.caustics.dispose();parts.contact.dispose();parts.lens.dispose();scene.environment?.dispose();
  disposeScene(scene);renderer.dispose()}
 };
}
