// Takes the glued meshes apart (bakedParts) and measures every pair of parts that share space, in world triangles.
import './stamp.mjs';
import {buildWorld} from './world-build.mjs';
import {collectSolids,pairCrossings,overlapBoxes,occluded,boxOf} from './measure.mjs';
const madeOf=o=>{for(let n=o;n;n=n.parent)if(n.userData?.made)return [n.userData.made,n.userData.via];return ['?',''];};
// One pair of parts: what they cross or fight over, the depth of it, and whether the camera sees it.
export function pairRecord(A,B,{items,eye,dir}){
 const doll=x=>/^doll:/.test(x.owner)?x.owner:null;
 if(!overlapBoxes(A.box,B.box))return null;if(doll(A)&&doll(A)===doll(B))return null;
 const r=pairCrossings(A,B);if(!r.n&&!r.fights.length)return null;
 const over=[0,1,2].map(k=>Math.min(A.box.b[k],B.box.b[k])-Math.max(A.box.a[k],B.box.a[k]));
 const rec={a:A.made,av:A.via,an:doll(A)??A.name,ac:A.col,b:B.made,bv:B.via,bn:doll(B)??B.name,bc:B.col,n:r.n,over:+Math.min(...over).toFixed(4),axis:"xyz"[over.indexOf(Math.min(...over))]};
 const at=r.at??r.fightAt;rec.at=at.map(v=>+v.toFixed(2));
 const far=at.map((v,k)=>v-dir[k]*40);rec.seen=!occluded(at,far,items,[A,B]);
 rec.same=A.col===B.col&&A.mesh.material===B.mesh.material;rec.f=r.fights.length;
 return rec;
}
// the leaves of a merged mesh: the meshes it was made of, each with its own triangles (corners carry vertex numbers in the mesh they belong to)
function leavesOf(src,corners){
 if(!src.bakedParts)return [{source:src,tris:corners}];
 const out=[];
 for(const p of src.bakedParts){const sub=corners.filter(c=>c.v>=p.vertexStart&&c.v<p.vertexStart+p.vertexCount).map(c=>({t:c.t,v:c.v-p.vertexStart}));
  if(sub.length)out.push(...leavesOf(p.source,sub))}
 return out;
}
export function measureParts(t,state){
 const {world,frame}=buildWorld(t,state);frame();const items=[];
 world.scene.traverse(o=>{for(const c of o.children){if(c.userData?.doll)o.userData.owner='doll:'+c.userData.doll;if(c.userData?.ghost)o.userData.owner='visitor'}});
 for(const it of collectSolids(world.scene)){
  // a merged mesh is split into the parts it was made of, down through merges made of merges
  const idx=it.mesh.geometry.index?.array,nT=it.tri.length/9;
  if(!it.mesh.bakedParts||it.mesh.isInstancedMesh){const [m,v]=madeOf(it.mesh);items.push({...it,made:m,via:v,col:it.mesh.material.color?.getHexString?.()});continue}
  const corners=[];for(let k=0;k<nT;k++)corners.push({v:idx?idx[k*3]:k*3,t:it.tri.subarray(k*9,k*9+9)});
  for(const leaf of leavesOf(it.mesh,corners)){const nt=leaf.tris.length;if(!nt)continue;
   const tri=new Float64Array(nt*9);leaf.tris.forEach((c,k)=>tri.set(c.t,k*9));
   const [m,v]=madeOf(leaf.source);
   items.push({...it,tri,box:boxOf(tri),made:m,via:v,name:leaf.source.name||"part",col:it.mesh.material.color?.getHexString?.()})}
}
 const eye=world.camera.position.toArray(),dir=world.camera.getWorldDirection(world.camera.position.clone()).toArray();
 const rows=[],fights=[];
 const doll=x=>/^doll:/.test(x.owner)?x.owner:null;
 for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const rec=pairRecord(items[i],items[j],{items,eye,dir});
  if(!rec)continue;if(rec.n)rows.push(rec);if(rec.f)fights.push(rec)}
 return {items,rows,fights,world};
}
