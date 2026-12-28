import * as T from 'three';

// Displacement (owner, 2026-12-27: "displacement mapping"). Three broad things were flat sheets with a picture on
// them. Now every point of each stands at its own height, worked out once at load: the courtyard's stones lie a
// little higher than their joints and none quite level, a rug has a thick bound edge and corners that do not lie
// flat, and the quilt is padded between its seams. Heights are house units. A rug is flat where the dolls walk, so no
// shoe sinks in.
export const STONE={across:28,down:6,rise:.022,joint:.055,uneven:.35};
export const RUG={edge:.034,wide:.075,curl:.075,from:.62};
export const QUILT={pads:6,rise:.050,base:.012};

const smooth=t=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x)},fract=x=>x-Math.floor(x);
const own=(a,b)=>fract(Math.sin(a*127.1+b*311.7+4.3)*43758.5453);       // a stone's own number, 0 to 1
const even=n=>Array.from({length:n+1},(_,i)=>i/n);
// A grid in the plane's own frame (its outline and picture are PlaneGeometry's), each point lifted by lift(u,v).
export function reliefGrid(w,h,us,vs,lift){
 const at=[],uv=[],index=[],n=us.length;
 for(const v of vs)for(const u of us){at.push((u-.5)*w,(v-.5)*h,lift(u,v));uv.push(u,v)}
 for(let j=0;j+1<vs.length;j++)for(let i=0;i+1<n;i++){const a=j*n+i;index.push(a,a+1,a+n+1,a,a+n+1,a+n)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g;
}
// The paving: the same 28 by 6 stones the picture and its joints are cut in. Each has a sloped edge, its own height
// and its own slight tilt; the joints and the outer border stay on the bed.
export function pavingHeight(u,v){
 const x=u*STONE.across,y=v*STONE.down;
 const i=Math.min(STONE.across-1,Math.floor(x+1e-6)),j=Math.min(STONE.down-1,Math.floor(y+1e-6));
 const a=x-i,b=y-j,k=STONE.joint,top=smooth((Math.min(a,b,1-a,1-b)-k*.5)/k);
 const level=1-STONE.uneven*own(i,j),tilt=(own(i+9,j)-.5)*(a-.5)+(own(i,j+9)-.5)*(b-.5);
 return STONE.rise*Math.max(0,top)*(level+STONE.uneven*tilt);
}
const stoneCuts=n=>Array.from({length:n},(_,i)=>[0,1.5*STONE.joint,1-1.5*STONE.joint].map(k=>(i+k)/n)).flat().concat(1);
// Cut stone has hard edges: each facet keeps its own light.
export function paving(w,h){
 const g=reliefGrid(w,h,stoneCuts(STONE.across),stoneCuts(STONE.down),pavingHeight).toNonIndexed();
 g.computeVertexNormals();g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));return g;
}

// A rug: a bound edge as thick as a finger, then flat; two opposite corners have been kicked up a little, not alike.
// The front one stays low: a keepsake can stand on it (SLOTS), and a high corner came up through its foot.
const CORNERS=[[0,0,.3],[1,1,.55]];
export function rugHeight(u,v,w,h){
 const d=Math.min(u*w,(1-u)*w,v*h,(1-v)*h),bound=Math.sin(Math.PI*Math.min(1,Math.max(0,d/RUG.wide)));
 let curl=0;for(const [cu,cv,share] of CORNERS){
  const far=(Math.abs(u-cu)*w+Math.abs(v-cv)*h)/RUG.from;curl+=share*Math.max(0,1-far)**2}
 return RUG.edge*bound+RUG.curl*curl;
}
export function rugCuts(len,step=.13){
 const e=RUG.wide,k=Math.max(1,Math.round((len-2*e)/step)),edge=[0,.25,.5,.75].map(t=>t*e);
 return [...edge,...even(k).map(t=>e+t*(len-2*e)),...edge.map(t=>len-t).reverse()].map(x=>x/len);
}
export const rugRelief=(w,h)=>reliefGrid(w,h,rugCuts(w),rugCuts(h),(u,v)=>rugHeight(u,v,w,h));

// The quilt: a soft pad between the seams, a little fuller in some squares than in others.
export function quiltHeight(u,v){
 const x=u*QUILT.pads,y=v*QUILT.pads,s=Math.max(0,Math.sin(Math.PI*fract(x))*Math.sin(Math.PI*fract(y)));
 return QUILT.base+QUILT.rise*s**.55*(.8+.2*own(Math.floor(x),Math.floor(y)));
}
export const padded=(w,h)=>reliefGrid(w,h,even(QUILT.pads*5),even(QUILT.pads*5),quiltHeight);
