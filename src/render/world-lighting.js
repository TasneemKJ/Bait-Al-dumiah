import * as T from 'three';
import {lightBehind} from './translucent.js';
import {RIM_DAY,RIM_NOW} from './rim-light.js';
import {lighting,duskGlow,fog as fogPolicy,practicalLight,rainLook,visitorHush} from './visual-policy.js';
import {windowLook} from './window-light.js';
import {bounceNow} from './bounce-light.js';
import {lightGlass} from './window-view.js';
import {wetStones} from './surface-noise.js';

export function revealLampDip(age,reducedMotion=false){
 if(reducedMotion||!Number.isFinite(age)||age<0||age>=.7)return 0;
 return .22*(1-age/.7)**2;
}
export function revealTremorPx(age,reducedMotion=false){
 if(reducedMotion||!Number.isFinite(age)||age<0||age>=.45)return 0;
 return 1.5*(1-age/.45)**2;
}
// Sets every light, the fog and the window glow from the blend between day and night.
export function applyLighting(rig,{state,nightMix,focusedRoom,lampFocus=null,rainMix=0,lampDip=0}){
 const {renderer,scene,depthFog,hemi,key,fill,house,courtyard}=rig;
 const cue=courtyard.update(state,nightMix),look=lighting(nightMix),
   haze=fogPolicy(nightMix),hush=visitorHush(state);hemi.intensity=look.ambient;key.intensity=look.key;
 if(scene)scene.environmentIntensity=look.room;fill.intensity=look.rim;renderer.toneMappingExposure=look.exposure;
 RIM_NOW.value=RIM_DAY+(1-RIM_DAY)*nightMix;
 depthFog.density=haze.density;depthFog.color.setHex(haze.color);
 hemi.color.set(0xe9e0d5).lerp(new T.Color(0x849bc9),nightMix);const dusk=duskGlow(state.clock);
 hemi.intensity*=1-.2*dusk*(1-nightMix);
 key.color.set(0xffe5c2).lerp(new T.Color(0xffa860),dusk*.75).lerp(new T.Color(0xb8caff),
   nightMix);key.intensity*=1+.12*dusk;
 fill.color.set(0xb8cbd5).lerp(new T.Color(0x829bdb),nightMix);
 // Each persistent room lamp keeps its own miniature-film colour and falloff;
 // the global night cue still owns overall lamp energy. Lamps are found by room tag.
 for(const l of house.lights){if(!l.isLight||!l.userData.room)continue;
 const p=practicalLight(l.userData.room,nightMix,look.lamps,cue.lamp,
   lampFocus?lampFocus[l.userData.room]??0:focusedRoom===l.userData.room);
 l.intensity=p.intensity*(1-hush)*(1-lampDip);l.color.setHex(p.color);l.distance=p.distance}
 house.windows.forEach(m=>lightGlass(m,nightMix,dusk));wetStones(rainMix,nightMix);
 if(rainMix>0)wet(rig,rainLook(rainMix));
 lightBehind(house,key);
 windowLook(nightMix,state.clock,renderer.shadowMap?.enabled);bounceNow(nightMix,renderer.shadowMap?.enabled);
}
// The rain night shifts the house's own palette toward slate blue; the lamps keep their warmth.
const SLATE=new T.Color();
function wet({depthFog,hemi,key,fill,house},r){
 SLATE.setHex(r.tint);hemi.intensity*=r.ambient;key.intensity*=r.key;depthFog.density*=r.fog;
 hemi.color.lerp(SLATE,r.tintAmount);key.color.lerp(SLATE,r.tintAmount);fill.color.lerp(SLATE,r.tintAmount*.6);
 depthFog.color.lerp(SLATE,r.tintAmount*.5);house.windows.forEach(m=>m.emissive.lerp(SLATE,r.glass));
}
