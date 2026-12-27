import * as T from 'three';
import {letThrough} from './translucent.js';
// A leaf is a small felt leaf whose outline is cut by an alpha mask (owner, 2026-12-27: "alpha mask"): the pinked edge
// of cloth cut with zigzag scissors. It is folded along its vein and droops, so its two halves take the
// light differently.
// The mask is written once, in code, the first time a leaf is made. It is white: the palette colour is the leaf colour.
export const WIDE=.62;                               // a leaf's width, as a part of its length
const N=128,PX=2/N;
// Scissors cut teeth of one size: five a side on a small leaf, twelve on a broad one, longer than .3.
export const teethFor=length=>length>.3?12:5;
// half the width at x (stem -1, tip 1): full near the stem, a point at the tip, `teeth` along each side
const half=(x,teeth)=>.94*Math.pow(Math.max(0,1-x*x),.62)*(1-.16*x)*(1-.85/teeth*Math.abs(((x+1)*teeth)%1-.5)*2);
const materials=new Map(),masks=new Map();let plane=null;
function maskTexture(teeth){
 if(masks.has(teeth))return masks.get(teeth);
 const data=new Uint8Array(N*N*4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=(i+.5)/N*2-1,y=(j+.5)/N*2-1,k=(j*N+i)*4;
  const a=Math.min(1,Math.max(0,(half(x,teeth)-Math.abs(y))/PX+.5));
  const rib=Math.abs(y)<.04,side=Math.abs(((x-Math.abs(y)*.55+1)*3)%1-.5)<.05; // the midrib and the side veins
  const vein=a>.5&&Math.abs(x)<.86&&(rib||side)?(rib?.78:.90):1;
  data[k]=data[k+1]=data[k+2]=Math.round(255*vein);data[k+3]=Math.round(255*a);
 }
 const mask=new T.DataTexture(data,N,N);mask.colorSpace=T.SRGBColorSpace;mask.name='leaf-mask';
 mask.magFilter=T.LinearFilter;mask.minFilter=T.LinearMipmapLinearFilter;mask.generateMipmaps=true;
 mask.anisotropy=4;mask.needsUpdate=true;masks.set(teeth,mask);return mask;
}
export function leafMaterial(color,teeth=5){
 const key=color+':'+teeth;
 if(!materials.has(key)){
  const m=new T.MeshStandardMaterial({color,map:maskTexture(teeth),alphaTest:.5,alphaToCoverage:true,side:T.DoubleSide,
   roughness:.82,userData:{through:'leaf'}});
  materials.set(key,letThrough(m,'leaf'));
 }
 return materials.get(key);
}
// The leaf's shape: four steps along, a fold down the middle, the tip lower than the stem. Sixteen triangles.
function leafShape(){
 const g=new T.PlaneGeometry(1,1,4,2),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.abs(y)*.22-(x+.1)*(x+.1)*.34)}
 g.computeVertexNormals();return g;
}
export const leafGeometry=()=>plane??=leafShape();
// One leaf: `length` along the card's x, its width set by the mask; `real` is its length in the house, for a scaled
// plant.
export function leafCard(parent,x,y,z,length,color,real=length){
 const o=new T.Mesh(leafGeometry(),leafMaterial(color,teethFor(real)));o.scale.set(length,length*WIDE,length);
 o.position.set(x,y,z);
 o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
}
