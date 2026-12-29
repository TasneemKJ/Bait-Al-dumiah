import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

// The lens of a macro photograph (owner, 2026-12-27): what stands behind the dolls goes softly out of focus, the
// brightest places glow a very little, and the film curve (ACES) comes last. Low draws the plain picture instead. A
// device that cannot keep up goes without glow and blur, and keeps the rest: plain and lens are two sets of shaders.
export const GLOW={strength:.15,radius:.45,threshold:.72};
// How fast things blur behind the plane in focus, and how much at most, as shares of the picture's width.
export const DEPTH={doll:.016,most:.012,clear:.30};
const swap=(text,from,to)=>{
 if(!text.includes(from))throw new Error('three.js changed: '+from);
 return text.replace(from,to);
};
// three.js's own blur, with three changes: it reads the depth the picture was drawn with instead of drawing the house
// again, it knows a camera without perspective, and nothing in front of the dolls is ever blurred.
class Blur extends BokehPass{
 constructor(scene,camera){
  super(scene,camera,{focus:1,aperture:0,maxblur:DEPTH.most});const m=this.materialBokeh;
  m.defines.DEPTH_PACKING=0;m.defines.PERSPECTIVE_CAMERA=0;
  m.fragmentShader=swap(swap(m.fragmentShader,'float factor = ( focus + viewZ );',
   `float factor = min( 0.0, focus + viewZ + ${DEPTH.clear.toFixed(2)} );`),'gl_FragColor.a = 1.0;','');
 }
 render(renderer,write,read){
  const u=this.uniforms;u.tColor.value=read.texture;u.tDepth.value=read.depthTexture;
  u.nearClip.value=this.camera.near;u.farClip.value=this.camera.far;
  renderer.setRenderTarget(this.renderToScreen?null:write);this._fsQuad.render(renderer);
 }
 setSize(w,h){this.uniforms.aspect.value=w/h}
}
// The room behind the house is paint, not light: where nothing stands (the farthest depth) nothing glows.
class Glow extends UnrealBloomPass{
 constructor(size){
  super(size,GLOW.strength,GLOW.radius,GLOW.threshold);const m=this.materialHighPassFilter;
  m.uniforms.tDepth={value:null};
  m.fragmentShader='uniform sampler2D tDepth;\n'+swap(m.fragmentShader,
   'gl_FragColor = mix( outputColor, texel, alpha );',
   'alpha *= step( texture2D( tDepth, vUv ).x, .99999 );gl_FragColor = mix( outputColor, texel, alpha );');
 }
 render(renderer,write,read,...rest){
  this.materialHighPassFilter.uniforms.tDepth.value=this.depth();super.render(renderer,write,read,...rest);
 }
}
// The house is drawn into one picture, on a phone each edge out of four samples: hair, spectacles and thread are
// thinner there than a dot. A larger screen keeps two (four cost it 2 ms a frame). The other picture only carries
// whole screens from one step of the lens to the next: smoothing it, as three.js does, showed nothing.
export const samplesFor=(wide,tall,ratio)=>Math.min(wide,tall)<700||ratio<2?4:2;
// Half the memory and half the traffic of the format it replaces, with no transparency, which showed only as bright
// specks on the edges of leaves. Not every chip can draw into it with smooth edges, so it is asked.
function lightPicture(gl,samples){
 const most=gl.getExtension('EXT_color_buffer_float')&&
  gl.getInternalformatParameter(gl.RENDERBUFFER,gl.R11F_G11F_B10F,gl.SAMPLES);
 return most?.[0]>=samples?{type:T.UnsignedInt101111Type,format:T.RGBFormat}:{type:T.HalfFloatType};
}
export function createLens(renderer,scene,camera,paint={film:{value:0}}){
 let composer=null,blur=null,glow=null,drawn=null;const size=new T.Vector2(),was=new T.Vector2();
 const build=()=>{
  renderer.getDrawingBufferSize(size);const {clientWidth:wide,clientHeight:tall}=renderer.domElement;
  const samples=samplesFor(wide,tall,renderer.getPixelRatio()),phone=Math.min(wide,tall)<700;
  const target=new T.WebGLRenderTarget(size.x,size.y,{samples,
   ...phone?lightPicture(renderer.getContext(),samples):{type:T.HalfFloatType},
   depthTexture:new T.DepthTexture(size.x,size.y)});
  composer=new EffectComposer(renderer,target);composer.setPixelRatio(1);
  Object.assign(composer.renderTarget1,{samples:0,depthBuffer:false,depthTexture:null});
  composer.addPass(new RenderPass(scene,camera));composer.addPass(blur=new Blur(scene,camera));
  glow=new Glow(size.clone());glow.depth=()=>drawn;composer.addPass(glow);
  composer.addPass(new OutputPass());was.copy(size);
 };
 const drop=()=>{composer?.passes.forEach(p=>p.dispose());composer?.dispose();composer=null};
 return {
  // The picture the house is drawn into, for warm-start.js.
  target(){if(!composer)build();return composer.renderTarget2},
  // `focus`: how far away the dolls stand; `soft`: how fast things blur behind them (0: all sharp).
  draw({on,focus=1,soft=0,glow:shine=true}){
   if(!on){if(composer)drop();renderer.render(scene,camera);return}
   if(!composer)build();renderer.getDrawingBufferSize(size);
   if(!size.equals(was)){composer.setSize(size.x,size.y);was.copy(size)}
   blur.enabled=soft>1e-4;glow.enabled=shine;blur.uniforms.focus.value=focus;blur.uniforms.aperture.value=soft;
   // The steps change the two pictures over: the house always goes into the smoothed one.
   composer.readBuffer=composer.renderTarget2;composer.writeBuffer=composer.renderTarget1;
   drawn=composer.readBuffer.depthTexture;
   // The depth of every dot and sample is copied out only for a step that reads it.
   composer.readBuffer.resolveDepthBuffer=blur.enabled||glow.enabled;
   paint.film.value=renderer.toneMappingExposure;composer.render();paint.film.value=0;
  },
  dispose:drop,
 };
}
