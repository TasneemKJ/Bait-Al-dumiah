// ROUGH, test only: what is behind the closed door. The game's own words for it (door_openText): "The room is small, and
// clean, and ready. A bed made with jasmine sheets. A fourth chair, pulled out." Nobody is in it.
// The house has no room there, so it is drawn on its own and shown in the doorway. The game's camera sees without
// perspective, so a slant of the little room by the line of sight gives the true view through the opening.
import * as T from 'three';
const W=.80,H=2.15,Z=-1.262,FOOT=.14;
const m=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.9,...extra});
function archShape(w,h){const r=w/2,s=new T.Shape();s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI,false);s.lineTo(-r,0);return s}
export function createDoorway(house){
 const scene=new T.Scene(),slant=new T.Group();scene.add(slant);slant.matrixAutoUpdate=false;
 const block=(p,x,y,z,w,h,d,mt)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mt);o.position.set(x,y,z);p.add(o);return o};
 const round=(p,x,y,z,a,b,c,mt)=>{const o=new T.Mesh(new T.SphereGeometry(1,20,14),mt);o.position.set(x,y,z);o.scale.set(a,b,c);p.add(o);return o};
 // the room, from the sill (z 0) inwards
 const wall=m(0xe9d3b8),low=m(0xb98a86),board=[m(0x8d6450),m(0x7f5947)],wood=m(0x9a6c50),sheet=m(0xf4ecdf),pale=m(0xe5d8cc);
 for(let i=0;i<16;i++)block(slant,-1.8+i*.225,-.02,-1.2,.215,.04,2.6,board[i%2]);
 block(slant,0,1.3,-2.3,4,2.7,.05,wall);block(slant,0,.35,-2.26,4,.70,.04,low);block(slant,0,.715,-2.24,4,.035,.06,wood);
 // the bed along the far wall, its cover turned back, white jasmine sewn on it
 block(slant,-.55,.20,-1.85,1.7,.30,.72,wood);block(slant,.32,.42,-1.85,.07,.80,.74,wood);
 round(slant,-.50,.40,-1.85,.82,.13,.35,sheet);round(slant,.10,.53,-1.88,.19,.085,.25,pale);
 const petal=m(0xffffff,{emissive:0xfff4e0,emissiveIntensity:.25}),heart=m(0xe0b04e);
 for(const [x,y,z] of [[-.30,.505,-1.60],[-.08,.455,-1.545],[-.52,.50,-1.565],[-.20,.40,-1.51],[-.42,.40,-1.515]]){
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;round(slant,x+Math.cos(a)*.030,y+Math.sin(a)*.030,z,.021,.021,.008,petal)}
  round(slant,x,y,z+.005,.012,.012,.008,heart)}
 // a small lamp on the bed's far side: where the light comes from
 round(slant,.24,1.02,-2.02,.085,.10,.085,m(0xffe2ad,{emissive:0xffc777,emissiveIntensity:1.6}));block(slant,.24,.88,-2.02,.035,.12,.035,wood);
 const glow=new T.PointLight(0xffc27a,3.2,0,1.6);glow.position.set(.15,1.25,-1.45);scene.add(glow);
 scene.add(new T.HemisphereLight(0xffe6cc,0x4a3548,.75));const key=new T.DirectionalLight(0xffdfc0,.9);key.position.set(1,3,4);scene.add(key);
 // the fourth chair, the one of the portrait: pulled out and turned a little to the door
 const chair=new T.Group();chair.position.set(-.13,0,-.80);chair.rotation.y=.42;slant.add(chair);const cw=m(0xb98e66),seat=m(0xcaa279);
 block(chair,0,.40,0,.36,.045,.34,seat);for(const a of [-1,1]){block(chair,a*.15,.20,.13,.035,.40,.035,cw);block(chair,a*.15,.46,-.15,.035,.92,.035,cw)}
 for(const y of [.62,.76,.89])block(chair,0,y,-.15,.30,.045,.024,cw);
 // the two leaves, hung at the sides, opening inwards; the latch lies across them
 const leafWood=m(0x6f4636),panel=m(0x4d3533),brass=m(0xc59b60,{metalness:.35,roughness:.4}),leaves=[];
 for(const s of [-1,1]){const leaf=new T.Group();leaf.position.set(s*W/2,0,0);slant.add(leaf);leaves.push(leaf);
  const half=new T.Shape(),r=W/2;half.moveTo(0,0);half.lineTo(-s*r,0);half.lineTo(-s*r,H);half.absarc(-s*r,H-r,r,Math.PI/2,s>0?0:Math.PI,s>0);half.lineTo(0,0);
  const o=new T.Mesh(new T.ExtrudeGeometry(half,{depth:.05,bevelEnabled:false}),leafWood);o.material.side=T.DoubleSide;o.position.z=-.05;leaf.add(o);
  for(const y of [.43,1.05,1.67])block(leaf,-s*.18,y,.006,.26,.41,.02,panel);
  const ring=new T.Mesh(new T.TorusGeometry(.044,.009,8,20),brass);ring.position.set(-s*.29,1.06,.03);leaf.add(ring)}
 const latch=new T.Group();latch.position.set(.25,.72,.04);leaves[0].add(latch);block(latch,.15,0,0,.34,.05,.03,brass);
 round(leaves[0],.25,.72,.05,.03,.03,.02,brass);block(leaves[1],-.27,.705,.035,.045,.085,.05,brass);
 const target=new T.WebGLRenderTarget(400,1075,{type:T.HalfFloatType,samples:4});
 const eye=new T.OrthographicCamera(-W/2,W/2,H,0,.01,6);eye.position.set(0,0,1);
 const g=new T.ShapeGeometry(archShape(W,H),24),uv=g.attributes.uv,p=g.attributes.position;
 for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/W+.5,p.getY(i)/H);
 const pane=new T.Mesh(g,new T.MeshBasicMaterial({map:target.texture}));pane.position.set(0,FOOT,Z);pane.visible=false;pane.name='supper-doorway';house.add(pane);
 const look=new T.Vector3();
 return {pane,draw(renderer,camera,{open=0,lift=0}){
  camera.getWorldDirection(look);const kx=look.x/look.z,ky=look.y/look.z;
  slant.matrix.set(1,0,-kx,0, 0,1,-ky,0, 0,0,1,0, 0,0,0,1);slant.matrixWorldNeedsUpdate=true;
  leaves[0].rotation.y=open*1.05;leaves[1].rotation.y=-open*1.38;latch.rotation.z=lift*1.15;
  const was=renderer.getRenderTarget(),clear=renderer.autoClear;renderer.autoClear=true;renderer.setRenderTarget(target);
  renderer.clear();renderer.render(scene,eye);renderer.setRenderTarget(was);renderer.autoClear=clear}};
}
// Small shoes in flour: a soft, grainy sole and heel, thinner where the foot lifted. Not discs.
export function flourPrints(root,steps){
 const c=document.createElement('canvas');c.width=96;c.height=160;const x=c.getContext('2d');let n=7;const rnd=()=>(n=(n*16807)%2147483647)/2147483647;
 const inside=(u,v)=>{const sole=((u-48)/(27-(v>70?(v-70)*.30:0)))**2+((v-54)/46)**2,heel=((u-48)/19)**2+((v-132)/20)**2;return Math.min(sole,heel)};
 for(let i=0;i<5200;i++){const u=rnd()*96,v=rnd()*160,k=inside(u,v);if(k>1.12||rnd()<k*.45)continue;const r=.6+rnd()*1.7;
  x.fillStyle=`rgba(255,250,238,${(.35+.55*rnd())*(1-.35*Math.max(0,k))})`;x.beginPath();x.arc(u,v,r,0,7);x.fill()}
 for(let i=0;i<260;i++){const u=rnd()*96,v=rnd()*160;x.fillStyle='rgba(255,250,238,.5)';x.beginPath();x.arc(u,v,.5+rnd()*.8,0,7);x.fill()}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 // a faint warm shade under the flour, so that it stands off a pale floor
 const s=document.createElement('canvas');s.width=96;s.height=160;const y=s.getContext('2d');
 for(const [cx,cy,a,b] of [[48,54,32,52],[48,132,25,26]]){y.save();y.translate(cx,cy);y.scale(a,b);const q=y.createRadialGradient(0,0,.55,0,0,1);
  q.addColorStop(0,'rgba(92,62,58,.62)');q.addColorStop(1,'rgba(92,62,58,0)');y.fillStyle=q;y.fillRect(-1,-1,2,2);y.restore()}
 const shade=new T.CanvasTexture(s);shade.colorSpace=T.SRGBColorSpace;
 const g=new T.Group();g.name='supper-prints';g.visible=false;root.add(g);const flat=new T.PlaneGeometry(.155,.258).rotateX(-Math.PI/2);
 for(const st of steps){const o=new T.Group();o.position.set(st.x,.131,st.z);o.rotation.y=st.turn+Math.PI;g.add(o);
  for(const [t,h,k] of [[shade,0,1.12],[map,.002,1]]){const a=new T.Mesh(flat,new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}));
   a.position.set(-st.side*.085,h,0);a.scale.setScalar(k);a.renderOrder=3+h*100;a.receiveShadow=true;o.add(a)}}
 return g}
