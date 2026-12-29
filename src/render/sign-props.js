import {DOLL_SKIN} from './doll-measures.js';
import * as T from 'three';
import {CUP_MARKS,CUP_OWNERS,DOORSTEP_MARKS,FLOWER_STEM,ROOMS,TUNE_ORDER} from '../content.js';
import {palette as P,ball,box,cylinder,line,ring,mat} from './primitives.js';

// Signs of the second and third stories, each on a thing of the house (docs/STORY.md §5).
// Four flowers told apart by colour, by lightness and by shape: the number and width of their petals.
export const FLOWERS={mint:{color:0x4f8f6d,petals:3,long:.42,wide:.24},rose:{color:0xc4708a,petals:5,long:.32,wide:.20},
 gold:{color:0xe0b04c,petals:9,long:.40,wide:.075},lavender:{color:0x7c6aa8,petals:4,long:.42,wide:.17}};
export function flower(parent,id,x,y,z,size){
 const f=FLOWERS[id],g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(size);parent.add(g);
 for(let i=0;i<f.petals;i++){const a=i*Math.PI*2/f.petals+Math.PI/2,r=f.long*.62;
  const petal=ball(g,Math.cos(a)*r,Math.sin(a)*r,0,f.long*.55,f.wide,.07,f.color);petal.rotation.z=a}
 ball(g,0,0,.06,.11,.11,.06,P.cream);return g;
}
// The dancer stands on the cabinet, where she can be seen to turn: a skirt, two raised arms, a small face.
export function buildDancer(g){
 cylinder(g,0,.015,0,.10,.03,P.gold);cylinder(g,0,.05,0,.012,.05,P.gold);cylinder(g,0,.13,0,.05,.12,0xc4708a,2.1);
 cylinder(g,0,.225,0,.034,.09,0xc4708a,1.2);ball(g,0,.315,0,.044,.048,.044,0xe9c4ac);
   ball(g,0,.330,-.012,.047,.044,.042,0x604535);
 ball(g,0,.380,-.006,.020,.020,.020,0x604535);for(const x of [-.016,.016])ball(g,x,.314,.041,.005,.007,.004,P.ink);
 for(const d of [-1,1]){line(g,[d*.034,.262,0],[d*.085,.315,.01],.010,0xe9c4ac);
  line(g,[d*.085,.315,.01],[d*.030,.405,.012],.009,0xe9c4ac)}
}
// The three stems of the cloth.
const STEM_X=[-1,0,1];
function stems(parent,z,half,bottom,top,color){
 for(const x of STEM_X){let from=[0,bottom,z];
  for(let i=1;i<=6;i++){const k=i/6,to=[x*half*Math.sin(k*Math.PI/2),bottom+(top-bottom)*k,z];
   line(parent,from,to,.009,color);from=to}}
}
export function buildFlowerCloth(g){
 box(g,0,0,0,.58,.74,.018,0xf1e4cd,true);cylinder(g,0,.39,.01,.018,.68,P.wood).rotation.z=Math.PI/2;
 for(const x of [-.35,.35])ball(g,x,.39,.01,.028,.028,.028,P.gold);
 for(const y of [-.33,.33])for(let i=0;i<13;i++)box(g,-.24+i*.04,y,.012,.022,.008,.004,0xc4708a);
 stems(g,.016,.17,-.27,.05,0x6f8a5c);
 // Two flowers share the right stem; the height on a stem is only room to grow, and the card asks for the stem.
 line(g,[.13,-.10,.016],[.215,.16,.016],.009,0x6f8a5c);
 const high={mint:.10,rose:.12,gold:.20,lavender:.02};
 for(const [id,stem] of Object.entries(FLOWER_STEM))
  flower(g,id,STEM_X[stem]*.17+(id==='gold'?.05:0),high[id],.022,.15);
}
export function buildFlowerString(g){
 cylinder(g,0,.44,.0,.028,.05,P.gold).rotation.x=Math.PI/2;line(g,[0,.44,.02],[0,-.44,.02],.006,P.gold);
 TUNE_ORDER.forEach((id,i)=>flower(g,id,0,.29-i*.22,.03,.20));ball(g,0,-.45,.02,.018,.03,.018,P.gold);
}
// Marks: one shape each, the same on a cup, in the portrait and in paper at the doorstep.
function markShape(id){
 const s=new T.Shape();
 if(id==='heart'){s.moveTo(0,-.45);s.bezierCurveTo(-.75,.05,-.42,.62,0,.24);s.bezierCurveTo(.42,.62,.75,.05,0,-.45);
   return s}
 if(id==='star'){for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.21:.5;
   s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
  s.closePath();return s}
 if(id==='moon'){s.absarc(0,0,.47,Math.PI*.28,Math.PI*1.72,false);s.absarc(.22,0,.36,Math.PI*1.62,Math.PI*.38,true);
  s.closePath();return s}
 if(id==='flower'){for(let i=0;i<=40;i++){const a=i*Math.PI/20,r=.34+.13*Math.cos(a*5);
  s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return s}
 s.absarc(0,0,.44,0,Math.PI*2,false);
 for(const [x,y] of [[-.13,-.13],[.13,-.13],[-.13,.13],[.13,.13]]){const h=new T.Path();
   h.absarc(x,y,.065,0,Math.PI*2,true);
  s.holes.push(h)}return s;
}
const markGeometry=new Map(),INK=0x7a3b52;
export function mark(parent,id,x,y,z,size,color=INK){
 if(!markGeometry.has(id))markGeometry.set(id,new T.ExtrudeGeometry(markShape(id),{depth:.06,bevelEnabled:false,
   curveSegments:10}));
 const m=new T.Mesh(markGeometry.get(id),mat(color));m.position.set(x,y,z);m.scale.setScalar(size);parent.add(m);
   return m;
}
function markedCup(parent,id,x,y,z,size){
 const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(size);parent.add(g);
 cylinder(g,0,.02,0,.62,.05,0xe9d5b8);cylinder(g,0,.44,0,.50,.78,0xf8efdf,.80);
 cylinder(g,0,.825,0,.44,.015,0x8a5a3c);const handle=ring(g,.54,.46,0,.19,.05,0xf8efdf);handle.scale.x=.8;
 // The mark is painted on the front and faces the player.
 mark(g,id,0,.45,.46,.56);return g;
}
// The family portrait: three residents, each with a cup of their own, and a chair nobody sits on.
const SITTERS=[['lina',0x44313b,0xc16a83],['sami',0x3b3341,0xa08ab4],['noor',0x604535,0x789c95]];
// A painted dress: narrow shoulders, a waist and a wide hem, so the sitters read as dolls and not as eggs.
function dressShape(){const s=new T.Shape();s.moveTo(-.030,.085);
 s.quadraticCurveTo(-.062,.080,-.066,.045);s.quadraticCurveTo(-.046,.010,-.048,-.020);
 s.quadraticCurveTo(-.080,-.090,-.084,-.150);s.lineTo(.084,-.150);s.quadraticCurveTo(.080,-.090,.048,-.020);
 s.quadraticCurveTo(.046,.010,.066,.045);s.quadraticCurveTo(.062,.080,.030,.085);s.closePath();return s}
// The dolls' own skin, from the one place it is written.
export const PORTRAIT_SKIN=DOLL_SKIN;
// Sami's overalls: a cream shirt, a bib with two straps and straight sides, as he wears them in the house.
function overalls(g,x,color){box(g,x,-.012,.002,.108,.19,.014,0xe9dcc8);box(g,x,-.092,.006,.118,.118,.016,color);
 box(g,x,.004,.010,.070,.080,.012,color);for(const d of [-1,1])box(g,x+d*.027,.060,.010,.013,.046,.012,color)}
function sitter(g,x,id,hair,dress){
 if(id==='sami')overalls(g,x,dress);else{
  const body=new T.Mesh(new T.ExtrudeGeometry(dressShape(),{depth:.014,bevelEnabled:false,curveSegments:8}),mat(dress));
  body.position.set(x,0,-.004);g.add(body)}
 for(const d of [-1,1]){line(g,[x+d*.060,.050,.014],[x+d*.030,-.062,.024],.011,id==='sami'?0xe9dcc8:dress);
  ball(g,x+d*.026,-.068,.026,.013,.012,.008,PORTRAIT_SKIN);ball(g,x+d*.022,.076,.016,.026,.014,.006,0xf4e8d5)}
 ball(g,x,.172,.002,.074,.080,.012,hair);ball(g,x,.150,.012,.060,.064,.012,PORTRAIT_SKIN);
 // The parting: two soft locks over the forehead, as the dolls wear it.
 for(const d of [-1,1]){const lock=ball(g,x+d*.030,.196,.019,.036,.020,.008,hair);lock.rotation.z=-d*.45}
 if(id==='lina')for(const d of [-1,1]){for(const y of [.118,.088,.062])ball(g,x+d*.074,y,.010,.015,.018,.009,hair);
  ball(g,x+d*.074,.044,.012,.013,.009,.008,0xe39aa6)}
 if(id==='noor')ball(g,x,.262,.003,.032,.030,.010,hair);
 for(const d of [-1,1]){ball(g,x+d*.022,.146,.025,.0075,.010,.003,P.ink);
  ball(g,x+d*.0195,.150,.028,.0022,.0026,.001,0xffffff);ball(g,x+d*.037,.124,.022,.012,.008,.003,0xd0846f);
  if(id==='sami')ring(g,x+d*.022,.146,.027,.018,.0025,P.gold,true)}
 line(g,[x-.012,.112,.025],[x,.107,.026],.0028,0x7d3f40);line(g,[x,.107,.026],[x+.012,.112,.025],.0028,0x7d3f40);
}
export function buildPortrait(p,px,py,pz){
 const g=new T.Group();g.position.set(px,py,pz);p.add(g);const xs=[-.27,-.09,.09,.27];
 SITTERS.forEach(([id,hair,dress],i)=>sitter(g,xs[i],id,hair,dress));
 // The fourth chair: a back, a seat, and no one.
 for(const d of [-.062,.062])box(g,xs[3]+d,.05,0,.014,.34,.014,0xb98e66);
 for(const y of [.20,.12])box(g,xs[3],y,0,.12,.02,.012,0xb98e66);box(g,xs[3],-.06,.006,.15,.026,.018,0xcaa279);
 box(g,0,-.235,.008,.74,.18,.012,0xe8d5b7);box(g,0,-.148,.012,.74,.012,.014,0xc9ad83);
 SITTERS.forEach(([id],i)=>{const cup=new T.Group();cup.position.set(xs[i],-.215,.02);g.add(cup);
  ball(cup,0,0,0,.056,.054,.012,0xfaf3e6);ring(cup,.060,.004,-.002,.018,.006,0xfaf3e6,true);
  mark(cup,CUP_OWNERS[id],0,0,.012,.078)});
 return g;
}
// Two paper shapes on little feet, left at the doorstep.
export function buildPaperMarks(g){
 DOORSTEP_MARKS.forEach((id,i)=>{const x=-.17+i*.34;box(g,x,.17,0,.23,.24,.012,0xf6ecd8,true).rotation.x=-.12;
  box(g,x,.05,.01,.12,.018,.07,P.wood);const m=mark(g,id,x,.18,.008,.17,INK);m.rotation.x=-.12});
}
// The bent cylinder on Sami's table: it stands upright, four pins from the top down, each on one of the three stems.
export const FRAME_AT=[-.98,.83,-.42],PIN_Y=[.47,.36,.25,.14],PIN_X=[-.13,0,.13];
// Behind the beads each stem stands straight under its own place, so a bead is seen to sit on one (2026-12-28: fanned
// as on the cloth they met behind the lowest beads, and nobody took them for stems).
export const STEM_FOOT=.045,STEM_UP=.105;
function standingStems(parent,z,half,top,color){
 for(const x of STEM_X){line(parent,[0,STEM_FOOT,z],[x*half,STEM_UP,z],.011,color);
  line(parent,[x*half,STEM_UP,z],[x*half,top,z],.011,color);
  if(x)ball(parent,x*half,STEM_UP,z,.011,.011,.011,color)}
}
export function buildPinFrame(g){
 box(g,0,.02,0,.52,.04,.20,P.wood);for(const x of [-.23,.23])box(g,x,.32,-.02,.035,.60,.05,P.wood);
 box(g,0,.62,-.02,.52,.04,.07,P.wood);
 standingStems(g,-.030,PIN_X[2],.585,0x6f8a5c);cylinder(g,0,.32,-.17,.10,.56,P.gold);
 for(const y of PIN_Y)line(g,[-.21,y,0],[.21,y,0],.007,P.gold);
 // A red bead until Noor's string was read; then the flower that hangs in the same place on it.
 const pins=PIN_Y.map((y,i)=>{const pin=new T.Group();pin.position.set(0,y,.012);g.add(pin);
  const bead=new T.Group(),bloom=new T.Group();bead.name='bead';bloom.name='bloom';pin.add(bead,bloom);
  ball(bead,0,0,0,.040,.040,.036,0x9c3f50);ball(bead,-.010,.012,.030,.010,.008,.006,0xf0c4c8);
  flower(bloom,TUNE_ORDER[i],0,0,.012,.115);return pin});
 return pins;
}
// A pattern holder, as embroiderers clip one to the bar of the frame: a walnut block that carries the cloth's own rod
// beside the work, at the size at which its stems are as far apart as the places of the beads. (Hung above, the flowers
// were too small for a finger on a small phone.)
export const CLOTH_SCALE=PIN_X[2]/.17,CLOTH_BESIDE=[-.545,.62-.39*CLOTH_SCALE,-.02];
export function buildPatternHolder(g){
 box(g,-.275,.62,-.012,.05,.05,.05,P.wood);ball(g,-.275,.62,.018,.010,.010,.008,P.gold)}
export const CUPS_Y=.765,CUPS_Z=.30,CUP_X=[-.95,-.74,-.53,-.32,-.11];
export function buildCups(g){CUP_MARKS.forEach((id,i)=>markedCup(g,id,CUP_X[i],0,Math.abs(i-2)*-.02,.165))}
export const KEY_AT=[-.02,.735,-.30];
export function buildSofaKey(g){
 ring(g,0,.045,0,.042,.012,P.gold);line(g,[0,.005,0],[0,-.10,-.02],.012,P.gold);
   ball(g,0,.088,0,.012,.012,.010,0xf3d68e);
}
// Touch volumes of what lies in an open place. They exist only while the player looks into it (storyPicks in sim-core).
const TIN=[-.30,1.04,-.92],SIZES={spool:[.13,.26,.12],key:[.24,.26,.20],pin:[.46,.105,.14],cup:[.20,.24,.24]};
export const PICK_SPOTS={
 'prop:mint-tin':{red:[TIN[0]-.135,TIN[1]+.40,TIN[2]+.03,'spool'],blue:[TIN[0],TIN[1]+.42,TIN[2]+.05,'spool'],
  ochre:[TIN[0]+.135,TIN[1]+.40,TIN[2]+.03,'spool']},
 'prop:parlor-sofa':{key:[...KEY_AT,'key']},
 'prop:sewing-machine':Object.fromEntries(PIN_Y.map((y,i)=>['pin-'+i,[FRAME_AT[0],FRAME_AT[1]+y,FRAME_AT[2]+.06,
   'pin']])),
 'prop:tea-set':Object.fromEntries(CUP_MARKS.map((id,i)=>[id,[CUP_X[i],CUPS_Y+.09,CUPS_Z,'cup']])),
};
// What the camera fills the picture with when the open place is not the whole object.
export const CLOSE_UP={'prop:sewing-machine':{at:[FRAME_AT[0],FRAME_AT[1]+.32,FRAME_AT[2]],size:[.54,.66,.2],
  withCloth:{at:[FRAME_AT[0]-.275,FRAME_AT[1]+.32,FRAME_AT[2]],size:[1.06,.66,.2],fill:.95}},
 'prop:parlor-sofa':{at:[KEY_AT[0],KEY_AT[1]+.06,KEY_AT[2]],size:[.56,.42,.3]},
 'prop:tea-set':{at:[-.53,CUPS_Y+.10,CUPS_Z],size:[.84,.34,.3]}};
// Things on the back wall, and the cabinet behind the front pillar: the front of the house opens to show them.
export const opensFront=(key,z)=>z<-1.2||key==='prop:music-cabinet';
export function createPickTargets(root,geometry,material){
 let open=null,list=[];
 return {get list(){return list},update(key){
  if(key===open)return;for(const t of list)t.removeFromParent();open=key;list=[];if(!key)return;
  const room=ROOMS.find(r=>r.id===PICK_ROOM[key]);
  for(const [id,[x,y,z,kind]] of Object.entries(PICK_SPOTS[key])){const t=new T.Mesh(geometry,material);
    t.name='pick:'+id;
   t.userData={pick:id,at:key,room:room.id,inner:true};t.position.set(room.x+x,room.y+y,z);t.scale.set(...SIZES[kind]);
   root.add(t);list.push(t)}
 }};
}
const PICK_ROOM={'prop:mint-tin':'kitchen','prop:parlor-sofa':'parlor','prop:sewing-machine':'studio',
  'prop:tea-set':'kitchen'};
