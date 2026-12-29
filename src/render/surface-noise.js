import {BOUNCED,BOUNCE_READ,BOUNCE_LIGHT} from './bounce-light.js';
import {letThrough} from './translucent.js';
import * as T from 'three';
import {reliefFor,roughFor} from './surface-relief.js';
import {SHADE,SHADE_VERTEX,SHADE_READ,SHADE_LIGHT} from './surface-shade.js';
import {WINDOW_UNIFORMS} from './window-light.js';
import {CLOTH,DOTS,TEXTILE,isCloth} from './textile.js';

// Surfaces made by hand (owner, 2026-12-27). One tile of noise is worked out once, at load, and every surface only
// reads it: worked out live for each pixel, the same noise lost the graphics. The dolls stay clean porcelain.
// R cloud (slow, bent) · G tooth (fine) · B wood (years and fibres along x) · A patches (middling, uneven)
export const NOISE_SIZE=512;
const byte=v=>Math.max(0,Math.min(255,Math.round(128+127*v))),wrap=(v,n)=>((v%n)+n)%n;
const quintic=t=>t*t*t*(t*(t*6-15)+10);
const GAIN=3; // slopes are small: stored three times as steep, read back at their own size
let tiles=null;

// Gradient noise that repeats after (px, py) cells, from a fixed seed: the house is the same on every phone.
function repeatingNoise(){
 let seed=7;const next=()=>(seed=seed*16807%2147483647)/2147483647,order=Array.from({length:256},(_,i)=>i);
 for(let i=255;i>0;i--){const j=Math.floor(next()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 const gx=[],gy=[];for(let i=0;i<256;i++){const a=next()*Math.PI*2;gx.push(Math.cos(a));gy.push(Math.sin(a))}
 return (x,y,px,py,layer)=>{
  const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=quintic(f),v=quintic(g);
  const i0=wrap(i,px),i1=wrap(i+1,px),j0=wrap(j,py),j1=wrap(j+1,py);
  const corner=(a,b,dx,dy)=>{const h=order[(order[(a+layer)&255]+b)&255];return gx[h]*dx+gy[h]*dy};
  const a=corner(i0,j0,f,g),b=corner(i1,j0,f-1,g),c=corner(i0,j1,f,g-1),d=corner(i1,j1,f-1,g-1);
  const low=a+u*(b-a),high=c+u*(d-c);return 1.45*(low+v*(high-low));
 };
}
function dataTile(name,data){
 const t=new T.DataTexture(data,NOISE_SIZE,NOISE_SIZE,T.RGBAFormat);t.name=name;t.wrapS=t.wrapT=T.RepeatWrapping;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;
 t.needsUpdate=true;t.userData.shared=true;return t;
}
// Two tiles from one working-out: the noise itself, and the slopes of its tooth and its wood (the fine normal map).
function bake(){
 const noise=repeatingNoise(),N=NOISE_SIZE,data=new Uint8Array(N*N*4),slopes=new Uint8Array(N*N*4);
 const tooth=new Float32Array(N*N),wood=new Float32Array(N*N);
 const layers=(x,y,px,py,n,layer)=>{let sum=0,part=.56,step=1;
  for(let i=0;i<n;i++){sum+=part*noise(x*step,y*step,px*step,py*step,layer+i*17);part*=.5;step*=2}return sum};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,k=y*N+x,i=k*4;
  const wx=layers(u*4,v*4,4,4,2,3),wy=layers(u*4,v*4,4,4,2,90),bend=layers(u*3,v*4,3,4,2,40);
  tooth[k]=1.2*layers(u*32,v*32,32,32,3,60);
  wood[k]=.9*noise(u*3,v*14+bend*5,3,14,120)+.45*noise(u*10,v*72+bend*20,10,72,150);
  data[i]=byte(1.3*layers(u*4+wx*1.3,v*4+wy*1.3,4,4,4,11));data[i+1]=byte(tooth[k]);data[i+2]=byte(wood[k]);
  data[i+3]=byte(1.3*layers(u*7+wy*.9,v*7+wx*.9,7,7,3,200));
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=(y*N+x)*4,l=y*N+wrap(x-1,N),r=y*N+wrap(x+1,N),d=wrap(y-1,N)*N+x,t=wrap(y+1,N)*N+x;
  [tooth,wood].forEach((h,k)=>{slopes[i+k*2]=byte((h[r]-h[l])*.5*GAIN);slopes[i+k*2+1]=byte((h[t]-h[d])*.5*GAIN)});
 }
 return [dataTile('handmade-noise',data),dataTile('handmade-slopes',slopes)];
}
export const noiseTile=()=>(tiles??=bake())[0],noiseSlopes=()=>(tiles??=bake())[1];
export const NOISE_READ=`uniform sampler2D nzMap;uniform float uDots;vec4 nzT2(vec2 p){return texture2D(nzMap,p)*2.-1.;}
float nzH(float x){return fract(sin(x*127.1+3.7)*43758.5453);}`;

// v: share of brightness · warm: hue, a little to the warm or the cool side with v · h: height, in house
// units, of the fine relief (the tooth; on wood, the grain) · rough: added to the roughness, + drier, - smoother:
// wax and tarnish come in patches (n.a), each leaf, board and roof tile has its own, cloth is dry all over.
// n is the tile on this surface, w the wood's grain, own the shade that belongs to one board, stone or roof tile.
export const HAND={
 paint:'v=n.r*.080+n.g*.022+own*.085;warm=n.r*.035+own*.03;h=.0016;rough=n.a*.26+own*.22;',
 wall:'v=n.r*.135+n.g*.040;warm=n.r*.060;h=.0030;rough=-.25*max(0.,n.a);',
 wood:'v=w*.24+n.r*.05+own*.12;warm=w*.05+own*.04;h=.0022;rough=w*.16+n.a*.34+own*.12;',
 tile:`float mine=nzH(dot(floor(vMapUv*uCells),vec2(1.,13.))+uO)-.5;
  v=mine*.10+n.r*.07+n.g*.02;warm=mine*.05+n.a*.02;h=.0012;rough=n.a*.22+mine*.20;`,
 stone:`float edge=dot(smoothstep(.80,1.,abs(vPart.xyz)),vec3(1.))-1.;
  v=own*.17+n.r*.09+n.g*.045;warm=own*.07;h=.0040;rough=n.a*.20-.28*max(0.,edge);`,
 brass:'v=n.a*.10;warm=-n.a*.04;rough=-.06-n.a*.42+own*.14;',
 // A named finish (primitives.js FINISH): cloth stitched in diamonds, each one full, its seam drawn in.
 quilt:'v=lift*.05-.10*seam;warm=.02*seam;h=.0016;rough=n.a*.03;',
};
// Rain on the courtyard's paving (owner, 2026-12-29): wet stone is darker and shines, most where the water stands. Only
// the paving under the open sky reads it; the tiles of the rooms hold a dry nought.
// The lit rooms stand in the water, drawn out towards the eye as a lamp is on a wet street, and only as bright as
// they are.
const WET={value:0},DRY={value:0},LAMPS={value:0};
export const wetStones=(rain,night=0)=>{WET.value=Math.min(1,Math.max(0,rain||0));LAMPS.value=.05+.24*night};
const POOL=`
  float pool=uWet*(.55+.45*smoothstep(-.10,.35,n.r+mine*.5));v-=.42*pool;rough-=.44*pool;h*=1.-.8*pool;
  float open=smoothstep(.08,.45,abs(vP.x))*(1.-smoothstep(4.1,4.7,abs(vP.x)));
  float streak=.55+1.1*nzT2(vec2(vP.x*.55,vP.y*.05)).r;
  nzGlow=mix(vec3(.88,.80,.50),vec3(1.,.56,.36),smoothstep(-.4,.4,vP.x))*pool*open*max(0.,streak)*
   (.35+.65*smoothstep(-.7,.7,vP.y))*uLamps;`;
// What a material is, read from how it was made. Glass, glaze, glows and see-through things answer null (clean);
// a sheer curtain is see-through and cloth all the same.
export function surfaceKind(m){
 if(!m?.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.emissive.getHex()!==0)return null;
 if(m.transparent&&!m.userData.through)return null;
 const finish=m.userData.finish; // named by the house (primitives.js finished), before any map
 if(HAND[finish]||isCloth(finish))return finish;
 const name=m.map?.name??'',pattern=m.map?.userData.pattern??'';
 if(name.startsWith('waxed-walnut'))return 'wood';
 if(pattern.startsWith('limewash'))return 'wall';if(pattern.startsWith('eight-point'))return 'tile';
 if(pattern.startsWith('stepped'))return 'pile';if(m.metalness>.4)return 'brass';
 if(m.map)return m.bumpMap?'cloth':m.map.repeat.x>1?'tile':null;
 return m.vertexColors&&m.roughness>.9?'stone':'paint';
}
const WOOD=`vec3 dir=dot(vPart.xyz,vPart.xyz)>.1?normalize(vPart.xyz):vec3(1.,0.,0.),side=cross(dir,nn);
 float sl=length(side);side=sl>.2?side/sl:normalize(cross(dir,vec3(.3,.5,.8)));
 vec2 at=vec2(dot(vP,dir)*.22+own*7.,dot(vP,side)*.85+own*3.);float w=nzT2(at).b;`;
// A quilt's diamonds, a third of a unit across: how far up in its own diamond a point lies, and how near a seam.
// Both are gone where a diamond is too small to draw.
const QUILT=`vec2 on=bl.x>.5?vP.zy:bl.y>.5?vP.xz:vP.xy,cell=fract(vec2(on.x+on.y,on.x-on.y)*3.2)-.5;
 float near=1.-smoothstep(.10,.30,length(fwidth(on))*3.2),lift=(cell.x-cell.y)*near;
 float seam=near*(1.-smoothstep(0.,.20,.5-max(abs(cell.x),abs(cell.y))));`;
const per=(NOISE_SIZE/GAIN).toFixed(4);
// The slope of the fine relief, along the surface's own axes, from the tile of slopes.
const SLOPE={wood:`vec2 g=(texture2D(nzSlopes,at).ba*2.-1.)*vec2(.22,.85);nzSlope=(dir*g.x+side*g.y)*h*${per};`,
 other:`vec2 gx=texture2D(nzSlopes,q.zy).rg*2.-1.,gy=texture2D(nzSlopes,q.xz).rg*2.-1.;
 vec2 gz=texture2D(nzSlopes,q.xy).rg*2.-1.;
 nzSlope=(bl.x*vec3(0.,gx.y,gx.x)+bl.y*vec3(gy.x,0.,gy.y)+bl.z*vec3(gz,0.))*.25*h*${per};`};
// A stone's edges are worn round: its corners are at -1 and 1 on each axis (label), and the last fifth turns away.
const WORN='nzSlope-=.40*sign(vPart.xyz)*smoothstep(.80,1.,abs(vPart.xyz));';
const VERTEX=`#include <project_vertex>
 mat4 nzModel=modelMatrix;
#ifdef USE_INSTANCING
 nzModel=modelMatrix*instanceMatrix;
#endif
 vec3 nzS=vec3(length(nzModel[0].xyz),length(nzModel[1].xyz),length(nzModel[2].xyz));
 vP=position*nzS;vN2=normal/nzS;vPart=aPart;cloth=uCloth>.5?uCloth:uv.x;${SHADE_VERTEX}`;
const colour=kind=>`#include <color_fragment>
 {float v=0.,warm=0.,h=0.,rough=0.,own=nzH(vPart.w+uO)-.5;
 vec3 nn=normalize(vN2),bl=pow(abs(nn),vec3(6.));bl/=bl.x+bl.y+bl.z;
 vec3 q=vP*.25+vec3(uO*.137,uO*.071,uO*.093)+own*.7;
 vec4 n=nzT2(q.zy)*bl.x+nzT2(q.xz)*bl.y+nzT2(q.xy)*bl.z;
 vec3 thread=vec3(0.);
 ${isCloth(kind)?TEXTILE+'thread=a1*sl.x+a2*sl.y;':
  ({wood:WOOD,quilt:QUILT}[kind]??'')+HAND[kind]}${kind==='tile'?POOL:''}
 diffuseColor.rgb*=max(.3,1.+v);diffuseColor.rgb*=vec3(1.+warm,1.,1.-warm);nzR=rough;
 ${SLOPE[kind]??SLOPE.other}${kind==='stone'?WORN:''}nzSlope+=thread;}`;
// Slopes turn into view space as normals do; the part along the normal itself is left out.
const RELIEF=`#include <normal_fragment_maps>
 {vec3 sl=normalMatrix*(nzSlope/vec3(length(normalMatrix[0]),length(normalMatrix[1]),length(normalMatrix[2])));
 normal=normalize(normal-sl+dot(sl,normal)*normal);}`;
let made=0;
function dress(m,kind){
 const offset=(made++*3.71)%50,cells=m.map?.repeat.x>1?4:8; // the courtyard's map holds 4 tiles a side, a room's 8
 m.normalMap=reliefFor(m.map);m.roughnessMap??=roughFor(m.map);
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,SHADE,BOUNCED,WINDOW_UNIFORMS,{nzMap:{value:noiseTile()},nzSlopes:{value:noiseSlopes()},
   uO:{value:offset},uCells:{value:cells},uCloth:{value:CLOTH[kind]??0},uDots:DOTS,
   uWet:m.map?.name==='courtyard-stone'?WET:DRY,uLamps:LAMPS});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute vec4 aPart;varying vec3 vP;varying vec3 vN2;varying vec4 vPart;varying vec3 vAt;varying vec3 vOut;
 uniform float uCloth;varying float cloth;`)
   .replace('#include <project_vertex>',VERTEX);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vP;varying vec3 vN2;varying vec4 vPart;varying float cloth;
 uniform float uO,uCells,uWet,uLamps;vec3 nzGlow=vec3(0.);
 uniform sampler2D nzSlopes;uniform mat3 normalMatrix;vec3 nzSlope=vec3(0.);float nzR=0.;${NOISE_READ}
 ${SHADE_READ}
 ${BOUNCE_READ}`)
   .replace('#include <color_fragment>',colour(kind))
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor+nzR,.15,1.);`).replace('#include <normal_fragment_maps>',RELIEF)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=nzGlow;')
   .replace('#include <aomap_fragment>',SHADE_LIGHT+BOUNCE_LIGHT);
 };
 const program=isCloth(kind)?'textile':kind;m.customProgramCacheKey=()=>'handmade-'+program;m.needsUpdate=true;
 return m.userData.through?letThrough(m):m;
}
// Each part of a batch (or a mesh alone) is told its longest side and a number of its own. A stone needs no longest
// side: a block is told how far each corner is from its middle (-1 to 1), any other stone nought.
const size=new T.Vector3(),axes=[new T.Vector3(),new T.Vector3(),new T.Vector3()],NONE=new T.Vector3();let parts=0;
function longestSide(geometry,matrix){
 geometry.computeBoundingBox();geometry.boundingBox.getSize(size);matrix.extractBasis(...axes);
 const long=axes.map((a,i)=>a.length()*size.getComponent(i));
 return axes[long.indexOf(Math.max(...long))].normalize();
}
// A set made of equal things (batching.js) keeps the two for each of its copies.
function labelCopies(set){
 const data=new Float32Array(set.count*4),m=new T.Matrix4(),scale=new T.Vector3();set.geometry=set.geometry.clone();
 for(let i=0;i<set.count;i++){set.getMatrixAt(i,m);scale.setFromMatrixScale(m);
  longestSide(set.geometry,m.makeScale(...scale.toArray())).toArray(data,i*4);data[i*4+3]=++parts%997}
 set.geometry.setAttribute('aPart',new T.InstancedBufferAttribute(data,4));
}
function label(o){
 if(o.geometry.attributes.aPart)return;
 if(o.userData.each)return labelCopies(o);
 const data=new Float32Array(o.geometry.attributes.position.count*4);
 const stone=surfaceKind(o.material)==='stone',corner=new T.Vector3();
 const write=(from,count,side,part)=>{const id=++parts%997,p=part?.geometry.attributes.position;
  const block=stone&&part?.geometry.type==='BoxGeometry'&&Math.max(...part.scale.toArray())<.6;
  for(let i=from;i<from+count;i++){if(stone)side=block?corner.fromBufferAttribute(p,i-from).multiplyScalar(2):NONE;
   side.toArray(data,i*4);data[i*4+3]=id}};
 if(o.bakedParts){const inverse=o.matrixWorld.clone().invert(),m=new T.Matrix4();
  for(const p of o.bakedParts)write(p.vertexStart,p.vertexCount,
   longestSide(p.source.geometry,m.multiplyMatrices(inverse,p.source.matrixWorld)),p.source)}
 else{o.geometry=o.geometry.clone();
  write(0,data.length/4,longestSide(o.geometry,new T.Matrix4().makeScale(...o.scale.toArray())))}
 o.geometry.setAttribute('aPart',new T.BufferAttribute(data,4));
}
// Dresses everything under root but the people in `clean`. A material the dolls also wear is copied first, so theirs
// stays as it was; the copy is remembered for keepsakes placed later.
const copies=new WeakMap(),dressed=new WeakSet(),worn=new WeakSet();
export function handmade(root,clean=[]){
 root.updateMatrixWorld(true);const skip=new Set(clean);
 for(const r of clean)r.traverse(o=>{if(o.material)for(const m of [o.material].flat())worn.add(m)});
 const visit=o=>{if(skip.has(o))return;
  if(o.isMesh&&!Array.isArray(o.material)){
   const m=o.material,kind=surfaceKind(m);
   if(kind){if(worn.has(m)&&!copies.has(m))copies.set(m,m.clone());
    const mine=copies.get(m)??m;if(!dressed.has(mine)){dress(mine,kind);dressed.add(mine)}o.material=mine;label(o)}
  }
  for(const c of o.children)visit(c)};
 visit(root);return root;
}
