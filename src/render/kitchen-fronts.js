import {box,ball,line,ring,cylinder,palette as P} from './primitives.js';

// The kitchen's cupboards and stove (owner, 2026-12-29: "Do the visual work"). They were swollen blocks with a cushion
// on the front. Now each is joiner's work: a carcass on a set-back foot, a drawer over a door, and in the door a panel
// held by four rails. Same places, same outer measures and same colours, so nothing that stands on them moves.
const SAGE=0x8bac9d,LEAF=0xa7c5b2,PANEL=0x9dbdaa,SHADE=0x4f6259,ENAMEL=0xe9d9c0,IRON=0x4a4248;

// Four rails round a hole, w by h, their faces at z.
function rails(p,x,y,z,w,h,wide,c,thick=.024){
 for(const s of [-1,1]){box(p,x+s*(w-wide)/2,y,z,wide,h,thick,c);box(p,x,y+s*(h-wide)/2,z,w-2*wide,wide,thick,c)}
}
export function cupboards(p){
 box(p,-.62,.535,-1.11,2.47,.81,.69,SAGE);box(p,-.62,.095,-1.14,2.41,.09,.63,SHADE);
 for(let i=0;i<3;i++){const x=-1.45+i*.83;
  box(p,x,.835,-.757,.745,.150,.034,LEAF);rails(p,x,.835,-.737,.745,.150,.022,LEAF,.012);
  line(p,[x-.075,.835,-.708],[x+.075,.835,-.708],.011,P.gold);
  for(const s of [-1,1])line(p,[x+s*.065,.835,-.738],[x+s*.065,.835,-.708],.009,P.gold);
  box(p,x,.445,-.760,.745,.590,.028,PANEL);rails(p,x,.445,-.742,.745,.590,.078,LEAF,.030);
  box(p,x,.445,-.745,.500,.345,.016,LEAF);
  ball(p,x+.30,.60,-.708,.026,.026,.022,P.gold);cylinder(p,x+.30,.60,-.722,.012,.02,P.gold).rotation.x=Math.PI/2}
}
export function stove(p){
 const x=1.25;box(p,x,.505,-1.10,.86,.87,.76,ENAMEL);box(p,x,.045,-1.12,.78,.07,.68,IRON);
 box(p,x,.965,-1.09,.90,.05,.82,P.cream);box(p,x,1.050,-1.475,.90,.13,.045,ENAMEL);
 // the strip with its four taps, the door with its window and rail, the drawer for the pans
 box(p,x,.855,-.712,.80,.110,.022,P.cream);
 for(let i=0;i<4;i++){const k=x-.285+i*.19;cylinder(p,k,.855,-.688,.032,.030,IRON).rotation.x=Math.PI/2;
  box(p,k,.866,-.670,.010,.036,.010,P.gold)}
 box(p,x,.505,-.710,.78,.510,.026,ENAMEL);rails(p,x,.485,-.689,.60,.36,.040,P.gold,.014);
 box(p,x,.485,-.699,.54,.30,.014,0x2f2a33);
 for(const y of [.43,.52])line(p,[x-.258,y,-.690],[x+.258,y,-.690],.005,0x7d7076);
 line(p,[x-.27,.715,-.655],[x+.27,.715,-.655],.014,P.gold);
 for(const s of [-1,1])line(p,[x+s*.24,.715,-.700],[x+s*.24,.715,-.655],.011,P.gold);
 box(p,x,.155,-.710,.78,.130,.026,ENAMEL);line(p,[x-.09,.165,-.685],[x+.09,.165,-.685],.010,P.gold);
 for(const a of [1.02,1.48])for(const z of [-1.32,-.91]){cylinder(p,a,1.013,z,.062,.046,IRON);
  ring(p,a,1.043,z,.125,.012,IRON,true);
  for(const s of [0,1])box(p,a,1.044,z,s?.26:.018,.022,s?.018:.26,IRON)}
}
