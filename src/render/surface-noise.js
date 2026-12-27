import * as T from 'three';

// Surfaces made by hand (owner, 2026-12-27). One tile of noise is worked out once, at load, and every surface only
// reads it: worked out live for each pixel, the same noise lost the graphics. The dolls stay clean porcelain.
// R cloud (slow, bent) · G tooth (fine) · B wood (years and fibres along x) · A patches (middling, uneven)
export const NOISE_SIZE=512;
const byte=v=>Math.max(0,Math.min(255,Math.round(128+127*v))),wrap=(v,n)=>((v%n)+n)%n;
const quintic=t=>t*t*t*(t*(t*6-15)+10);
let tile=null;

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
export function noiseTile(){
 if(tile)return tile;
 const noise=repeatingNoise(),data=new Uint8Array(NOISE_SIZE*NOISE_SIZE*4);
 const layers=(x,y,px,py,n,layer)=>{let sum=0,part=.56,step=1;
  for(let i=0;i<n;i++){sum+=part*noise(x*step,y*step,px*step,py*step,layer+i*17);part*=.5;step*=2}return sum};
 for(let y=0;y<NOISE_SIZE;y++)for(let x=0;x<NOISE_SIZE;x++){
  const u=x/NOISE_SIZE,v=y/NOISE_SIZE,i=(y*NOISE_SIZE+x)*4;
  const wx=layers(u*4,v*4,4,4,2,3),wy=layers(u*4,v*4,4,4,2,90),bend=layers(u*3,v*4,3,4,2,40);
  data[i]=byte(1.3*layers(u*4+wx*1.3,v*4+wy*1.3,4,4,4,11));data[i+1]=byte(1.2*layers(u*32,v*32,32,32,3,60));
  data[i+2]=byte(.9*noise(u*3,v*14+bend*5,3,14,120)+.45*noise(u*10,v*72+bend*20,10,72,150));
  data[i+3]=byte(1.3*layers(u*7+wy*.9,v*7+wx*.9,7,7,3,200));
 }
 tile=new T.DataTexture(data,NOISE_SIZE,NOISE_SIZE,T.RGBAFormat);tile.name='handmade-noise';
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter;
 tile.generateMipmaps=true;tile.anisotropy=4;tile.needsUpdate=true;tile.userData.shared=true;return tile;
}
export const NOISE_READ=`uniform sampler2D nzMap;vec4 nzT2(vec2 p){return texture2D(nzMap,p)*2.-1.;}
float nzH(float x){return fract(sin(x*127.1+3.7)*43758.5453);}`;

// v: share of brightness · warm: hue, a little to the warm or the cool side with v · h: height · rough: shine.
// n is the tile on this surface, w the wood's grain, own the shade that belongs to one board, stone or roof tile.
export const HAND={
 paint:'v=n.r*.080+n.g*.022+own*.085;warm=n.r*.035+own*.03;h=n.g*.0016;rough=n.r*.10;',
 wall:'v=n.r*.135+n.g*.040;warm=n.r*.060;h=n.g*.0030+n.r*.004;',
 wood:'v=w*.24+n.r*.05+own*.12;warm=w*.05+own*.04;h=w*.0022;rough=w*.16;',
 tile:`float mine=nzH(dot(floor(vMapUv*uCells),vec2(1.,13.))+uO)-.5;
  v=mine*.10+n.r*.07+n.g*.02;warm=mine*.05+n.a*.02;h=n.g*.0012;rough=n.a*.30;`,
 cloth:'v=n.r*.05+n.g*.05;warm=n.r*.02;h=n.g*.0030;',
 stone:'v=own*.17+n.r*.09+n.g*.045;warm=own*.07;h=n.g*.0040;',
 brass:'v=n.a*.10;warm=-n.a*.04;rough=n.a*.30+n.g*.05;',
};
// What a material is, read from how it was made. Glass, glaze, glows and see-through things answer null (clean).
export function surfaceKind(m){
 if(!m?.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.transparent||m.emissive.getHex()!==0)return null;
 const name=m.map?.name??'',pattern=m.map?.userData.pattern??'';
 if(name.startsWith('waxed-walnut'))return 'wood';
 if(pattern.startsWith('limewash'))return 'wall';if(pattern.startsWith('eight-point'))return 'tile';
 if(pattern.startsWith('stepped'))return 'cloth';if(m.metalness>.4)return 'brass';
 if(m.map)return m.bumpMap?'cloth':m.map.repeat.x>1?'tile':null;
 return m.vertexColors&&m.roughness>.9?'stone':'paint';
}
const WOOD=`vec3 dir=dot(vPart.xyz,vPart.xyz)>.1?normalize(vPart.xyz):vec3(1.,0.,0.),side=cross(dir,nn);
 float sl=length(side);side=sl>.2?side/sl:normalize(cross(dir,vec3(.3,.5,.8)));
 float w=nzT2(vec2(dot(vP,dir)*.22+own*7.,dot(vP,side)*.85+own*3.)).b;`;
const VERTEX=`#include <project_vertex>
 vec3 nzS=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
 vP=position*nzS;vN2=normal/nzS;vPart=aPart;`;
const colour=kind=>`#include <color_fragment>
 {float v=0.,warm=0.,h=0.,rough=0.,own=nzH(vPart.w+uO)-.5;
 vec3 nn=normalize(vN2),bl=pow(abs(nn),vec3(6.));bl/=bl.x+bl.y+bl.z;
 vec3 q=vP*.25+vec3(uO*.137,uO*.071,uO*.093)+own*.7;
 vec4 n=nzT2(q.zy)*bl.x+nzT2(q.xz)*bl.y+nzT2(q.xy)*bl.z;
 ${kind==='wood'?WOOD:''}${HAND[kind]}
 diffuseColor.rgb*=max(.3,1.+v);diffuseColor.rgb*=vec3(1.+warm,1.,1.-warm);nzHt=h;nzR=rough;}`;
const RELIEF=`#include <normal_fragment_maps>
 {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
 vec3 slope=sign(det)*(dFdx(nzHt)*r1+dFdy(nzHt)*r2);normal=normalize(abs(det)*normal-slope);}`;
let made=0;
function dress(m,kind){
 const offset=(made++*3.71)%50,cells=m.map?.repeat.x>1?4:8; // the courtyard's map holds 4 tiles a side, a room's 8
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{nzMap:{value:noiseTile()},uO:{value:offset},uCells:{value:cells}});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute vec4 aPart;varying vec3 vP;varying vec3 vN2;varying vec4 vPart;`)
   .replace('#include <project_vertex>',VERTEX);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vP;varying vec3 vN2;varying vec4 vPart;uniform float uO,uCells;float nzHt=0.,nzR=0.;${NOISE_READ}`)
   .replace('#include <color_fragment>',colour(kind))
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor+nzR,.15,1.);`).replace('#include <normal_fragment_maps>',RELIEF);
 };
 m.customProgramCacheKey=()=>'handmade-'+kind;m.needsUpdate=true;return m;
}
// Each part of a batch (or a mesh alone) is told its longest side and a number of its own.
const size=new T.Vector3(),axes=[new T.Vector3(),new T.Vector3(),new T.Vector3()];let parts=0;
function longestSide(geometry,matrix){
 geometry.computeBoundingBox();geometry.boundingBox.getSize(size);matrix.extractBasis(...axes);
 const long=axes.map((a,i)=>a.length()*size.getComponent(i));
 return axes[long.indexOf(Math.max(...long))].normalize();
}
function label(o){
 if(o.geometry.attributes.aPart)return;
 const data=new Float32Array(o.geometry.attributes.position.count*4);
 const write=(from,count,side)=>{const id=++parts%997;
  for(let i=from;i<from+count;i++){side.toArray(data,i*4);data[i*4+3]=id}};
 if(o.bakedParts){const inverse=o.matrixWorld.clone().invert(),m=new T.Matrix4();
  for(const p of o.bakedParts)write(p.vertexStart,p.vertexCount,
   longestSide(p.source.geometry,m.multiplyMatrices(inverse,p.source.matrixWorld)))}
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
  if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)){
   const m=o.material,kind=surfaceKind(m);
   if(kind){if(worn.has(m)&&!copies.has(m))copies.set(m,m.clone());
    const mine=copies.get(m)??m;if(!dressed.has(mine)){dress(mine,kind);dressed.add(mine)}o.material=mine;label(o)}
  }
  for(const c of o.children)visit(c)};
 visit(root);return root;
}
