import * as T from 'three';
import {box,line,mat,palette as P} from './primitives.js';
import {noiseTile} from './surface-noise.js';
import {createLampPool} from './lamp-pool.js';

// The sitting room's hearth (owner, 2026-12-29: "Do the visual work"). It was three flat drops before a dark plate.
// Now it is a hole in the chimney breast with bricks inside, and a fire that burns in it: three sheets one behind the
// other, each torn by the house's own noise tile as it rises. The bricks and the floor before it take their light from
// the fire's own swell, without a new lamp. Measures are the sitting room's own; HEARTH.x is the middle of the opening.
export const HEARTH={x:-1.32,foot:.15,half:.305,high:.86,front:-1.19,back:-1.475,narrow:.72};
export const FIRE=Object.freeze({wide:.46,high:.62,z:[-1.40,-1.33,-1.26],shift:[-.05,.07,-.01],size:[1,.86,.70]});

// How strong the fire is just now, about 1: slow swells that never fall into step, so it is no blink and no pulse.
export function fireSwell(elapsed,still=false){
 if(still||!Number.isFinite(elapsed))return 1;
 return 1+.045*Math.sin(elapsed*2.3)+.040*Math.sin(elapsed*3.71+1.3)+.030*Math.sin(elapsed*6.17+.4)
  +.025*Math.sin(elapsed*.83+2.1);
}
// The outline of the opening, foot to foot over the arch, as [x,y] from the middle of its foot.
export function opening(n=18){
 const r=HEARTH.half,s=HEARTH.high-r,out=[[-r,0],[-r,s*.5]];
 for(let i=0;i<=n;i++){const a=Math.PI*(1-i/n);out.push([Math.cos(a)*r,s+Math.sin(a)*r])}
 return [...out,[r,s*.5],[r,0]];
}
const holeIn=shape=>{const p=new T.Path();opening().forEach(([x,y],i)=>p[i?'lineTo':'moveTo'](x,y+HEARTH.foot));
 p.closePath();shape.holes.push(p);return shape};
// The chimney breast with the hole in it, and a band of stone round the hole.
export function chimneyBreast(p){
 const {x,front}=HEARTH,wall=new T.Shape();wall.moveTo(-.455,.06);wall.lineTo(.455,.06);wall.lineTo(.455,1.18);
 wall.lineTo(-.455,1.18);wall.closePath();
 const add=(shape,depth,z,color,name)=>{const m=new T.Mesh(new T.ExtrudeGeometry(holeIn(shape),{depth,
  bevelEnabled:true,bevelSize:.010,bevelThickness:.010,bevelSegments:2,curveSegments:18}),mat(color));
  m.position.set(x,0,z);m.name=name;m.castShadow=m.receiveShadow=true;p.add(m)};
 add(wall,.26,front-.27,0xf0d5b6,'hearth-breast');
 const band=new T.Shape(),r=HEARTH.half+.062,s=HEARTH.high-HEARTH.half+HEARTH.foot;
 band.moveTo(r,.075);band.lineTo(r,s);band.absarc(0,s,r,0,Math.PI,false);band.lineTo(-r,.075);band.closePath();
 add(band,.012,front+.004,P.cream,'hearth-band');
 // Two irons carry the logs; one log lies across the other two.
 for(const s of [-1,1])line(p,[x+s*.15,.190,-1.44],[x+s*.15,.190,-1.22],.011,0x3c3338);
 line(p,[x-.21,.241,-1.385],[x+.20,.241,-1.365],.040,0x5d4436);
 line(p,[x-.20,.237,-1.270],[x+.21,.237,-1.280],.036,0x6b4f3c);
 line(p,[x-.12,.308,-1.25],[x+.15,.311,-1.40],.030,0x523c31);
 box(p,x,.170,-1.33,.54,.018,.25,0x4b4040); // the hearth's own floor, under the ash
}
function bricks(){
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.fillStyle='#3a2c2a';g.fillRect(0,0,128,128);
 const tones=['#8d5a47','#7c4d3f','#996551','#84523f','#73473b'];let k=0;
 for(let row=0;row<8;row++)for(let i=-1;i<4;i++){g.fillStyle=tones[(k+=3)%5];
  g.fillRect(i*42.7+(row%2)*21.3+2,row*16+2,38,12)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
 map.name='hearth-bricks';return map;
}
// The inside of the hole: it narrows towards the back, as a hearth does. The nearer to the fire, the brighter.
export function lining(){
 const ring=opening(),long=[0];
 for(let i=1;i<ring.length;i++)long.push(long[i-1]+Math.hypot(ring[i][0]-ring[i-1][0],ring[i][1]-ring[i-1][1]));
 const at=[],uv=[],tone=[],index=[],n=ring.length,{front,back,narrow,high}=HEARTH;
 const put=(x,y,z,u,v)=>{const near=Math.hypot(x*1.1,(y-.16)*.8,(z+1.33)*.7),soot=Math.max(0,y/high-.35)*.5;
  const l=Math.max(.05,1.9*Math.exp(-near*3.1)-soot*.5);at.push(x,y,z);uv.push(u,v);tone.push(l,l*.80,l*.58)};
 const strip=(rows,cols,from)=>{for(let j=0;j<rows;j++)for(let i=0;i+1<cols;i++){
  const a=from+j*cols+i,b=a+cols;index.push(a,a+1,b,a+1,b+1,b)}};
 for(let j=0;j<=4;j++){const k=j/4,s=1+(narrow-1)*k;                               // the sides and the vault
  ring.forEach(([x,y],i)=>put(x*s,y*(1+(.90-1)*k),front+(back-front)*k,long[i]*2.6,k*.62))}
 strip(4,n,0);const face=at.length/3;                                            // the back, from its rim to its foot
 for(let j=0;j<=6;j++){const k=1-j/6;ring.forEach(([x,y])=>{const X=x*narrow*k,Y=y*.90*k;put(X,Y,back,X*2.6,Y*2.6)})}
 strip(6,n,face);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(tone,3));
 g.setIndex(index);g.computeVertexNormals();return g;
}
const VERTEX='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// rise: how far the noise has climbed (three layers, each at its own pace, all wrapped at 1). A flame is widest
// a little above the wood, leans with the slow noise, and the fine noise bites into its edge the more the higher it is.
const FRAGMENT=`uniform sampler2D nzMap;uniform vec3 rise,deep,warm,core;uniform float seed,gain,life;varying vec2 vUv;
void main(){
 float x=vUv.x*2.-1.,y=vUv.y;
 float slow=texture2D(nzMap,vec2(seed+x*.045,y*.10-rise.x)).r-.5;
 float mid=texture2D(nzMap,vec2(seed*1.7+x*.12,y*.17-rise.y)).a-.5;
 float fine=texture2D(nzMap,vec2(seed*2.3+x*.30,y*.26-rise.z)).a-.5;
 float lean=x+slow*1.5*y+mid*.5*y;
 float tongues=.5+.5*cos(lean*8.2+seed*31.+slow*5.);
 float top=life*(.50+.42*tongues*(1.-.55*abs(lean))+slow*.55);
 float h=y/max(top,.05);
 float body=(1.-abs(lean)*1.12)*smoothstep(0.,.07,y)*1.1;
 float d=min(body,(1.-h)*.72)+(mid*.55+fine*.42)*smoothstep(.04,.75,h);
 float a=smoothstep(.02,.17,d)*(1.-smoothstep(.58,.96,abs(x)+.22*(1.-smoothstep(0.,.22,y))));
 float heat=clamp(d*1.55+(.30-h*.50),0.,1.);
 vec3 c=mix(deep,warm,smoothstep(.06,.46,heat));c=mix(c,core,smoothstep(.48,.95,heat));
 gl_FragColor=vec4(c*gain,a*(.93-.30*smoothstep(.55,1.05,h)));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const wrap=v=>v-Math.floor(v);
export function createHearth(parent,room){
 const root=new T.Group();root.name='hearth';root.position.set(room.x+HEARTH.x,room.y+HEARTH.foot,0);parent.add(root);
 const lit=new T.Mesh(lining(),new T.MeshBasicMaterial({map:bricks(),vertexColors:true,side:T.DoubleSide}));
 lit.name='hearth-lining';root.add(lit);
 const sheet=new T.PlaneGeometry(FIRE.wide,FIRE.high).translate(0,FIRE.high/2,0),flames=FIRE.z.map((z,i)=>{
  const m=new T.ShaderMaterial({name:'hearth-flame',vertexShader:VERTEX,fragmentShader:FRAGMENT,transparent:true,
   depthWrite:false,side:T.DoubleSide,uniforms:{nzMap:{value:noiseTile()},rise:{value:new T.Vector3()},
    deep:{value:new T.Color(0xb8431f)},warm:{value:new T.Color(0xe98a35)},core:{value:new T.Color(0xffd483)},
    seed:{value:.13+i*.37},gain:{value:1},life:{value:1}}});
  const f=new T.Mesh(sheet,m);f.name='hearth-flame';f.position.set(FIRE.shift[i],.075,z);
   f.scale.setScalar(FIRE.size[i]);f.renderOrder=3+i;f.raycast=()=>{};root.add(f);return f});
 const pool=createLampPool(root,.12,-.66,.98,{y:-.014,name:'hearth-pool',color:0xff9548});
 return {root,flames,lit,pool,update(state,night,hush=0){
  const still=state.settings.reducedMotion,t=still?1.7:state.elapsed,s=fireSwell(state.elapsed,still),up=1-hush;
  flames.forEach((f,i)=>{const u=f.material.uniforms,p=1+i*.13;
   u.rise.value.set(wrap(t*.17*p),wrap(t*.34*p),wrap(t*.55*p));
   u.life.value=(.70+.20*night+(s-1)*1.4)*up;u.gain.value=(1+.18*night)*(1-hush*.5)});
  lit.material.color.setScalar(s*(.80+.35*night)*(1-hush*.7));
  pool.material.opacity=(.16+.62*night)*s*s*(1-hush)}};
}
