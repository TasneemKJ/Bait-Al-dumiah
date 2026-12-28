import {surfaceFinish,ceramicColor} from './atelier-surfaces.js';
import * as T from 'three';
import {compactStatic,instanceRepeats} from './batching.js';
import {pleatedShade} from './fabric-shapes.js';
import {paintedTexture,craftMaterial} from './textiles.js';
import {leafCard} from './leaf-mask.js';
const materials=new Map(), geometries=new Map();
export const palette={cream:0xeedac1,wood:0x96715e,dark:0x655061,gold:0xc59b60,
  rose:0xce91a4,mint:0x8fb9aa,lavender:0xb3a0c8,ink:0x352b3d};
export function mat(color,extra={}){if(color===palette.wood&&
  !Object.keys(extra).length)return craftMaterial(color,'wood');
if(color===palette.gold)extra={metalness:.55,roughness:.33,bumpMap:surfaceFinish('brass'),
  roughnessMap:surfaceFinish('brass'),bumpScale:.0009,
  ...extra};const key=JSON.stringify([color,
    Object.fromEntries(Object.entries(extra).map(([key,value])=>[key,value?.isTexture?value.uuid:value]))]);
if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:.82,
  ...extra}));return materials.get(key)}
// A thing made of a named finish: its name is written on the material and surface-noise.js reads it before any map.
// The base roughness of the quilt keeps its gloss at 0.35 or more (roughness at most .65); the four cloths are dry.
export const FINISH={quilt:.6,velvet:.93,linen:.93,knit:.95,pile:.95,textile:.94};
export function finished(color,finish){const key=`finish:${finish}:${color}`;
 if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:FINISH[finish],
  userData:{finish}}));
 return materials.get(key)}
// The house's batch of one finish: every colour of that finish rides on its vertices, so the parts merge (house.js).
export function finishPaint(finish){const key=`finish-paint:${finish}`;
 if(!materials.has(key)){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:FINISH[finish],userData:{finish}});
  m.name=`finish-${finish}`;materials.set(key,m)}
 return materials.get(key)}
function geometry(key,create){if(!geometries.has(key))geometries.set(key,create());return geometries.get(key)}
function mesh(parent,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(g,typeof m==='number'?
  mat(m):m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);
o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
export function box(p,x,y,z,w,h,d,c,rounded=false){const g=geometry(rounded?'round':'box',
  ()=>{const g=new T.BoxGeometry(1,1,1,rounded?4:1,rounded?
  4:1,rounded?4:1);if(rounded){const a=g.attributes.position,v=new T.Vector3(),inner=new T.Vector3();
for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);inner.copy(v).clampScalar(-.40,.40);
v.sub(inner).normalize().multiplyScalar(.10).add(inner);
a.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals()}return g});return mesh(p,g,c,x,y,z,w,h,d)}
// A ball's tessellation follows its drawn size: `extent` is its largest radius as it appears, which a caller that
// scales its group (a plant in the garden at half size) passes so a small leaf gets the small sphere.
export function ball(p,x,y,z,rx,ry,rz,c,extent=Math.max(rx,ry,rz)){const small=extent<=.13;
return mesh(p,geometry(small?'detail-sphere':'sphere',()=>new T.SphereGeometry(1,small?
  10:16,small?7:12)),c,x,y,z,rx,ry,rz)}
export function cylinder(p,x,y,z,r,h,c,bottom=1){return mesh(p,geometry(`cyl:${bottom}`,
  ()=>new T.CylinderGeometry(1,bottom,1,20)),c,x,y,z,r,h,r)}
export function ring(p,x,y,z,r,t,c,flat=false){const o=mesh(p,geometry(`torus:${t/r}`,
  ()=>new T.TorusGeometry(1,t/r,6,32)),c,x,y,z,r,r,r);if(flat)o.rotation.x=-Math.PI/2;return o}
export function line(p,a,b,r,c){const aa=new T.Vector3(...a),bb=new T.Vector3(...b),
  mid=aa.clone().add(bb).multiplyScalar(.5);
const o=cylinder(p,...mid.toArray(),r,aa.distanceTo(bb),c);
o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),bb.sub(aa).normalize());return o}
export function arch(p,x,y,z,w,h,c,depth=.06){const r=w/2,s=new T.Shape();s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);
s.absarc(0,h-r,r,0,Math.PI,false);s.lineTo(-r,0);
const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:20});return mesh(p,g,c,x,y,z)}
// A leaf or a petal: light goes into it (translucent.js).
export const living=(color,through='leaf')=>mat(color,{userData:{through}});
export function texture(kind,colors){return paintedTexture(kind,colors)}
export function texturedPlane(p,x,y,z,w,h,tex,
  flat=false){const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:1,
  side:T.DoubleSide}));o.position.set(x,y,z);if(flat)o.rotation.x=-Math.PI/2;o.receiveShadow=true;p.add(o);return o}
export function plant(p,x,y,z,scale=1){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);p.add(g);
cylinder(g,0,.17,0,.19,.34,0xba827b,.72);ring(g,0,.34,0,.19,.025,palette.cream,true);
cylinder(g,0,.34,0,.155,.015,0x68534d);
for(let i=0;i<7;i++){const a=i*2.4;
const end=[Math.cos(a)*.22,.65+(i%3)*.13,Math.sin(a)*.22];line(g,[0,.32,0],end,.014,0x718b62);
const leaf=leafCard(g,...end,.44,i%2?0x91ad82:0x698b72,.44*scale);leaf.rotation.set(.45,a,.45)}return g}
export function lamp(p,x,y,z,scale=1){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);p.add(g);
cylinder(g,0,.035,0,.25,.07,palette.gold);cylinder(g,0,.47,0,.027,.9,palette.gold);const shade=pleatedShade(g,0,.98,0);
ring(g,0,.79,0,.36,.022,palette.gold,true);ball(g,0,1.2,0,.04,.06,.04,palette.gold);return {group:g,shade}}
export function glaze(color){const key='glaze:'+color;
if(!materials.has(key))materials.set(key,new T.MeshPhysicalMaterial({color:0xffffff,
  map:ceramicColor(color),roughness:.25,metalness:0,clearcoat:.42,
  clearcoatRoughness:.18,bumpMap:surfaceFinish('ceramic'),
    roughnessMap:surfaceFinish('ceramic'),bumpScale:.0006}));return materials.get(key)}
export function cup(p,x,y,z,color=palette.cream){color=typeof color==='number'?
  glaze(color):color;cylinder(p,x,y+.065,z,.075,.13,color,.8);
cylinder(p,x,y+.134,z,.061,.004,0x775040);ring(p,x+.078,y+.07,z,.05,.012,color);cylinder(p,x,y+.009,z,.11,.012,color)}
export function books(p,x,y,z){for(let i=0;i<5;i++){const b=box(p,x+i*.11,y+.18+(i%2)*.03,
  z,.08,.36+(i%2)*.06,.24,[0xb7858a,0x829c99,0xd9bd8b,
  0xa198b4,0x709687][i]);b.rotation.z=(i===4?-.12:0);box(p,x+i*.11,y+.29,z+.124,.055,.013,.01,palette.gold)}}
// Batch inside each animated root, never across articulated parts.
export const batch=compactStatic,repeat=instanceRepeats;
export function disposeTree(root,{shared=false}={}){const gs=new Set(),ms=new Set();
root.traverse(o=>{if(o.geometry)gs.add(o.geometry);
if(o.material){for(const m of Array.isArray(o.material)?
  o.material:[o.material])ms.add(m)}});if(!shared){for(const g of gs)g.dispose();
for(const m of ms){if(m.map)m.map.dispose();m.dispose()}}root.removeFromParent()}
