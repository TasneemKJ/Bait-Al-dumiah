import * as T from 'three';
import {palette as P,box,cylinder,ring,line,mat} from './primitives.js';

// The first story's signs, drawn on things of the house: three threads, the leaf left in their place, the open seam.
// Far apart in lightness as well as hue, for eyes that mix up red and green.
export const THREAD_COLORS={red:0xa8383a,blue:0x7fa3c8,ochre:0xe3bd6a};
const LEAF=0x3f9669,VEIN=0x2b6b49;
// One broad mint leaf, toothed at the edge: on the tin's label and, left behind, on Sami's board.
function leafShape(){
 const s=new T.Shape(),n=7,half=[0,.20,.33,.38,.36,.27,.14,0];s.moveTo(0,-.5);
 for(let i=1;i<=n;i++){const y=-.5+i/n;s.lineTo(half[i]+(i<n?.055:0),y-.05);s.lineTo(half[i],y)}
 for(let i=n-1;i>=0;i--){const y=-.5+i/n;s.lineTo(-half[i],y);if(i)s.lineTo(-half[i]-.055,y-.05)}
 return s;
}
const leafGeometry=new T.ExtrudeGeometry(leafShape(),{depth:.05,bevelEnabled:false});
export function mintLeaf(parent,x,y,z,size,turn=0){
 const g=new T.Group();g.position.set(x,y,z);g.rotation.z=turn;g.scale.setScalar(size);parent.add(g);
 g.add(new T.Mesh(leafGeometry,mat(LEAF)));line(g,[0,-.72,.03],[0,.42,.065],.022,VEIN);
 for(const [y0,r] of [[-.22,.25],[0,.28],[.2,.2]])for(const d of [-1,1])
  line(g,[0,y0,.065],[d*r,y0+.17,.065],.014,VEIN);
 return g;
}
// A wooden spool wound with thread, standing.
function spool(parent,x,y,z,color,r=.062,h=.17){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);cylinder(g,0,0,0,r,h,color);
 for(const d of [-1,1])cylinder(g,0,d*h*.55,0,r*1.28,h*.14,P.wood);
 for(let i=-2;i<=2;i++)ring(g,0,i*h*.15,0,r*1.01,r*.055,color,true);
 return g;
}
// Sami's board: five pegs with a brass plate behind each. Three are empty until the threads come home.
const PEGS=[-.48,-.24,0,.24,.48],ROW=.09;
export function buildBoard(board,group,finish,staticParts){
 box(board,0,0,0,1.30,.62,.04,0xd2bba0);for(const y of [-.32,.32])box(board,0,y,.01,1.36,.05,.07,P.wood);
 for(const x of PEGS){cylinder(board,x,ROW+.10,.032,.040,.02,P.gold).rotation.x=Math.PI/2;
  cylinder(board,x,ROW+.10,.094,.016,.14,P.wood).rotation.x=Math.PI/2}
 spool(board,PEGS[3],ROW,.12,P.mint,.068,.19);spool(board,PEGS[4],ROW,.12,P.cream,.068,.19);staticParts(board);
 const leaf=group(board,'story-left-leaf');mintLeaf(leaf,PEGS[1],-.03,.17,.33,.12);finish(leaf);
 const back=group(board,'story-threads-back');
 ['red','blue','ochre'].forEach((id,i)=>spool(back,PEGS[i],ROW,.12,THREAD_COLORS[id],.068,.19));finish(back);
 return {leaf,back};
}
// Where the three spools stand in the open tin, from the tin's own corner;
// sign-props.js keeps the touch places.
const TIN_SPOOLS={red:[-.135,.34,.03],blue:[0,.36,.05],ochre:[.135,.34,.03]};
export function buildTinSpools(tin){for(const [id,p] of Object.entries(TIN_SPOOLS))spool(tin,...p,THREAD_COLORS[id])}
// One seam down the bear's front. Torn: open below with the stuffing out, and the top stitches still holding.
// Mended: the same seam, closed, with the same red cross stitches all the way down.
// Each stitch lies on the round of the belly and the last one ends below the muzzle: a straight strip of them stood off
// the bear and ran over its mouth when it lay down (blind play, 2026-12-28).
export const belly=y=>.085*Math.sqrt(Math.max(0,1-((y-.16)/.15)**2));
const cross=(p,y)=>{for(const d of [-1,1])box(p,0,y,belly(y)+.005,.011,.046,.010,THREAD_COLORS.red).rotation.z=d*.75};
export function buildSeam(torn){
 const dot=(x,y,z,rx,ry,rz,color)=>{const m=new T.Mesh(new T.SphereGeometry(1,10,7),mat(color));
  m.position.set(x,y,z);m.scale.set(rx,ry,rz);torn.add(m)};
 dot(0,.128,.082,.036,.068,.014,0x5a3b33);
 // Cotton: one soft tuft that fills the opening and swells a little past its edges. Many small lumps read as spilled
 // rice, and a tail of them as something worse (outside judge, 2026-12-22).
 for(const [x,y,r] of [[0,.160,.021],[-.012,.134,.024],[.013,.128,.025],[0,.102,.024],[-.004,.144,.022]])
  dot(x,y,.092,r,r*1.05,r*.72,0xf8efdf);
 for(const y of [.212,.248])cross(torn,y);
}
export function buildClosedSeam(earned){
 for(let i=0;i<6;i++){const y=.066+i*.030,b=y+.030;line(earned,[0,y,belly(y)],[0,b,belly(b)],.005,0x8a5f48);
  cross(earned,y+.004)}
}
