import * as T from 'three';
import {UNFILM} from './film-curve.js';
import {seeded} from './foliage.js';

// Volumetric clouds in the night sky (owner, 2026-12-27: "volumetric clouds"): tufts of carded wool with real depth,
// lit from the moon's side and dark underneath. By day the house stands before the paper wall, so there is no sky.
// The volume is ray-marched ONCE into a small picture, a strip a frame, so nothing stutters; the picture holds light,
// cover and the moonlit edge, not colours. After that two readings of it drift across, the far one slower.
export const CLOUDS={size:[768,384],strips:16,span:[44,22],at:[-2.5,10,-10.5],drift:.05,steps:26};
export const NIGHT_WOOL={lit:0x6a6687,shade:0x37334f,edge:0xe6c79a};
// Seven clouds that tile over 44 units: middle, height of the flat base, half width, how high they heap.
const BANKS=[[26.5,9.4,4.6,1.65],[16.6,13.6,2.9,1.0],[37.5,12.2,4.0,1.35],[6.0,10.4,4.4,1.5],[27.6,16.2,1.9,.62],
 [20.2,5.5,4.6,1.75],[31.5,7.0,3.6,1.3]];
// Each cloud is seven or eight soft balls on one flat base, the largest near the middle.
export function puffs(){
 const rnd=seeded(29),out=[];
 for(const [x,y,w,h] of BANKS)for(let i=0;i<7;i++){
  const t=(i+.5)/7*2-1,r=h*(.62+.75*(1-t*t))*(.82+.36*rnd());
  out.push(new T.Vector4(x+t*w*.86+(rnd()-.5)*.5,y+r*.55,(rnd()-.5)*1.6,r));
 }
 return out;
}
// A small block of noise that tiles in all three directions: three octaves, one byte a cell, worked out once.
export function woolNoise(n=32){
 const data=new Uint8Array(n*n*n),soft=t=>t*t*(3-2*t);
 const at=(x,y,z,s)=>{let v=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1442695041)^Math.imul(s,69069);
  v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967296};
 for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){let sum=0,all=0;
  for(let o=0;o<3;o++){const c=4<<o,u=x*c/n,v=y*c/n,w=z*c/n,i=Math.floor(u),j=Math.floor(v),k=Math.floor(w);
   const a=soft(u-i),b=soft(v-j),d=soft(w-k),weight=.5**o;let s=0;
   for(let q=0;q<8;q++){const e=q&1,f=q>>1&1,g=q>>2;
    s+=at((i+e)%c,(j+f)%c,(k+g)%c,o)*(e?a:1-a)*(f?b:1-b)*(g?d:1-d)}
   sum+=s*weight;all+=weight}
  data[x+n*(y+n*z)]=Math.round(255*sum/all)}
 const t=new T.Data3DTexture(data,n,n,n);t.format=T.RedFormat;t.minFilter=t.magFilter=T.LinearFilter;
 t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t;
}
const flat='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const COUNT=BANKS.length*7;
// Cover of the wool at p (span units, depth in z): soft balls, cut flat below, torn at the edge by the noise.
const march=`varying vec2 vUv;precision highp sampler3D;uniform sampler3D wool;uniform vec4 puff[${COUNT}];
float cover(vec3 p){
 float b=-1.;
 // no base is ruled straight
 p.y+=(texture(wool,vec3(p.x*8./44.,.3,p.z*.2)).r-.5)*.9;
 for(int i=0;i<${COUNT};i++){vec3 d=p-puff[i].xyz;d.x=mod(d.x+22.,44.)-22.;
  float base=smoothstep(-.62,-.30,d.y/puff[i].w);b=max(b,(1.-length(d)/puff[i].w)-(1.-base));}
 if(b<-.35)return 0.;
 vec3 q=vec3(p.x*8./44.,p.y*.19,p.z*.19);
 float n=texture(wool,q).r*.62+texture(wool,vec3(p.x*24./44.,p.y*.56,p.z*.56)).r*.38;
 return smoothstep(.02,.30,b+(n-.54)*1.05);
}
void main(){
 vec3 moon=normalize(vec3(-.62,.62,.48)),p=vec3(vUv*vec2(44.,22.),2.6);
 float through=1.,light=0.,rim=0.;const float stride=5.2/float(${CLOUDS.steps});
 for(int i=0;i<${CLOUDS.steps};i++){
  float d=cover(p);
  if(d>.01){
   float shade=0.;for(int j=1;j<5;j++)shade+=cover(p+moon*(float(j)*.34-.12));
   float lit=exp(-shade*.62),taken=1.-exp(-d*stride*3.4);
   light+=through*taken*lit;rim+=through*taken*lit*lit*(1.-d);through*=1.-taken;
   if(through<.02)break;
  }
  p.z-=stride;
 }
 float all=max(1.-through,1e-3);gl_FragColor=vec4(light/all,rim/all,0.,1.-through);
}`;
const place='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const show=`varying vec2 vUv;precision highp sampler3D;uniform sampler3D fibre;uniform sampler2D wool;
uniform vec3 lit,shade,edge;uniform float night,drift;${UNFILM}
// Up close the wool has fibres: they pull the picture about by a hair and fray its edge, so it is never a blur.
vec4 tuft(vec2 at){
 vec3 q=vec3(at*vec2(44.,22.),.5);
 float a=texture(fibre,q*vec3(.30,.55,1.)).r-.5,b=texture(fibre,q*vec3(.9,1.7,1.)+.4).r-.5;
 vec4 w=texture2D(wool,at+vec2(a*.9+b*.5,a*.7-b*.6)*vec2(.0090,.0180));
 float strand=texture(fibre,q*vec3(1.6,3.4,1.)+a*.8).r-.5;
 w.a=clamp(w.a+strand*1.5*w.a*(1.-w.a)*2.,0.,1.);
 return vec4(mix(shade,lit,smoothstep(.06,.80,w.r+strand*.16))+edge*w.g*w.g*.50,w.a);}
void main(){
 vec2 up=vUv*2.+vec2(.31-drift*.5,-.72);
 vec4 far=tuft(up),near=tuft(vUv-vec2(drift,0.));
 far.rgb=mix(far.rgb,shade,.45);far.a*=.55*smoothstep(0.,.05,up.y)*smoothstep(1.,.95,up.y);
 float a=near.a+far.a*(1.-near.a);vec3 c=(near.rgb*near.a+far.rgb*far.a*(1.-near.a))/max(a,1e-3);
 float sides=smoothstep(0.,.06,vUv.y)*smoothstep(1.,.94,vUv.y);
 gl_FragColor=vec4(film>0.?unfilm(c,film):c,a*night*sides*.92);
 #include <colorspace_fragment>
}`;
export function createClouds(scene,renderer,film){
 const [w,h]=CLOUDS.size,target=new T.WebGLRenderTarget(w,h,{depthBuffer:false,wrapS:T.RepeatWrapping,
  minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const paint=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:flat,fragmentShader:march,
  uniforms:{wool:{value:woolNoise()},puff:{value:puffs()}},depthTest:false,depthWrite:false}));
 paint.frustumCulled=false;const room=new T.Scene(),eye=new T.Camera();room.add(paint);
 const colour=c=>({value:new T.Color(c)}),uniforms={wool:{value:target.texture},fibre:paint.material.uniforms.wool,
  lit:colour(NIGHT_WOOL.lit),
  shade:colour(NIGHT_WOOL.shade),edge:colour(NIGHT_WOOL.edge),night:{value:0},drift:{value:0},film:film??{value:0}};
 const sky=new T.Mesh(new T.PlaneGeometry(...CLOUDS.span),new T.ShaderMaterial({vertexShader:place,
  fragmentShader:show,uniforms,transparent:true,depthWrite:false}));
 sky.name='night-clouds';sky.position.set(...CLOUDS.at);sky.visible=false;scene.add(sky);
 let done=0;
 function strip(){ // the target's own scissor: the renderer's is multiplied by the screen's pixel ratio
  const was=renderer.getRenderTarget(),clear=renderer.autoClear,wide=w/CLOUDS.strips;
  target.scissorTest=true;target.scissor.set(done*wide,0,wide,h);renderer.autoClear=false;
  renderer.setRenderTarget(target);renderer.render(room,eye);renderer.setRenderTarget(was);renderer.autoClear=clear;
  if(++done<CLOUDS.strips)return;
  paint.geometry.dispose();paint.material.dispose();
 }
 return {sky,painted:()=>done,update(night,seconds,still){
  if(done<CLOUDS.strips)strip();
  sky.visible=night>.02&&done===CLOUDS.strips;uniforms.night.value=night;
  if(!still)uniforms.drift.value=seconds*CLOUDS.drift/CLOUDS.span[0]%2;
 }};
}
