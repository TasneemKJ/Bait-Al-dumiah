import * as T from 'three';
import {ROOMS} from '../content.js';
import {duskGlow,nightSky} from './visual-policy.js';

// Area light from the windows (owner, 2026-12-27: "area light"). The glass of a room's window is a sheet with a size:
// by day it lights the sill, the counter and the floor in front, wide near the glass and fading into the room. Each
// lit surface gets the analytic diffuse light of the glass rectangle (the form factor of its four edges, Lambert), so
// no texture is read and no shadow map is drawn. At most three windows: each only inside its own room's box, so the
// light never comes through a wall. The sum is written in the lights chunk, after the lamps, and shares one set of
// uniforms for every dressed surface (surface-noise.js). The colours are the backdrop's own sky for the hour.
export const FRAME_Y=.26;            // the house root sits this high (house.js); the windows are in its frame
// the glass of house.js's window(): 0.87 wide, its straight part 1.035 high
const GLASS={half:.435,high:1.035,z:-1.515};
// A room's inside, in its own frame: from the floor to the next one. Its sides end inside the walls: exactly on their
// faces, rounding lit one pixel and not the next.
const BOX={half:2.38,y0:0,y1:3.2,z0:-1.675,z1:1.7};
// The glass of each window: its room, and the centre and foot of the glass in that room's frame (house.js).
export const WINDOWS=[{room:'kitchen',x:-1.45,y:1.235,day:1,night:1},{room:'studio',x:-1.35,y:1.385,day:1,night:1},
 {room:'bedroom',x:.5,y:1.315,day:2.3,night:5.5}]; // the bedroom's bed and curtains take more of its sky
// How bright the sky is through the glass, by day and by night (the sum over the sheet, times the sky colour).
export const DAY_GAIN=12,NIGHT_GAIN=4;
// by day a low sun's colour, warmer than the backdrop: added to pale paint the sky's own colour came out blue
export const DAY_TOP=[1,.62,.32],SUNSET=[.80,.36,.18];
// The night sky's top is nearly black: its hue is kept and its brightness left to NIGHT_GAIN.
const NIGHT_HUE=(()=>{const n=nightSky().top,m=Math.max(...n);return n.map(v=>v/m)})();

// Each window in the house's world: the glass as four corners, the room's box it may light, and the way it faces.
export function windowsInWorld(){
 return WINDOWS.map(({room,x,y})=>{const r=ROOMS.find(q=>q.id===room),cx=r.x+x,y0=FRAME_Y+r.y+y,y1=y0+GLASS.high;
  const h=GLASS.half,z=GLASS.z;
  return {room,corners:[cx+h,y0,z,cx-h,y0,z,cx-h,y1,z,cx+h,y1,z],side:[0,0,1],
   lo:[r.x-BOX.half,FRAME_Y+r.y+BOX.y0,BOX.z0],hi:[r.x+BOX.half,FRAME_Y+r.y+BOX.y1,BOX.z1]};
 });
}

const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=v=>{const l=Math.hypot(v[0],v[1],v[2])||1e-9;return [v[0]/l,v[1]/l,v[2]/l]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const corner=(c,k)=>[c[k*3],c[k*3+1],c[k*3+2]];
// The Lambert light of a rectangle seen from p, facing n: the integral of max(0, n.w) over its solid angle,
// divided by pi
// (a white diffuse surface's share of a sky of brightness one). Arvo's edge form: each edge turns the sheet into one
// vector, the four add up, and the dot with n is the cosine-weighted solid angle. The GLSL term is the same sum.
export function rectDiffuse(p,n,c){
 const f=[0,0,0];
 for(let k=0;k<4;k++){
  const a=unit(sub(corner(c,k),p)),b=unit(sub(corner(c,(k+1)%4),p)),g=cross(a,b),s=Math.hypot(...g);
  if(s<1e-9)continue;const th=Math.acos(Math.min(1,Math.max(-1,dot(a,b))));
  for(let i=0;i<3;i++)f[i]+=th*g[i]/s;
 }
 return Math.max(0,dot(n,f))/(2*Math.PI);
}
// Beside the glass the sheet fills the view and a sill would burn white: the light is held back there, and only there.
export const softNear=f=>f/(1+6*f);
// The same light, but only where it may reach: in front of the glass, and inside the room the window is in.
export function windowLight(p,n,win){
 if(dot(win.side,sub(p,corner(win.corners,0)))<=0)return 0;
 for(let i=0;i<3;i++)if(p[i]<win.lo[i]||p[i]>win.hi[i])return 0;
 return softNear(rectDiffuse(p,n,win.corners));
}

// Shared by every dressed surface: one set of arrays, written in place each frame, never made again.
const vecs=(k,fill)=>Array.from({length:k},(_,i)=>new T.Vector3(...fill(i)));
const ZERO=[0,0,0];
export const WINDOW_UNIFORMS={
 wlCorner:{value:vecs(12,()=>ZERO)},wlLo:{value:vecs(3,()=>ZERO)},wlHi:{value:vecs(3,()=>ZERO)},
 wlSide:{value:vecs(3,()=>[0,0,1])},wlTint:{value:vecs(3,()=>ZERO)}};
windowsInWorld().forEach((w,i)=>{
 for(let k=0;k<4;k++)WINDOW_UNIFORMS.wlCorner.value[i*4+k].fromArray(w.corners,k*3);
 WINDOW_UNIFORMS.wlLo.value[i].fromArray(w.lo);WINDOW_UNIFORMS.wlHi.value[i].fromArray(w.hi);
});

// The sky through the glass for this hour: the day sky top, warm; at golden hour the sunset band; at night the night
// sky top, cool and faint. Written into `out` (three colours, one per window). Off (Low) is zero.
export function windowLookOut(){return vecs(3,()=>ZERO)}
export function windowLook(mix,clock,on,out=WINDOW_UNIFORMS.wlTint.value){
 const t=Math.min(1,Math.max(0,Number.isFinite(mix)?mix:0)),dusk=duskGlow(clock)*(1-t),night=NIGHT_HUE;
 for(let i=0;i<3;i++){const c=out[i],w=WINDOWS[i],g=on?DAY_GAIN*w.day*(1-t)+NIGHT_GAIN*w.night*t:0;
  for(let k=0;k<3;k++){const day=DAY_TOP[k]+(SUNSET[k]-DAY_TOP[k])*dusk;
   c.setComponent(k,(day+(night[k]-day)*t)*g)}}
 return out;
}

// The term. A pixel's world point and normal come back from view space by the camera's own rotation, so no uniform
// for the camera is needed. Three arrays, four edges each, a box test first: a surface far from every glass costs
// only the test.
const DECL=`
uniform vec3 wlCorner[12];uniform vec3 wlLo[3];uniform vec3 wlHi[3];uniform vec3 wlSide[3];uniform vec3 wlTint[3];
float wlForm(vec3 p,vec3 n,int w){vec3 f=vec3(0.);
 for(int k=0;k<4;k++){vec3 a=wlCorner[w*4+k]-p,b=wlCorner[w*4+(k+1)%4]-p;
  a/=max(length(a),1e-6);b/=max(length(b),1e-6);vec3 c=cross(a,b);
  f+=acos(clamp(dot(a,b),-1.,1.))*c/max(length(c),1e-6);}
 float f1=max(0.,dot(n,f))*RECIPROCAL_PI*.5;return f1/(1.+6.*f1);}
`;
const TERM=`
{vec3 wlP=transpose(mat3(viewMatrix))*geometryPosition+cameraPosition;
 vec3 wlN=transpose(mat3(viewMatrix))*geometryNormal,wlSum=vec3(0.);
 for(int w=0;w<3;w++){if(dot(wlSide[w],wlP-wlCorner[w*4])>0.
  &&all(greaterThanEqual(wlP,wlLo[w]))&&all(lessThanEqual(wlP,wlHi[w])))
  wlSum+=wlTint[w]*wlForm(wlP,wlN,w);}
 reflectedLight.directDiffuse+=material.diffuseColor.rgb*wlSum;}
`;
if(!T.ShaderChunk.lights_pars_begin.includes('float wlForm('))T.ShaderChunk.lights_pars_begin+=DECL;
if(!T.ShaderChunk.lights_fragment_end.includes('wlP=transpose('))T.ShaderChunk.lights_fragment_end+=TERM;
