import * as T from 'three';

// What the bisque, the glass eyes and the brass reflect (owner, 2026-12-27): a small warm room painted in code, with a
// wide soft window up on the left where the lamp hangs, a faint cool one behind on the right, and a wooden floor.
// It is drawn once, blurred by three.js for every roughness, and lights every surface a little from all round.
const wall=(color,light=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(light),side:T.DoubleSide});
export function studioRoom(){
 const room=new T.Scene(),box=new T.Mesh(new T.BoxGeometry(12,8,12),[wall(0xb98a68),wall(0xd8b08a),wall(0xe6c9a6),
  wall(0x5d3f2e),wall(0xc29a78),wall(0x9a7560)]);room.add(box);
 const panel=(w,h,at,color,light)=>{
   const m=new T.Mesh(new T.PlaneGeometry(w,h),wall(color,light));m.position.set(...at);
  m.lookAt(0,0,0);room.add(m)};
 panel(5,4,[-4.2,3.2,4.2],0xffe3c0,7);panel(3,4,[4.6,1.8,-4.4],0xb9cbe6,2.2);panel(4,1.4,[2.4,-1.5,5.4],0xffcfa0,.9);
 return room;
}
export function warmStudio(renderer){
 const pmrem=new T.PMREMGenerator(renderer),room=studioRoom(),map=pmrem.fromScene(room,.04).texture;
 pmrem.dispose();room.traverse(o=>{o.geometry?.dispose();for(const m of [o.material??[]].flat())m.dispose()});
  return map;
}
