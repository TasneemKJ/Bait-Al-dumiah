import {createLevantineSetting} from './levantine-setting.js';
import * as T from 'three';
import {renderPortrait,createPortraitCache} from './doll-portraits.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createDecorSync,createSlotMarkers} from './decor-sync.js';
import {createHouse} from './house.js';
import {createDolls,createGhost} from './dolls.js';
import {createCraftDetails,createGarden} from './ornaments.js';
import {createKeepsakeDetails} from './keepsake-details.js';
import {createPlacementPreview} from './placement-preview.js';
import {createRoomFrame} from './room-frame.js';
import {createRoomEffects} from './room-effects.js';
import {createObjectInteractions} from './object-interactions.js';
import {createStoryProps} from './story-props.js';
import {createTeaTable} from './tea-table.js';
import {createSewingPlay} from './sewing-play.js';
import {createMoonChimes} from './moon-chimes.js';
import {createRestoration} from './restoration.js';
import {createAtmosphere} from './atmosphere.js';
import {createCanary} from './canary.js';
import {createFirstWeek} from './first-week.js';
import {createMischief} from './mischief.js';
import {createMusicBoxes} from './music-boxes.js';
import {createHouseThings} from './house-things.js';
import {handmade} from './surface-noise.js';
import {shadeFrom,HOUSE} from './surface-shade.js';
import {bounceFrom} from './bounce-light.js';
import {softShadows,edge} from './soft-shadow.js';
import {detail} from './visual-policy.js';
import {createMirrors,handMarks} from './mirror.js';
import {createCaustics} from './caustics.js';
import {createLens} from './miniature-lens.js';
import {warmStart} from './warm-start.js';
import {warmStudio} from './warm-studio.js';
import {createReflectionProbes} from './reflection-probe.js';
import {reflectRooms,withoutRooms} from './reflection-room.js';
import {createGroundContact} from './ground-contact.js';
import {lampShadows} from './penumbra.js';

// The studio lamp (owner, 2026-12-27): where it aims, and from where; wide, its shadow map holding the house alone.
export const KEY_AT=new T.Vector3(0,3.6,0),KEY_CONE=.90,KEY_HOUSE=.40;
// The cool light at the back of the house, high on the right: the dolls' edges answer it (rim-light.js).
export const BACK_FROM=new T.Vector3(7,6,-6);
export const KEY_FROM=KEY_AT.clone().add(new T.Vector3(-1,Math.SQRT2,1).normalize().multiplyScalar(30));
function createRenderer(canvas,quality){
 // The screen's own smoothing is only for Low, which draws straight to it; the lens smooths its own picture, and a
 // second one that nothing used took some 100 MB on a 3x phone.
 const renderer=new T.WebGLRenderer({canvas,antialias:quality==='low',alpha:true,powerPreference:'high-performance'});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.15;
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;
 // The look of the first frame, so that nothing is built twice at the start.
 renderer.shadowMap.type=edge(detail(canvas.clientWidth,canvas.clientHeight,quality).look==='full');
 return renderer;
}
// Builds the Three.js scene graph: renderer, camera, controls, lights, house, residents and every prop layer.
export function buildScene(canvas,quality='auto'){
 const renderer=createRenderer(canvas,quality);
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-10,10,6,-6,.1,100);
 scene.environment=warmStudio(renderer);
 const depthFog=new T.FogExp2(0xe7d8c8,.0012);scene.fog=depthFog;
 const controls=new OrbitControls(camera,canvas);controls.enablePan=false;controls.screenSpacePanning=false;
 controls.enableDamping=true;controls.dampingFactor=.10;
 controls.minAzimuthAngle=-.48;controls.maxAzimuthAngle=.48;controls.minPolarAngle=1.10;
 controls.maxPolarAngle=1.50;controls.minZoom=.8;controls.maxZoom=3.5;
 controls.touches.ONE=T.TOUCH.ROTATE;controls.touches.TWO=T.TOUCH.DOLLY_ROTATE;
 const hemi=new T.HemisphereLight(0xffecde,0x816a7b,2.3);scene.add(hemi);
 // One warm lamp, 45 degrees up and 45 to the left, far enough off that it reaches every room alike.
 const key=new T.SpotLight(0xffe2bd,3.5,0,KEY_CONE,1,0);key.position.copy(KEY_FROM);key.target.position.copy(KEY_AT);
 scene.add(key.target);
 key.castShadow=true;key.shadow.mapSize.set(2048,2048);
 Object.assign(key.shadow.camera,{near:14,far:46});
 key.shadow.normalBias=0;key.shadow.bias=-.0003;key.shadow.intensity=.78;
  key.shadow.radius=12;key.shadow.focus=KEY_HOUSE;softShadows(key);scene.add(key);
 const fill=new T.DirectionalLight(0xbfbadb,1.8);fill.position.copy(BACK_FROM);scene.add(fill);
 const house=createHouse(scene), residents=createDolls(house.root),ghost=createGhost(house.root);
 const courtyard=createLevantineSetting(house.root);
 const portraitCache=createPortraitCache(residents,
   doll=>withoutRooms(()=>renderPortrait(renderer,doll,scene.environment)));
 createKeepsakeDetails(house.root);const details=createCraftDetails(house.root);
 const lanterns=createGarden(house.root);
 const atmosphere=createAtmosphere(scene,renderer),lens=createLens(renderer,scene,camera,atmosphere.table);
 const roomEffects=createRoomEffects(house.root),
   roomFrame=createRoomFrame(house.root),
   preview=createPlacementPreview(house.root);
 const restoration=createRestoration(house.root),
   objects=createObjectInteractions(house.root),storyProps=createStoryProps(house.root),
   teaTable=createTeaTable(house.root),sewingPlay=createSewingPlay(house.root),moonChimes=createMoonChimes(house.root);
 const decorSync=createDecorSync(house.root),slots=createSlotMarkers(house.root),canary=createCanary(house.root),
   firstWeek=createFirstWeek(house.root),mischief=createMischief(house.root),musicBoxes=createMusicBoxes(house.root);
 const things=createHouseThings(house.root);
 shadeFrom(house,courtyard);bounceFrom({house,courtyard,key,...HOUSE});
 // Last, when every fixed thing is in its place: the house is dressed, its people are not.
 handmade(house.root,[...residents.dolls.map(d=>d.root),ghost.root]);
 const mirrors=createMirrors({scene,house:house.root,water:courtyard.water,
  hidden:[courtyard.ripple,roomFrame.root,preview.root,...handMarks(house.root)]});
 const caustics=createCaustics({water:courtyard.water,ripple:courtyard.ripple,key});
 // Every shiny surface of the house reads the picture of its own room (reflection-probe.js); the dolls are not in it.
 // Every material of the house, the ones made later included: each is given the room pictures once (reflectRooms).
 const reflectHouse=()=>house.root.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())reflectRooms(m)});
 // The people and the marks drawn on top are in neither the reflections nor the contact shadows.
 const away=()=>[...residents.dolls.map(d=>d.root),ghost.root,roomFrame.root,preview.root,courtyard.ripple,
  house.root.getObjectByName('slot-marks'),...handMarks(house.root)];
 const probes=createReflectionProbes({renderer,scene,house:house.root,windows:house.windows,
  prepare:reflectHouse,hidden:away});
 reflectHouse();scene.userData.probes=probes;
 const contact=createGroundContact({renderer,scene,house:house.root,hidden:away});
 const warm=warmStart({renderer,scene,camera,targets:()=>[quality==='low'?null:lens.target(),probes.target]});
 return {warm,lamps:lampShadows(residents.dolls.map(d=>d.root)),
  contact,probes,mirrors,caustics,renderer,scene,camera,lens,
   depthFog,controls,things,hemi,key,fill,house,residents,ghost,courtyard,lanterns,portraitCache,details,atmosphere,
   roomEffects,roomFrame,preview,restoration,objects,storyProps,teaTable,sewingPlay,moonChimes,decorSync,slots,canary,
   firstWeek,mischief,musicBoxes};
}

// Frees every geometry, material and map in the scene (the renderer itself is disposed by the caller).
export function disposeScene(scene){
 scene.userData.probes?.dispose(); // the room pictures (reflection-probe.js)
 const geos=new Set(),mats=new Set();
 scene.traverse(o=>{
  if(o.geometry)geos.add(o.geometry);
  if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m);
 });
 geos.forEach(g=>g.dispose());
 mats.forEach(m=>{m.map?.dispose();m.dispose()});
}
