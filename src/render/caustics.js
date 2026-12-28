import * as T from 'three';

// Water caustics (owner, 2026-12-27). The lamp's light bends where it enters the basin, and the slow swell of the
// water gathers it in a net on the floor. Nothing here is a painted pattern: some thousand points of light fall
// through the moving surface, and where many land it is bright. Light is only moved: a line takes its brightness from
// the dark cells beside it. A true ray of this swell would meet far under so shallow a floor, so the swell is read
// steeper than the drawn water, which stays flat.
export const FLOOR={depth:.193,wall:.508,rim:.044}; // water to tile, middle to stone, water to the rim's top
export const POINTS=120,NET={size:192,half:.64};     // points a side; the net's picture, and half the floor it covers
export const GLOW=.08;                              // how much of the lamp the floor sends back up through the water
export const MOON=2.5;                              // the moon is weak, but an eye used to the dark finds its net
const SHADE=.45; // what the water loses where no light of the lamp reaches the floor
const SOFT=.0095,LENS=.19,INDEX=1.333,SPOUT={half:.085,far:.252};
// Long and short swell from all sides: [length, angle, steepness, start].
export const WAVES=[[.38,.12,.085,1.1],[.33,1.46,.085,4.0],[.40,2.66,.085,.4],[.35,3.93,.085,5.2],[.36,5.14,.085,2.7],
 [.21,.62,.070,3.3],[.19,1.71,.070,.9],[.225,2.74,.070,5.8],[.18,3.70,.070,2.1],[.20,4.83,.070,4.6],
 [.215,5.82,.070,1.7]].map(([long,angle,steep,start])=>{const k=2*Math.PI/long;
 return {x:Math.cos(angle)*k,z:Math.sin(angle)*k,steep,start,rate:.255*Math.sqrt(k)}}); // short swell turns quicker
const ROUND=2*Math.PI,RING=.1855; // the drawn ring's own radius (levantine-setting.js)
// How far to the side a ray gets for each step down, once it is in the water (Snell).
export function sink(way,out=new T.Vector2()){
 const flat=Math.hypot(way.x,way.z)/INDEX;if(flat<1e-6)return out.set(0,0);
 return out.set(way.x,way.z).multiplyScalar(flat/Math.sqrt(1-flat*flat)/Math.hypot(way.x,way.z));
}
// The swell at a moment. Its turns are cut to one round here: hours of play would wear out the shader's numbers.
export function swell(time,out=WAVES.map(()=>new T.Vector4())){
 WAVES.forEach((w,i)=>out[i].set(w.x,w.z,w.steep,(((w.start-w.rate*time)%ROUND)+ROUND)%ROUND));return out;
}
// The basin is an eight-sided well: how far a place is from its middle, counted toward the nearest side.
const WELL=`float well(vec2 p){vec2 a=abs(p);return max(max(a.x,a.y),(a.x+a.y)*.70710678);}`;
const FALL=`uniform vec4 waves[${WAVES.length}];uniform vec2 sun,lamp;uniform float ring,wide;${WELL}
void main(){vec2 p=position.xy,tilt=vec2(0.);
 for(int i=0;i<${WAVES.length};i++){vec4 w=waves[i];tilt+=normalize(w.xy)*w.z*cos(dot(w.xy,p)+w.w);}
 float r=length(p)+1e-4,u=(r-ring)/.035;tilt-=p/r*.10*u*exp(.5-.5*u*u);
 bool shaded=well(p)>${FLOOR.wall}||well(p-lamp*${FLOOR.rim})>${FLOOR.wall}||
  length(p-lamp*clamp(dot(p,lamp),0.,${SPOUT.far}))<${SPOUT.half};
 gl_Position=shaded?vec4(2.,2.,2.,1.):vec4((p+sun*${FLOOR.depth}+tilt*${LENS})/${NET.half},0.,1.);
 gl_PointSize=wide;}`;
const SPOT=`uniform float share,wide,soft;void main(){vec2 d=(gl_PointCoord-.5)*wide*${2*NET.half/NET.size};
 gl_FragColor=vec4(share*exp(-dot(d,d)/(2.*soft*soft)));}`;
// The eye's ray goes down through the water to the floor, or to a wall before it. The net there is the net the same
// light would draw on the floor below; a wall gets the share it is turned to.
const LOOK=`uniform sampler2D netMap;uniform vec3 netLight;uniform vec2 netAt,netEye,netSun;
 uniform float netOn;varying vec3 vPool;
 void netSide(vec2 n,vec2 q,inout float down,inout vec2 side){float go=dot(n,netEye);
  float far=(${FLOOR.wall}-sign(go)*dot(n,q))/max(abs(go),1e-4);if(far<down){down=far;side=sign(go)*n;}}
 float netThere(){vec2 q=vPool.xz-netAt,side=vec2(0.);float down=${FLOOR.depth};
  netSide(vec2(1.,0.),q,down,side);netSide(vec2(0.,1.),q,down,side);
  netSide(vec2(.70710678),q,down,side);netSide(vec2(.70710678,-.70710678),q,down,side);
  vec2 p=q+netEye*down+netSun*(${FLOOR.depth}-down);float lit=texture2D(netMap,p/${2*NET.half}+.5).r;
  return side==vec2(0.)?lit:lit*max(0.,dot(side,netSun));}`;
function sew(material,look){
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{before.call(material,shader,renderer);Object.assign(shader.uniforms,look);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPool;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvPool=(modelMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>\n${LOOK}`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   if(netOn>0.){float net=netThere()-1.;diffuseColor.rgb*=1.+${SHADE}*min(net,0.);
    totalEmissiveRadiance+=netLight*vec3(.92,1.,.86)*max(net,0.);}`)};
 material.customProgramCacheKey=()=>key+'-net';material.needsUpdate=true;
}
function pointsOfLight(){
 const at=new Float32Array(POINTS*POINTS*3),step=2*NET.half/POINTS;let i=0;
 for(let a=0;a<POINTS;a++)for(let b=0;b<POINTS;b++){at[i++]=(a+.5)*step-NET.half;at[i++]=(b+.5)*step-NET.half;i++}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(at,3));
 const sigma=SOFT*NET.size/(2*NET.half),share=(NET.size/POINTS)**2/(2*Math.PI*sigma*sigma);
 const material=new T.ShaderMaterial({vertexShader:FALL,fragmentShader:SPOT,depthTest:false,depthWrite:false,
  transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
  uniforms:{waves:{value:swell(0)},sun:{value:new T.Vector2()},lamp:{value:new T.Vector2()},ring:{value:RING},
   wide:{value:Math.ceil(sigma*6)},soft:{value:SOFT},share:{value:share}}});
 const points=new T.Points(geometry,material);points.frustumCulled=false;return points;
}
export function createCaustics({water,ripple,key}){
 const points=pointsOfLight(),scene=new T.Scene(),eye=new T.Camera(),fall=points.material.uniforms,at=new T.Vector3(),
  way=new T.Vector3(),look={netMap:{value:null},netLight:{value:new T.Color(0,0,0)},netAt:{value:new T.Vector2()},
   netEye:{value:new T.Vector2()},netSun:{value:new T.Vector2()},netOn:{value:0}};
 scene.add(points);sew(water.material,look);let target=null,drawn=null,turn=false;
 function seen(camera){
  camera.updateMatrixWorld();water.getWorldPosition(at);look.netAt.value.set(at.x,at.z);
  const w=(camera.right-camera.left)/camera.zoom,h=(camera.top-camera.bottom)/camera.zoom,r=FLOOR.wall*1.1;
  at.project(camera);return Math.abs(at.x)<1+2*r/w&&Math.abs(at.y)<1+2*r/h;
 }
 function draw(renderer,time){
  target??=new T.WebGLRenderTarget(NET.size,NET.size,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,
   minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:4});
  swell(time,fall.waves.value);fall.ring.value=RING*ripple.scale.x;
  way.subVectors(key.target.position,key.position).normalize();sink(way,fall.sun.value);
  fall.lamp.value.set(way.x,way.z).normalize();look.netSun.value.copy(fall.sun.value);
  const was=renderer.getRenderTarget(),map=renderer.shadowMap,due=map.needsUpdate;map.needsUpdate=false;
  renderer.setRenderTarget(target);renderer.render(scene,eye);renderer.setRenderTarget(was);map.needsUpdate=due;
  look.netMap.value=target.texture;drawn=time;
 }
 return {update({renderer,camera,time,on,night=0}){
  if(!on||!seen(camera)){look.netOn.value=0;look.netLight.value.setRGB(0,0,0);drawn=null;return}
  look.netOn.value=1;
  look.netLight.value.copy(key.color).multiplyScalar(key.intensity*GLOW*(1+(MOON-1)*night));
  sink(camera.getWorldDirection(way),look.netEye.value);
  // The water is slow: a new net every other frame, and none while time stands still.
  if(drawn===null){turn=false;draw(renderer,time)}else if(time!==drawn&&(turn=!turn))draw(renderer,time);
 },dispose(){target?.dispose();points.geometry.dispose();points.material.dispose()}};
}
