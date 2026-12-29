// Pure, testable presentation policy. It never mutates gameplay or save state.
import {ROOMS} from '../content.js';
import {coziness,secretCozyNeeded} from '../sim-queries.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
export function lighting(mix){
 const t=clamp(mix,0,1),lerp=(a,b)=>a+(b-a)*t;
 return {ambient:lerp(.26,.30),room:lerp(.62,.20),key:lerp(3.1,.50),rim:lerp(1.25,1.70),
  lamps:lerp(2.2,8.4),exposure:1.05};
}
// The rain night (src/sim-arc.js): cooler and dimmer daylight-sky, more haze; the room lamps stay warm.
export function rainLook(mix){
 const t=clamp(mix,0,1);
 return {ambient:1-.22*t,key:1-.38*t,fog:1+.7*t,tint:0x6f86b0,tintAmount:.4*t,glass:.3*t};
}
export function fog(mix){
 const t=clamp(mix,0,1),lerp=(a,b)=>a+(b-a)*t;
 const a=0xe7d8c8,b=0x252943;
 const channel=shift=>Math.round(lerp((a>>shift)&255,(b>>shift)&255));
 return {density:lerp(.0012,.0105),color:(channel(16)<<16)|(channel(8)<<8)|channel(0)};
}
const ROOM_LIGHTS=Object.freeze({
 kitchen:{color:0xffc27d,night:2.72,distance:4.8},
 parlor:{color:0xffa88f,night:2.38,distance:5.1},
 studio:{color:0xf2c48f,night:2.55,distance:4.4},
 bedroom:{color:0xffd9a8,night:2.26,distance:5.5},
});
export function roomLighting(roomId,mix){
 const profile=typeof roomId==='string'&&Object.hasOwn(ROOM_LIGHTS,roomId)?ROOM_LIGHTS[roomId]:ROOM_LIGHTS.kitchen;
 const t=Number.isFinite(mix)?clamp(mix,0,1):1;
 return {color:profile.color,intensity:.18+(profile.night-.18)*t,distance:profile.distance};
}
// One room practical's values. The house light list also holds window glass,
// so callers identify a lamp by its room tag, never by its list position.
export function practicalLight(roomId,mix,lamps,cue=1,focused=false){
 const practical=roomLighting(roomId,mix),energy=Number.isFinite(lamps)?Math.max(0,
   lamps):0,gain=Number.isFinite(cue)?Math.max(0,cue):1;
 return {color:practical.color,distance:practical.distance,
   intensity:(energy*PRACTICAL_SHARE+practical.intensity)*gain*(1+.12*focusWeight(focused))};
}
const PRACTICAL_SHARE=.22;
// A focused room's lamp lifts 12%; a weight between 0 and 1 eases it so focus changes never jump in brightness.
const focusWeight=f=>f===true?1:Number.isFinite(f)?Math.min(1,Math.max(0,f)):0;
// Only the player's own Low goes without shadows (owner, 2026-12-27: soft shadows on phones too). Sharpness is the
// device's own up to 3x (a 3x iPhone draws every pixel), unless the player chose Low. The pixel governor below steps it
// down only while frames are actually slow.
// Three looks (owner, 28 December 2026: "Give phones a lighter look"). A phone left on Auto draws the light one:
// narrow shadow edges, no glow, no second shade of the dolls before the lamps, no reflection in the table and the
// water. The full one is for tablets, desks and whoever chooses High. The light one had stopped at two dots a point,
// on screens of three: hair, spectacles and arches stood in steps (owner, 29 December: "Still look very pixelated").
export const PIXEL_CEILING=3,PIXEL_FLOOR=1,LOW_PIXELS=1.25,LIGHT_PIXELS=3;
// A phone never draws under every dot of its screen, however slow (owner, 29 December 2026, after three pictures of a
// soft house: "Yes" to full sharpness held). Between one dot and three lie 1.5 ms of a frame of 10 (a Mac), and the
// faces: a slow phone is helped by less work, not by fewer dots. The player's own Low may go under it.
export const PHONE_FLOOR=3;
export function detail(width,height,preference='auto',dpr=1){
 const level=preference==='high'?'high':preference==='low'?'low':Math.min(width,height)<700?'low':'high';
 const floor=preference!=='low'&&Math.min(width,height)<700?PHONE_FLOOR:PIXEL_FLOOR;
 const look=preference==='low'?'low':level==='low'?'light':'full';
 const most={low:LOW_PIXELS,light:LIGHT_PIXELS,full:PIXEL_CEILING};
 return {level,look,floor,pixelRatio:clamp(dpr,1,most[look]),shadows:preference!=='low'};
}
// The lens's glow and blur (miniature-lens.js) are for devices that keep up: never on Low, and gone for the session
// once frames were slow enough to cost two fifths of the sharpness, or stay slow at the floor (`spent`). The lens
// itself stays: to take it away builds every shader again in one frame, and the game stood still for it.
// The light look costs little: it is measured against two dots a point, so a phone at rest at 1.5 keeps the blur.
export const lensTop=(look,top)=>look==='light'?Math.min(top,2):top;
export const lensKeeper=()=>{let slow=false;
 return (preference,ratio,top,spent=false)=>{
  slow||=spent&&preference!=='low'||ratio<top*.6;return !slow&&preference!=='low'}};
// Adaptive sharpness: a smoothed frame time over 20 ms for 1.5 s drops a quarter step; under 17.5 ms (60 fps
// or better) for 6 s climbs one back, never above the ceiling. A level that has already proved too slow waits
// twice as long each time (up to about three minutes) before it is tried again, so a device never see-saws.
// The first seconds (shader compiles) are ignored; one stall cannot move it, only a slow stretch can.
// Pure: the caller passes each frame's dt and the ceiling, and gets the ratio to draw.
// Low Power Mode holds a page to 30 frames a second on purpose, and a slow phone can stand at 30 too. So at 30 or a
// little under it the governor asks before it steps down: while resting() the caller draws nothing. Frames that then
// come at 30 mean the phone holds the pace, and slow is judged against 30; any other answer means the phone is slow.
// A held pace is asked about again after three minutes, since the phone does not say when the mode ends. A chip left
// idle for half of each frame slows itself down, so less sharpness gains nothing there: while held it stops at two
// thirds, where the lens stays, unless frames fall below 21 a second.
export const PIXEL_STEP=.25,SLOW_FRAME=.020,FAST_FRAME=.0175,SLOW_HOLD=1.5,FAST_HOLD=6,WARM_UP=2;
export const ASK_FRAMES=[.031,.060],HELD_FAST=.035,HELD_SLOW=.040,HELD_CRAWL=.048,HELD_FLOOR=2/3;
export const QUICK_FRAME=.025,QUICK_RUN=15,REST_FRAMES=8,HELD_FOR=180;
// `start`: the sharpness that worked last time. It begins there, and the next step up waits as long as one that has
// failed three times: 48 s (192 s before: a phone that was slow once stayed soft for whole sittings). `keep` is told
// what works: a lower level at once, a higher one after ten good seconds, nothing while the pace is held.
const PROVEN=10,OFTEN=5,REMEMBERED=3;
export function pixelGovernor({start=null,keep=()=>{},floor=PIXEL_FLOOR}={}){
 const from=Number.isFinite(start)&&start>=floor&&start<=PIXEL_CEILING?start:null;
 let kept=from,good=0,scale=null,ema=null,slow=0,fast=0,seen=0,held=false,heldFor=0,rest=0,quick=0,paced=0;
 let least=floor,spent=false,asked=false;
 const failed=new Map(),key=v=>Math.round(v*100);if(from!==null)failed.set(key(from+PIXEL_STEP),REMEMBERED);
 const tell=()=>{if(kept!==scale)keep(kept=scale)};
 const wait=v=>FAST_HOLD*2**Math.min(OFTEN,failed.get(key(v))??0);
 const stepDown=()=>{if(scale<=least){spent=true;return}
  failed.set(key(scale),(failed.get(key(scale))??0)+1);
  scale=Math.max(least,scale-PIXEL_STEP);slow=good=0;ema=null;if(!held)tell()};
 const askRest=()=>{rest=REST_FRAMES;quick=paced=0};
 const answer=dt=>{if(dt<QUICK_FRAME)quick++;else if(dt<HELD_SLOW)paced++;rest--;if(quick<2&&rest>0)return;
  const wasSlow=slow>=SLOW_HOLD;held=quick<2&&paced>REST_FRAMES/2;rest=quick=heldFor=slow=fast=0;ema=null;
  if(!held&&wasSlow)stepDown()};
 return {resting:()=>rest>0,spent:()=>spent,ratio(max,dt){
  const top=clamp(max,PIXEL_FLOOR,PIXEL_CEILING);least=Math.min(floor,top);
  if(scale===null)scale=Math.min(top,from??top);if(scale>top)scale=top;
  if(Number.isFinite(dt)&&dt>0){dt=Math.min(dt,.1);seen+=dt;if(rest>0)answer(dt);else if(seen>WARM_UP){
   ema=ema===null?dt:ema+(dt-ema)*.12;const ask=!held&&ema>=ASK_FRAMES[0]&&ema<=ASK_FRAMES[1];
   // A hold that ended may come again (Low Power Mode, a second time): then it is asked about again.
   if(held){heldFor+=dt;quick=dt<QUICK_FRAME?quick+1:0;held=quick<QUICK_RUN;
    asked&&=held}
   const limit=!held?SLOW_FRAME:scale-PIXEL_STEP<top*HELD_FLOOR-.01?HELD_CRAWL:HELD_SLOW;
   good=held||ema>limit?0:good+dt;if(good>=PROVEN&&(kept!==null||scale<top))tell();
   if(ema>limit){slow+=dt;fast=0}
   else if(ema<(held?HELD_FAST:FAST_FRAME)){fast+=dt;slow=0}else{slow=0;fast=0}
   if(held&&heldFor>=HELD_FOR&&scale>least)askRest();
   else if(slow>=SLOW_HOLD&&scale>least){if(ask)askRest();else stepDown()}
   // At the floor it is asked once: a phone that begins there may only be held at 30.
   else if(slow>=SLOW_HOLD&&!held){if(ask&&!asked){asked=true;askRest()}else spent=true}
   else if(scale<top&&fast>=wait(Math.min(top,scale+PIXEL_STEP))){
    scale=Math.min(top,scale+PIXEL_STEP);fast=good=0;ema=null}}}
  return Math.round(scale*100)/100;
 }};
}
export function framing(width,height,roomId=null,presentation={}){
 const w=Number.isFinite(width)?Math.max(1,width):390,h=Number.isFinite(height)?Math.max(1,height):844;
 const aspect=w/h,room=ROOMS.find(r=>r.id===roomId);
 const heightWorld=Math.max(11.7,10.8/aspect);
 if(!room)return {height:heightWorld,zoom:1,target:[0,3.65,0]};
 // Fit the room's projected width and depth inside the free playfield. A fixed
 // phone zoom cut off the tin, plant and cabinet at the edges of the room.
 const phone=w<700&&h>w,short=h<560;
 // The controller supplies measured visible HUD bounds. Defaults are the
 // folded browsing edge, never reservations for unopened selection panels.
 const top=clamp(presentation?.top??(phone?136:short?48:112),0,h-120);
 const bottom=clamp(presentation?.bottom??(phone?128:short?138:160),0,h-120);
 const usable=Math.max(120,h-top-bottom),span=Math.max(5.95/aspect,4.25*h/usable),zoom=Math.min(1.85,heightWorld/span);
 const effectiveSpan=heightWorld/zoom,upY=Math.hypot(5.8,24)/Math.hypot(5.8,5.6,24);
 // Tall phones are width-bound. Place the selected room toward the lower
 // safe edge, keeping adjoining-room context above instead of blank canvas.
 const roomPixels=4.25/effectiveSpan*h,slack=Math.max(0,usable-roomPixels);
 const center=top+roomPixels/2+slack*(phone?.8:.5),offset=(center/h-.5)*effectiveSpan/upY;
 // A subject (room-local [x, y]) is put at the centre of the screen at the same scale: a new household's first
 // view centres the tea set, the first thing the house asks for. On an iPad in portrait the room is lifted to
 // the middle instead (1.4): centring the table left the bottom third of the screen as empty floor.
 const subject=presentation?.subject;
 if(Array.isArray(subject)&&subject.length===2&&subject.every(Number.isFinite))
  return {height:heightWorld,aspect,zoom,target:[room.x+subject[0],room.y+(w>=700&&h>w?
   Math.max(subject[1],2.4):subject[1]),.325]};
 return {height:heightWorld,aspect,zoom,target:[room.x,room.y+1.875+offset,.325]};
}

// Shader uniforms are linear RGB. Hex art-direction swatches are sRGB.
// Explicit conversion prevents an intended midnight blue becoming pale gray.
export function nightSky(){
 const linear=hex=>[16,8,0].map(shift=>{const c=((hex>>shift)&255)/255;
 return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)});
 return {bottom:linear(0x292940),top:linear(0x10162c),glow:linear(0x1b1830)};
}

// The garden lanterns are the house's lamp: dark by day, lit at night, and breathing slowly (3.6 s) while the
// house waits at the edge of evening or morning for a hand to touch them.
export function lanternGlow(mix,waits,seconds,reduced){
 if(waits)return reduced?1.5:1.35+.85*Math.sin(seconds*Math.PI*2/3.6);
 return 1.5*Math.max(0,Math.min(1,mix));
}

// Golden hour: the last stretch of daylight before the clock turns to night
// (clock 120) glows warm for about half a minute, then hands over to the night
// look. Pure and bounded; 0 for the rest of the day.
export function duskGlow(clock){
 const c=Number.isFinite(clock)?clock:0,ramp=x=>{const t=clamp(x,0,1);return t*t*(3-2*t)};
 return ramp((c-96)/14)*(1-ramp((c-118)/8));
}
// Floor lamp pool look per room: matches the room's practical tint, warms at dusk, and lifts when focused.
export function roomPoolLook(roomId,mix,clock=0,focused=false){
 const p=roomLighting(roomId,1),n=Number.isFinite(mix)?clamp(mix,0,1):0,d=duskGlow(clock);
 const warm=Math.max(n,d*.65),boost=1+.12*focusWeight(focused);
 return {color:p.color,level:clamp((.15+warm*.85)*boost,0,1)};
}
// Slanted window sunbeams: warm cream by day, golden-apricot at dusk, soft moonbeam at night, dimmed in rain.
export function sunbeamLook(mix,clock=0,rainMix=0){
 const n=Number.isFinite(mix)?clamp(mix,0,1):0,d=duskGlow(clock),r=Number.isFinite(rainMix)?clamp(rainMix,0,1):0;
 const base=(.085*(1-n)+.042*n+.055*d*(1-n))*(1-.65*r);
 return {opacity:clamp(base,0,.16),dusk:d*(1-n),night:n};
}
// Rain-night window floor shimmer: a gentle drifting caustic modulation when rainMix > 0 and motion is on.
export function rainCausticPulse(elapsed,rainMix=0,index=0,reducedMotion=false){
 const r=Number.isFinite(rainMix)?clamp(rainMix,0,1):0;
 if(reducedMotion||r<=0||!Number.isFinite(elapsed))return 0;
 const wave=.5+.5*(Math.sin(elapsed*1.85+index*1.4)*.65+Math.cos(elapsed*2.9-index*.9)*.35);
 return clamp(wave*r*.038,0,.038);
}
// Pre-visitor hush: in the early night arrival window (clock 124..142) when a whisper still awaits today,
// lamps and floor pools dip gently by up to 8% as the shy visitor approaches the doorstep.
export function visitorHush(state){
 if(!state||typeof state!=='object')return 0;
 const c=Number.isFinite(state.clock)?state.clock:0;
 const waiting=c>=120&&state.lastSecretDay!==state.day&&(state.journal?.length??0)<6;
 const cozyEnough=Array.isArray(state.dolls)&&Array.isArray(state.decor)?
   coziness(state)>=secretCozyNeeded(state):true;
 if(!waiting||!cozyEnough||c<124||c>142)return 0;
 const ramp=x=>{const t=clamp(x,0,1);return t*t*(3-2*t)};
 return .08*ramp((c-124)/6)*(1-ramp((c-136)/6));
}
