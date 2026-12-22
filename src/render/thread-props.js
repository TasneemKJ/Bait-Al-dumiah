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
 for(const x of PEGS){cylinder(board,x,ROW+.10,.03,.040,.02,P.gold).rotation.x=Math.PI/2;
  cylinder(board,x,ROW+.10,.09,.016,.14,P.wood).rotation.x=Math.PI/2}
 spool(board,PEGS[3],ROW,.12,P.mint,.068,.19);spool(board,PEGS[4],ROW,.12,P.cream,.068,.19);staticParts(board);
 const leaf=group(board,'story-left-leaf');mintLeaf(leaf,PEGS[1],-.03,.17,.33,.12);finish(leaf);
 const back=group(board,'story-threads-back');
 ['red','blue','ochre'].forEach((id,i)=>spool(back,PEGS[i],ROW,.12,THREAD_COLORS[id],.068,.19));finish(back);
 return {leaf,back};
}
// Where the three spools stand in the open tin, from the tin's own corner; the touch targets use the same places.
const TIN_AT=[-.30,1.04,-1.04],TIN_SPOOLS={red:[-.135,.40,.03],blue:[0,.42,.05],ochre:[.135,.40,.03]};
export function buildTinSpools(tin){for(const [id,p] of Object.entries(TIN_SPOOLS))spool(tin,...p,THREAD_COLORS[id])}
// Touch volumes of the spools: they exist only while the player looks into the tin with the question open.
export function createThreadTargets(root,room,geometry,material){
 const live=new Map();
 return {get list(){return [...live.values()]},update(on){
  for(const [id,p] of Object.entries(TIN_SPOOLS)){const old=live.get(id);
   if(on&&!old){const t=new T.Mesh(geometry,material);t.name='thread:'+id;
    t.userData={thread:id,room:room.id,inner:true};t.scale.set(.13,.26,.12);root.add(t);live.set(id,t);
    t.position.set(room.x+TIN_AT[0]+p[0],room.y+TIN_AT[1]+p[1],TIN_AT[2]+p[2]+.12)}
   else if(!on&&old){old.removeFromParent();live.delete(id)}}
 }};
}
// One seam down the bear's front. Torn: open below with the stuffing out, and the top stitches still holding.
// Mended: the same seam, closed, with the same red cross stitches all the way down.
const cross=(p,y)=>{for(const d of [-1,1])box(p,0,y,.094,.011,.046,.010,THREAD_COLORS.red).rotation.z=d*.75};
export function buildSeam(torn){
 const dot=(x,y,z,rx,ry,rz,color)=>{const m=new T.Mesh(new T.SphereGeometry(1,10,7),mat(color));
  m.position.set(x,y,z);m.scale.set(rx,ry,rz);torn.add(m)};
 dot(0,.128,.082,.036,.068,.014,0x5a3b33);
 for(const [x,y,r] of [[-.012,.092,.026],[.014,.128,.028],[-.008,.162,.022]])dot(x,y,.099,r,r*.8,r*.6,P.cream);
 for(const y of [.212,.248])cross(torn,y);
}
export function buildClosedSeam(earned){
 line(earned,[0,.070,.086],[0,.262,.086],.005,0x8a5f48);for(let i=0;i<6;i++)cross(earned,.076+i*.0344);
}
