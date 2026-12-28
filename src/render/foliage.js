import * as T from 'three';
import {mat} from './primitives.js';
import {leafGeometry,leafMaterial,WIDE} from './leaf-mask.js';

// Instanced foliage (owner, 2026-12-27): the vine, the garden's shrubs, pots, roses and grass tufts are drawn as
// InstancedMesh, one draw per kind and place. Each instance has its own place, turn, size and a slight green of the
// palette, all seeded, so the same house grows the same garden. No wind: nothing moves per frame.
export const LEAF_GREENS=[0x78947a,0x95aa83,0x698b72,0x91ad82,0x7b977a,0x9ba782,0x718b62,0x6d8863,0x749277];
const UP=new T.Vector3(0,1,0),DUMMY=new T.Object3D(),
 A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),M=new T.Matrix4();
// Turns a leaf so its length runs along `dir` and its face looks to `face`.
function lay(dir,face){A.set(...dir).normalize();B.set(...face).cross(A).normalize();C.crossVectors(A,B);
 return new T.Quaternion().setFromRotationMatrix(M.makeBasis(A,B,C))}

// A seeded generator (mulberry32): the same numbers on every load.
export function seeded(seed){let s=seed>>>0;return()=>{s=(s+0x6d2b79f5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);
 t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}

const GEOMETRY={leaf:leafGeometry,stem:()=>new T.CylinderGeometry(1,1,1,4,1),
 petal:()=>new T.SphereGeometry(1,8,6),centre:()=>new T.SphereGeometry(1,6,5)};

// One builder collects the parts of a vine or a garden, leaves out the leaves whose place is `blocked`;
// `build` makes one InstancedMesh per kind.
export function foliage(blocked=()=>false){
 const kinds={leaf:[],stem:[],petal:[],centre:[]};
 const add=(kind,at,q,s,colour)=>kinds[kind].push({at,q,s,colour});
 const turn=dir=>new T.Quaternion().setFromUnitVectors(UP,new T.Vector3(...dir).normalize());
 return {
  // a felt leaf (leaf-mask.js) with its stem end at `at`, pointing along `dir`, its face to `face`, `len` long
  leaf(at,dir,face,len,colour,width=len*WIDE){if(blocked(at))return;
   const q=lay(dir,face),d=new T.Vector3(1,0,0).applyQuaternion(q);
   add('leaf',at.map((v,k)=>v+d.getComponent(k)*len/2),q,[len,width,len],colour)},
  // a stem from a to b
  stem(a,b,r=.012){A.set(...a);B.set(...b);const len=A.distanceTo(B);
   add('stem',A.clone().add(B).multiplyScalar(.5).toArray(),turn(B.clone().sub(A).toArray()),[r,len,r])},
  // a rose at (x,y,z) with its size s: five petals and a centre, as the garden's roses are drawn
  rose(x,y,z,s=1){for(let j=0;j<5;j++){const a=j*1.257;
   add('petal',[x+Math.cos(a)*.038*s,y+Math.sin(a)*.038*s,z],new T.Quaternion(),[.045*s,.046*s,.025*s])}
   add('centre',[x,y,z+.021*s],new T.Quaternion(),[.029*s,.029*s,.016*s])},
  count:()=>Object.fromEntries(Object.entries(kinds).map(([k,v])=>[k,v.length])),
  build(parent,place){const out=[];
   for(const [kind,list] of Object.entries(kinds)){if(!list.length)continue;
    const leafy=kind==='leaf',geometry=GEOMETRY[kind](),material=leafy?leafMaterial(0xffffff):
     kind==='petal'?mat(0xd5a0a1,{userData:{through:'petal'}}):kind==='centre'?mat(0xb77a88):mat(0x6d8863);
    const m=new T.InstancedMesh(geometry,material,list.length);m.name=`foliage-${kind}-${place}`;
    m.userData.foliage=kind;m.userData.place=place;m.castShadow=true;m.receiveShadow=true;
    list.forEach((p,i)=>{DUMMY.position.set(...p.at);DUMMY.quaternion.copy(p.q);DUMMY.scale.set(...p.s);
     DUMMY.updateMatrix();m.setMatrixAt(i,DUMMY.matrix);
     if(leafy)m.setColorAt(i,new T.Color(p.colour??LEAF_GREENS[0]))});
    m.computeBoundingSphere();parent.add(m);out.push(m)}
   return out}};
}
