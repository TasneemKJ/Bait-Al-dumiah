import * as T from 'three';

// Planar reflection (owner, 2026-12-27). Two things here lie flat and shine: the waxed table the house stands on
// (drawn by home-backdrop.js) and the water of the courtyard basin. Each looks into a small picture of the house taken
// by a second eye, the player's own turned over at the level of the wood or the water. The view has no perspective, so
// the picture lies under the house point for point. three.js's own Reflector knows only a perspective view.
export const LEVEL=-.7;                 // the table under the house, in the house's own frame
export const REACH=5.2;                 // the wax holds what stands this high at most: the ground floor, no roof
const SHARE=.33,TALL=.14;               // the table's picture, as shares of the screen's own width and height
const REST=3;                           // while nothing moves it is taken again every third frame
const WATER=[256,128];
const SMALL=.2;                         // a thing with a smaller radius is lost in the blur: half of all, left out
const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),basis=new T.Matrix4(),plane=new T.Plane(),
 up=new T.Vector3(0,1,0),row=new T.Vector4(),far=new T.Vector4(),at=new T.Vector3();
const over=v=>{v.y=-v.y;return v};
// The player's eye turned over at height `level`. The picture comes out swapped left to right. `box` is the part of the
// screen it must fill (u0,v0,u1,v1). What lies under the mirror is cut away by leaning the near plane onto it
// (Lengyel's oblique near plane).
export function mirrorEye(camera,level,eye,box=[0,0,1,1]){
 camera.matrixWorld.extractBasis(x,y,z);basis.makeBasis(over(x).negate(),over(y),over(z));
 eye.quaternion.setFromRotationMatrix(basis);eye.position.setFromMatrixPosition(camera.matrixWorld);
 eye.position.y=2*level-eye.position.y;
 const w=(camera.right-camera.left)/camera.zoom,h=(camera.top-camera.bottom)/camera.zoom,
  cx=(camera.right+camera.left)/2,cy=(camera.top+camera.bottom)/2;
 eye.left=-cx+w*(.5-box[2]);eye.right=-cx+w*(.5-box[0]);eye.bottom=cy+h*(box[1]-.5);eye.top=cy+h*(box[3]-.5);
 eye.near=camera.near;eye.far=camera.far;eye.updateProjectionMatrix();eye.updateMatrixWorld(true);
 plane.setFromNormalAndCoplanarPoint(up,at.set(0,level,0)).applyMatrix4(eye.matrixWorldInverse);
 const {normal:n,constant}=plane,p=eye.projectionMatrix.elements;
 far.set(Math.sign(n.x),Math.sign(n.y),1,1).applyMatrix4(eye.projectionMatrixInverse);
 row.set(n.x,n.y,n.z,constant);row.multiplyScalar(2/row.dot(far));
 p[2]=row.x;p[6]=row.y;p[10]=row.z;p[14]=row.w-1;
 eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();return eye;
}
// How much of the light a waxed or wet surface sends back at the slope the eye looks at it (Schlick).
export function sheen(camera){
 camera.getWorldDirection(z);return .04+.96*(1-Math.abs(z.y))**5;
}
// What is drawn only for the player's hand and stands loose in the house: it has no place in a mirror.
const MARKS=['object-interactions','selected-object-frame','object-clue-glint','object-clue-ring','object-select-burst',
 'slot-marks'];
export const handMarks=root=>MARKS.map(name=>root.getObjectByName(name)).filter(Boolean);
const picture=(w,h,mips)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,generateMipmaps:mips,
 minFilter:mips?T.LinearMipmapLinearFilter:T.LinearFilter,magFilter:T.LinearFilter});
// The water keeps its own colour and light; the mirror comes over it, held apart a little by the ripples.
function wet(material,look){
 material.onBeforeCompile=shader=>{Object.assign(shader.uniforms,look);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWet;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvWet=(modelMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vWet;uniform sampler2D wetMirror;uniform mat4 wetEye;uniform float wetSheen;`)
   .replace('#include <opaque_fragment>',`vec2 wetAt=(wetEye*vec4(vWet,1.)).xy*.5+.5;
   vec4 wetSeen=texture2D(wetMirror,wetAt);outgoingLight=mix(outgoingLight,wetSeen.rgb,wetSheen*wetSeen.a);
   #include <opaque_fragment>`)};
 material.customProgramCacheKey=()=>'wet';material.needsUpdate=true;
}
// Is it time for a new picture: has any of these numbers changed, or has the last one rested long enough? `lag` sets
// one mirror's turn a frame beside the other's.
function watch(lag=0){
 let seen=[],age=0;
 return now=>{const moved=now.length!==seen.length||now.some((v,i)=>Math.abs(v-seen[i])>1e-5);
  seen=now;age=moved?lag:(age+1)%REST;return moved||age===0};
}
// How far a thing reaches, in world units; measured once. Of a set of equal copies: how far one of them does.
const reach=new WeakMap();
function radius(o){
 if(!reach.has(o)){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
  reach.set(o,(o.userData.each??o.geometry.boundingSphere.radius)*o.matrixWorld.getMaxScaleOnAxis())}
 return reach.get(o);
}
export const isSmall=o=>radius(o)<SMALL; // too small for the table's mirror
export function createMirrors({scene,house,water,hidden=[]}){
 const table={eye:new T.OrthographicCamera(),due:watch(),target:null},
  pool={eye:new T.OrthographicCamera(),due:watch(1),target:null},size=new T.Vector2(),
  look={wetMirror:{value:null},wetEye:{value:new T.Matrix4()},wetSheen:{value:0}};
 if(water)wet(water.material,look);
 // Only the house and the lamps are in the picture: no sky, no marks for the hand, not the water in itself.
 function draw(renderer,m){
  const away=[...scene.children.filter(o=>o!==house&&!o.isLight),...hidden,water].filter(o=>o?.visible);
  house.traverseVisible(o=>{if(o.isMesh&&!o.children.length&&o!==water&&isSmall(o))away.push(o)});
  const was=renderer.getRenderTarget(),map=renderer.shadowMap,due=map.needsUpdate;for(const o of away)o.visible=false;
  // The shadows are never taken here, where things are missing; the frame itself takes them.
  map.needsUpdate=false;renderer.setRenderTarget(m.target);renderer.render(scene,m.eye);
  renderer.setRenderTarget(was);map.needsUpdate=due;for(const o of away)o.visible=true;
 }
 const level=y=>house.localToWorld(at.set(0,y,0)).y;
 function layTable({renderer,camera,uniforms:u,light}){
  const {x:l,y:a,z:r,w:b}=u.porch.value,seen=u.horizon.value>.01&&(Math.max(a,b)>0||l>0||r<1);
  u.sheen.value=seen?sheen(camera):0;if(!seen)return;
  renderer.getDrawingBufferSize(size);const w=Math.ceil(size.x*SHARE),h=Math.ceil(size.y*TALL);
  if(!table.target){table.target=picture(w,h,true);table.due=watch()}
  if(table.target.width!==w||table.target.height!==h){table.target.setSize(w,h);table.due=watch()}
  if(!table.due([...camera.matrixWorld.elements,...camera.projectionMatrix.elements,light]))return;
  const high=Math.min(1,u.horizon.value),reached=Math.min(a,b)-REACH*u.foot.value/u.res.value.y,
   low=Math.min(high-.02,Math.max(0,reached));
  u.band.value.set(low,high);mirrorEye(camera,level(LEVEL),table.eye,[0,low,1,high]);
  draw(renderer,table);u.mirror.value=table.target.texture;
 }
 function fillPool({renderer,camera,light}){
  const {radius}=water.geometry.parameters,box=[2,2,-1,-1];
  for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
   water.localToWorld(at.set(i*radius,j*radius,0)).project(camera);const u=at.x*.5+.5,v=at.y*.5+.5;
   box[0]=Math.min(box[0],u);box[1]=Math.min(box[1],v);box[2]=Math.max(box[2],u);box[3]=Math.max(box[3],v)}
  const seen=box[0]<1&&box[2]>0&&box[1]<1&&box[3]>0;look.wetSheen.value=seen?sheen(camera):0;
  // It is read through the eye that took it, so a frame or two late it still lies right.
  if(!seen)return;pool.target??=picture(...WATER,false);if(!pool.due([light]))return;
  mirrorEye(camera,water.getWorldPosition(at).y,pool.eye,box);draw(renderer,pool);
  look.wetMirror.value=pool.target.texture;
  look.wetEye.value.multiplyMatrices(pool.eye.projectionMatrix,pool.eye.matrixWorldInverse);
 }
 return {update(view){
  if(!view.on){view.uniforms.sheen.value=0;look.wetSheen.value=0;return}
  // The controls turn the view and leave its matrix a frame behind. Light is read in fiftieths: dusk is slow.
  view.camera.updateMatrixWorld();view={...view,light:Math.round(view.light*50)};
  layTable(view);if(water)fillPool(view);
 },dispose(){table.target?.dispose();pool.target?.dispose()}};
}
