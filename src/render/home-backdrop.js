import * as T from 'three';
import {NOISE_READ} from './surface-noise.js';
import {REACH} from './mirror.js';
// Home's room around the dollhouse (2026-11-24 redesign): the miniature stands on a rosewood table against a
// papered wall, lit by a warm lamp pool behind the roof. Everything is drawn in the backdrop shader in the
// house's own palette (cream paper, rose, gold; plum and lamplight at night), in screen pixels so the paper
// pattern keeps one size on every device. In play the table and the paper stay (2026-12-24, an outside judge: "a
// prototype floating in a pink void"): `open` eases to 1 on Play, paper and planks then grow and move with the house
// (`unit`, `origin`: the title's own scale and place), dusk colours the paper, and at night it opens into the sky.
// Room colours are written as sRGB and linearised (pow 2.2) before the shader's colour-space step.
const WAX=.55; // how much of a true mirror the wax is
export const HOME_GLSL=NOISE_READ+`
#define WAX ${WAX.toFixed(3)}
#define REACH ${REACH.toFixed(3)}
uniform float home; uniform float open; uniform float unit; uniform vec2 origin; uniform float deep;
uniform float horizon; uniform vec2 focus; uniform vec2 res; uniform float dpr;
uniform vec4 plinth; uniform vec4 porch;
uniform sampler2D mirror; uniform vec2 band; uniform float sheen; uniform float foot;
// The noise tile with its step from one pixel to the next said outright: wall and table are chosen pixel by pixel,
// where a GPU may not work the step out by itself, and the planks narrow towards the horizon.
vec4 nzStep(vec2 p,vec2 perUnit){float s=1./(dpr*unit);
 return textureGrad(nzMap,p,vec2(perUnit.x*s,0.),vec2(0.,perUnit.y*s))*2.-1.;}
float boxSd(vec2 p,float s){vec2 d=abs(p)-vec2(s);return length(max(d,0.))+min(max(d.x,d.y),0.);}
// An eight-point star (khatam): two squares, one turned an eighth of a turn.
float khatam(vec2 p,float s){vec2 r=vec2(p.x-p.y,p.x+p.y)*.7071;return min(boxSd(p,s),boxSd(r,s));}
vec3 homeWall(vec2 px,vec2 uv,float night){
 vec3 top=mix(vec3(.93,.86,.80),vec3(.19,.15,.23),night),low=mix(vec3(.84,.73,.71),vec3(.13,.11,.17),night);
 vec3 c=mix(low,top,smoothstep(horizon,1.,uv.y));
 vec2 cell=vec2(76.,88.),id=floor(px/cell),q=px-(id+.5)*cell;
 if(mod(id.y,2.)>.5)q.x=mod(px.x+cell.x*.5,cell.x)-cell.x*.5;
 float aa=1.;float star=1.-smoothstep(-aa,aa,khatam(q,5.));
 float stripe=1.-smoothstep(.4,1.4,cell.x*.5-abs(mod(px.x,cell.x)-cell.x*.5));
 // Old paper: a slow fade, its fibres and the faintest warm spots, from the one noise tile (surface-noise.js).
 float fade=nzStep(px*.0006,vec2(.0006)).r,fibre=nzStep(px*.0042,vec2(.0042)).g;
 float spot=smoothstep(.15,.6,nzStep(px*.0030+3.,vec2(.0030)).a);
 c*=1.+fade*.030+fibre*.030-spot*.018;c*=mix(vec3(1.),vec3(1.02,.98,.92),spot*.3);
 vec3 ink=mix(vec3(.70,.50,.50),vec3(.78,.62,.40),night);
 c=mix(c,ink,star*mix(.13,.16,night));c=mix(c,ink,stripe*mix(.08,.07,night));
 vec2 d=(uv-focus)*vec2(res.x/res.y,1.);
 float pool=exp(-dot(d,d)*mix(5.,7.,night));
 c+=pool*mix(vec3(.05,.035,.02),vec3(.16,.10,.05),night);
 float edge=smoothstep(.35,1.05,length((uv-vec2(.5,.55))*vec2(1.,1.15)));
 return c*(1.-edge*mix(.16,.42,night));
}
// One slab's contact shadow: its front bottom edge (x0,y0)-(x1,y1) in uv, a tight dark line then a soft penumbra.
float contact(vec2 uv,vec4 e,float night){
 float t=clamp((uv.x-e.x)/max(e.z-e.x,1e-4),0.,1.),below=(mix(e.y,e.w,t)-uv.y)*res.y;
 float side=smoothstep(e.x-.02,e.x+.03,uv.x)*(1.-smoothstep(e.z-.03,e.z+.02,uv.x));
 float b=max(below,0.);
 return side*step(-1.,below)*(mix(.62,.72,night)*exp(-b/2.5)+mix(.30,.38,night)*exp(-b/16.));
}
// The wax holds the house (mirror.js): sharp where it touches the wood, softer with height above it. No two
// boards lie quite level, so the picture steps a little from one to the next; the grain draws it out and a joint
// swallows it. lie: how this place of the wood leans, and its grain; gap: how far it is a joint. Where the
// house does not stand in it the table is the plain wood it was.
vec3 waxed(vec3 wood,vec2 uv,vec3 lie,float gap){
 float t=clamp((uv.x-porch.x)/max(porch.z-porch.x,1e-4),0.,1.);
 float rise=max(0.,(mix(porch.y,porch.w,t)-uv.y)*res.y/foot); // how high the thing seen here stands, in house units
 float soft=.022+rise*.10;vec2 one=foot/res;          // one house unit on the screen
 vec2 p=vec2(1.-uv.x,uv.y)+lie.xy*min(rise,1.5)*one;
 float lod=log2(max(1.,soft*one.x*float(textureSize(mirror,0).x)));vec4 seen=vec4(0.);
 for(int i=-2;i<=2;i++){float o=float(i);
  seen+=textureLod(mirror,vec2(p.x,(p.y+o*soft*1.1*one.y-band.x)/(band.y-band.x)),lod)*exp(-o*o*.35);}
 seen/=1.+2.*exp(-.35)+2.*exp(-1.4);
 #ifdef TONE_MAPPING
 seen.rgb=toneMapping(seen.rgb);
 #endif
 // a joint is a groove: dark, and without wax
 float held=1.-smoothstep(REACH*.3,REACH,rise); // the higher it stands, the less of it the wax holds
 float wax=sheen*WAX*held*(1.-gap)*clamp(1.+lie.z*1.1,.45,1.4);
 // Where nothing stands in it, full is 0 and the wood is what it was. A glow may count more than once: 1 at most.
 float full=min(seen.a,1.);
 return wood*(1.-gap*.38*held*full)*(1.-wax*full)+seen.rgb*wax;
}
vec3 homeTable(vec2 px,vec2 uv,float night,out vec3 lie,out float gap){
 float depth=clamp((horizon-uv.y)*res.y/max(deep*unit,1.),0.,1.);
 vec3 c=mix(mix(vec3(.55,.38,.33),vec3(.25,.17,.17),night),mix(vec3(.36,.24,.22),vec3(.12,.08,.09),night),depth);
 float plank=log(1.+depth*9.)*6.;float seam=1.-smoothstep(0.,.06,abs(fract(plank)-.5)*2.-.9);
 // Each plank reads its own stretch of the noise tile: years and fibres along the board, one shade per plank.
 float own=nzH(floor(plank))-.5,narrow=54./((1.+depth*9.)*max(deep,1.)); // planks passed per unit of height
 float w=nzStep(vec2(px.x*.00105+own*5.3,plank*.42+own*3.1),vec2(.00105,narrow*.42)).b;
 float cloud=nzStep(vec2(px.x*.0007,plank*.09),vec2(.0007,narrow*.09)).r;
 gap=1.-seam;lie=vec3(own*.030+w*.035,own*.06+w*.05,w);
 c*=1.-seam*.18;c*=1.+w*.25+own*.10+cloud*.09;c*=vec3(1.+w*.04,1.,1.-w*.04);
 vec2 d=(uv-vec2(focus.x,horizon))*vec2(res.x/res.y*.6,2.4);
 c+=exp(-dot(d,d)*3.)*mix(vec3(.05,.035,.025),vec3(.16,.09,.04),night);
 float rim=1.-smoothstep(0.,2.5,(horizon-uv.y)*res.y);
 c=mix(c,mix(vec3(.75,.60,.52),vec3(.45,.33,.26),night),rim*.5);
 // contact shadows on the wood in front of the plinth and of the courtyard slab, so the house rests on the table;
 // each slab's mesh hides the shadow behind it, so the darker of the two is right everywhere
 float occl=max(contact(uv,plinth,night),contact(uv,porch,night));
 return c*(1.-min(occl,.8)); // a tight dark contact line, then a soft penumbra on the wood
}
vec3 homeRoom(vec3 play,float night,float dusk){
 if(home<=0.)return play;
 vec2 uv=gl_FragCoord.xy/(res*dpr),px=gl_FragCoord.xy/dpr;
 vec2 paper=(px-focus*res)/unit+origin;bool wall=uv.y>horizon;
 vec3 lie=vec3(0.);float gap=0.;
 vec3 room=wall?homeWall(paper,uv,night):homeTable(paper,uv,night,lie,gap);
 room=pow(max(room,vec3(0.)),vec3(2.2));
 // Evening: mauve above, apricot along the table's far edge; night opens into the sky behind.
 vec3 evening=pow(mix(vec3(.86,.55,.38),vec3(.52,.37,.47),smoothstep(horizon,1.,uv.y)),vec3(2.2));
 if(wall)room=mix(mix(room,evening,open*dusk*.78*(1.-night)),play,open*night);
 else room*=mix(vec3(1.),vec3(1.22,.80,.62),open*dusk*(1.-night));
 if(!wall&&sheen>0.)room=waxed(room,uv,lie,gap);
 return mix(play,room,home);
}`;
export function homeUniforms(){return {home:{value:0},open:{value:0},unit:{value:1},deep:{value:280},
 origin:{value:new T.Vector2(195,460)},horizon:{value:.3},focus:{value:new T.Vector2(.5,.55)},
 res:{value:new T.Vector2(390,844)},dpr:{value:1},
 mirror:{value:null},band:{value:new T.Vector2(0,1)},sheen:{value:0},foot:{value:40},
 plinth:{value:new T.Vector4(0,-1,0,-1)},porch:{value:new T.Vector4(0,-1,0,-1)}}}
const back=new T.Vector3(),middle=new T.Vector3(),size=new T.Vector2(),fl=new T.Vector3(),fr=new T.Vector3();
// The plinth's front bottom corners in the house's own frame (ornaments.js createGarden: 12.8 wide, bottom y -.70,
// front z .08+2.5), carried through the house's world matrix: the house is turned, so the edge slopes on screen.
export const PLINTH_FRONT={x:6.4,y:-.7,z:2.58};
// The courtyard slab's front bottom corners (levantine-setting.js: 10.2 wide, bottom -.70, front 2.93+.82).
export const PORCH_FRONT={x:5.1,y:-.7,z:3.75};
// The table's far edge sits just behind the house's plinth, and the lamp pool behind the middle of the house.
// The title's scale (screen pixels per unit of the house), kept so that play grows from it.
const pixelsPerUnit=(camera,h)=>h*camera.zoom/Math.max(1e-3,camera.top-camera.bottom);
export function updateHomeUniforms(u,{mix=0,open=0,camera,renderer,house=null}={}){
 u.home.value=mix;u.open.value=open;if(!(mix>0)||!camera||!renderer)return;
 renderer.getSize(size);u.res.value.set(Math.max(1,size.x),Math.max(1,size.y));u.dpr.value=renderer.getPixelRatio();
 back.set(0,-.7,-3.4).project(camera);middle.set(0,6.2,0).project(camera);
 u.horizon.value=open>0?T.MathUtils.clamp(back.y*.5+.5,-3,3):T.MathUtils.clamp(back.y*.5+.5,.04,.9);
 u.focus.value.set(middle.x*.5+.5,middle.y*.5+.5);
 const scale=pixelsPerUnit(camera,u.res.value.y);u.foot.value=scale;
 if(!(open>0)||!u.unit.base){u.unit.base=scale;u.origin.value.copy(u.focus.value).multiply(u.res.value);
  u.deep.value=Math.max(60,u.horizon.value*u.res.value.y)}
 u.unit.value=scale/u.unit.base;
 if(!house){u.plinth.value.set(0,-1,0,-1);u.porch.value.set(0,-1,0,-1);return;}
 house.updateMatrixWorld();const {x,y,z}=PLINTH_FRONT;
 house.localToWorld(fl.set(-x,y,z)).project(camera);house.localToWorld(fr.set(x,y,z)).project(camera);
 if(fl.x>fr.x)[fl.x,fr.x,fl.y,fr.y]=[fr.x,fl.x,fr.y,fl.y];
 u.plinth.value.set(fl.x*.5+.5,fl.y*.5+.5,fr.x*.5+.5,fr.y*.5+.5);
 const P=PORCH_FRONT;house.localToWorld(fl.set(-P.x,P.y,P.z)).project(camera);
 house.localToWorld(fr.set(P.x,P.y,P.z)).project(camera);
 if(fl.x>fr.x)[fl.x,fr.x,fl.y,fr.y]=[fr.x,fl.x,fr.y,fl.y];
 u.porch.value.set(fl.x*.5+.5,fl.y*.5+.5,fr.x*.5+.5,fr.y*.5+.5);
}
