import * as T from 'three';

// May this mesh be drawn together with others: solid, shown, and still inside `root` (what moves by itself, or is
// taken away by itself, stands in a group marked noBatch).
function drawnTogether(mesh,root){
 if(!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||Array.isArray(mesh.material))return false;
 if(!mesh.visible||!mesh.material.visible||mesh.material.transparent||mesh.morphTargetInfluences)return false;
 for(let node=mesh;node&&node!==root;node=node.parent)if(node.userData.noBatch||!node.visible)return false;
 return true;
}
// Instancing (owner, 2026-12-28): the same shape in the same paint, standing in many places, is drawn once with all its
// places. For copies that come and go together: the nails of the floor edges, the bars of a cage. Different shapes that
// never part are joined instead (compactStatic): one draw for each paint, however many shapes.
// A mirrored copy stays by itself: one draw has one winding, and it would be seen inside out. Copies of a wooden or
// cloth shape should not be turned against each other: the fine grain is laid by the set, not by the copy.
export function instanceRepeats(root){
 root.updateMatrixWorld(true);
 const inverse=root.matrixWorld.clone().invert(),sets=new Map(),at=new T.Matrix4();
 root.traverse(mesh=>{
  if(!drawnTogether(mesh,root)||at.multiplyMatrices(inverse,mesh.matrixWorld).determinant()<=0)return;
  const key=[mesh.geometry.uuid,mesh.material.uuid,mesh.castShadow,mesh.receiveShadow,mesh.renderOrder].join(':');
  if(!sets.has(key))sets.set(key,[]);sets.get(key).push({mesh,matrix:at.clone()});
 });
 for(const copies of sets.values()){
  if(copies.length<2)continue;
  const {mesh}=copies[0],set=new T.InstancedMesh(mesh.geometry,mesh.material,copies.length);
  copies.forEach(({mesh,matrix},i)=>{set.setMatrixAt(i,matrix);mesh.removeFromParent()});
  set.name=mesh.name||'same-shape';set.castShadow=mesh.castShadow;set.receiveShadow=mesh.receiveShadow;
  set.renderOrder=mesh.renderOrder;set.computeBoundingSphere();
  // how far one copy reaches: what asks how small a thing is means the nail, not the row of them (mirror.js)
  mesh.geometry.computeBoundingSphere();
  set.userData.each=mesh.geometry.boundingSphere.radius*Math.max(...copies.map(c=>c.matrix.getMaxScaleOnAxis()));
  root.add(set);
 }
 return root;
}

// Bake only opaque, static meshes in this local coordinate system. Animated
// subtrees and alpha layers keep their own transforms and draw ordering.
export function compactStatic(root){
 root.updateMatrixWorld(true);
 const inverse=root.matrixWorld.clone().invert(),groups=new Map();
 root.traverse(mesh=>{
  if(!drawnTogether(mesh,root))return;
  const g=mesh.geometry;
  if(!g.attributes.position||!g.attributes.normal||!g.attributes.uv||
    Object.keys(g.attributes).some(k=>!['position','normal','uv','color'].includes(k)))return;
  if(g.drawRange.start!==0||g.drawRange.count!==Infinity)return;
  const key=[mesh.material.uuid,mesh.castShadow,mesh.receiveShadow,mesh.renderOrder,
    Boolean(g.attributes.color)].join(':');
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(mesh);
 });
 for(const meshes of groups.values()){
  if(meshes.length<2)continue;
  const positions=[],normals=[],uvs=[],colors=[],indices=[],sourceParts=[];let offset=0;
  for(const mesh of meshes){
   const transform=inverse.clone().multiply(mesh.matrixWorld);
   const geometry=mesh.geometry.clone().applyMatrix4(transform);
   const p=geometry.attributes.position,n=geometry.attributes.normal,
     uv=geometry.attributes.uv,c=geometry.attributes.color;
   for(let i=0;i<p.count;i++){positions.push(p.getX(i),p.getY(i),p.getZ(i));
   normals.push(n.getX(i),n.getY(i),n.getZ(i));uvs.push(uv.getX(i),uv.getY(i));
   if(c)colors.push(c.getX(i),c.getY(i),c.getZ(i))}
   const count=geometry.index?.count??p.count,index=i=>(geometry.index?geometry.index.getX(i):i)+offset;
   const mirrored=transform.determinant()<0;
   for(let i=0;i<count;i+=3)indices.push(index(i),index(i+(mirrored?2:1)),index(i+(mirrored?1:2)));
   sourceParts.push({source:mesh,vertexStart:offset,vertexCount:p.count});offset+=p.count;
   geometry.dispose();mesh.removeFromParent();
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  if(colors.length)geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(indices);
  geometry.computeBoundingSphere();geometry.computeBoundingBox();
  const merged=new T.Mesh(geometry,meshes[0].material);
  merged.name='static-material-batch';merged.bakedParts=sourceParts;
  merged.castShadow=meshes[0].castShadow;merged.receiveShadow=meshes[0].receiveShadow;
  merged.renderOrder=meshes[0].renderOrder;
  root.add(merged);
 }
 return root;
}
