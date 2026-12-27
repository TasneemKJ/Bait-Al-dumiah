import * as T from 'three';
// LOOK SAMPLE, not game code. One 512 px tile of noise is worked out once at load; every surface only reads it.
// R cloud (warped, slow) · G tooth (fine) · B wood (years and fibres along x) · A patches (where wear falls)
const SIZE=512;
function bake(){
 const t0=performance.now(),P=new Uint8Array(512);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255];
 const gx=new Float32Array(256),gy=new Float32Array(256);for(let i=0;i<256;i++){const k=r()*6.2832;gx[i]=Math.cos(k);gy[i]=Math.sin(k)}
 const q=t=>t*t*t*(t*(t*6-15)+10),m=(v,n)=>((v%n)+n)%n;
 const n2=(x,y,px,py,z=0)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=q(f),v=q(g),i0=m(i,px),i1=m(i+1,px),j0=m(j,py),j1=m(j+1,py);
  const c=(a,b,dx,dy)=>{const h=P[(P[(a+z)&255]+b)&255];return gx[h]*dx+gy[h]*dy};
  const l=c(i0,j0,f,g)+u*(c(i1,j0,f-1,g)-c(i0,j0,f,g)),h=c(i0,j1,f,g-1)+u*(c(i1,j1,f-1,g-1)-c(i0,j1,f,g-1));return 1.45*(l+v*(h-l))};
 const f=(x,y,px,py,o,z)=>{let s=0,k=.56,e=1;for(let i=0;i<o;i++){s+=k*n2(x*e,y*e,px*e,py*e,z+i*17);k*=.5;e*=2}return s};
 const d=new Uint8Array(SIZE*SIZE*4),b=v=>Math.max(0,Math.min(255,Math.round(128+127*v)));
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){const u=x/SIZE,v=y/SIZE,i=(y*SIZE+x)*4;
  const wx=f(u*4,v*4,4,4,2,3),wy=f(u*4,v*4,4,4,2,90),bend=f(u*3,v*4,3,4,2,40);
  d[i]=b(1.3*f(u*4+wx*1.3,v*4+wy*1.3,4,4,4,11));d[i+1]=b(1.2*f(u*32,v*32,32,32,3,60));
  const year=n2(u*3,v*14+bend*5,3,14,120),fib=n2(u*10,v*72+bend*20,10,72,150);
  d[i+2]=b(.9*year+.45*fib);d[i+3]=b(1.3*f(u*7+wy*.9,v*7+wx*.9,7,7,3,200))}
 const t=new T.DataTexture(d,SIZE,SIZE,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
 t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;t.userData.shared=true;
 return {tex:t,ms:Math.round(performance.now()-t0)};
}
const READ=`uniform sampler2D nzMap;vec4 nzT2(vec2 p){return texture2D(nzMap,p)*2.-1.;}
float nzH(float x){return fract(sin(x*127.1+3.7)*43758.5453);}`;
// strengths: share of brightness; hue leans warm in the light places and cool in the dark, never grey
const SURFACE={
 paint:'v=n.r*.080+n.g*.022+own*.085;warm=n.r*.035+own*.03;h=n.g*.0016;rough=n.r*.10;',
 wall:'v=n.r*.135+n.g*.040;warm=n.r*.060;h=n.g*.0030+n.r*.004;',
 wood:'v=w*.24+n.r*.05+own*.12;warm=w*.05+own*.04;h=w*.0022;rough=w*.16;',
 tile:'float mine=nzH(dot(floor(vMapUv*8.),vec2(1.,13.))+uO)-.5;v=mine*.10+n.r*.07+n.g*.02;warm=mine*.05+n.a*.02;h=n.g*.0012;rough=n.a*.30;',
 cloth:'v=n.r*.05+n.g*.05;warm=n.r*.02;h=n.g*.0030;',
 stone:'v=own*.17+n.r*.09+n.g*.045;warm=own*.07;h=n.g*.0040;',
 brass:'v=n.a*.10;warm=-n.a*.04;rough=n.a*.30+n.g*.05;'};
const AGE={paint:.75,wall:1,wood:.55,tile:.9,cloth:.35,stone:.85,brass:1};
const age=k=>`{float storey=mod(vW.y-.36,3.2),tear=n.r*.55+n.a*.30;
 float low=1.-smoothstep(.10,1.05,storey+tear),top=smoothstep(2.45,3.10,storey+tear*.7),blot=smoothstep(.12,.55,n.a);
 float d=clamp(low*.80+top*.75+blot*.34,0.,1.)*${k};diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.50,.37),d);
 float rim=smoothstep(.35,.5,low)*(1.-smoothstep(.5,.72,low));float rim2=smoothstep(.30,.5,top)*(1.-smoothstep(.5,.74,top));diffuseColor.rgb*=1.-(rim+rim2)*.20*${k};
 float rub=smoothstep(.18,.6,n.r*.6-n.a*.6);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,1.08,1.0),rub*${k});nzR-=d*.15;}`;
let count=0,NZ=null;
function patch(m,kind,mode){
 const K=mode==='old'?1.35:1,o=(count++*3.71)%50;
 m.onBeforeCompile=s=>{s.uniforms.uO={value:o};s.uniforms.nzMap={value:NZ.tex};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aPart;varying vec3 vP;varying vec3 vN2;varying vec3 vW;varying vec4 vPart;')
   .replace('#include <project_vertex>',`#include <project_vertex>
   vec3 nzS=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
   vP=position*nzS;vN2=normal/nzS;vPart=aPart;vW=(modelMatrix*vec4(position,1.)).xyz;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vP;varying vec3 vN2;varying vec3 vW;varying vec4 vPart;uniform float uO;float nzHt=0.,nzR=0.;${READ}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
   {float v=0.,warm=0.,h=0.,rough=0.,own=nzH(vPart.w+uO)-.5;vec3 nn=normalize(vN2),bl=pow(abs(nn),vec3(6.));bl/=bl.x+bl.y+bl.z;
    vec3 q=vP*.25+vec3(uO*.137,uO*.071,uO*.093)+own*.7;
    vec4 n=nzT2(q.zy)*bl.x+nzT2(q.xz)*bl.y+nzT2(q.xy)*bl.z;
    ${kind==='wood'?`vec3 dir=normalize(vPart.xyz),side=cross(dir,nn);float sl=length(side);side=sl>.2?side/sl:normalize(cross(dir,vec3(.3,.5,.8)));
    float w=nzT2(vec2(dot(vP,dir)*.22+own*7.,dot(vP,side)*.85+own*3.)).b;`:''}
    ${SURFACE[kind]}
    diffuseColor.rgb*=max(.3,1.+v*${K.toFixed(2)});diffuseColor.rgb*=vec3(1.+warm*${K.toFixed(2)},1.,1.-warm*${K.toFixed(2)});
    nzHt=h*${K.toFixed(2)};nzR=rough*${K.toFixed(2)};${mode==='old'?age(AGE[kind].toFixed(2)):''}}`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+nzR,.15,1.);')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
    vec3 grad=sign(det)*(dFdx(nzHt)*r1+dFdy(nzHt)*r2);normal=normalize(abs(det)*normal-grad);}`)};
 m.customProgramCacheKey=()=>'nz-'+mode+kind;m.needsUpdate=true;
}
// Each board, stone and roof tile keeps its own shade, and its grain runs along its longest side.
const box3=new T.Box3(),len=new T.Vector3(),col=[new T.Vector3(),new T.Vector3(),new T.Vector3()];let part=0;
function longest(o,inv){o.geometry.boundingBox||o.geometry.computeBoundingBox();o.geometry.boundingBox.getSize(len);
 const M=inv?inv.clone().multiply(o.matrixWorld):new T.Matrix4();M.extractBasis(...col);const own=inv?null:o.scale;
 const L=[0,1,2].map(i=>len.getComponent(i)*(inv?col[i].length():own.getComponent(i))),k=L.indexOf(Math.max(...L));return col[k].clone().normalize()}
function label(o){
 if(o.geometry.attributes.aPart)return;const count=o.geometry.attributes.position.count,d=new Float32Array(count*4);
 const put=(a,n,v,id)=>{for(let i=a;i<a+n;i++){d[i*4]=v.x;d[i*4+1]=v.y;d[i*4+2]=v.z;d[i*4+3]=id}};
 if(o.bakedParts){const inv=o.matrixWorld.clone().invert();for(const p of o.bakedParts)put(p.vertexStart,p.vertexCount,longest(p.source,inv),++part%997)}
 else{o.geometry=o.geometry.clone();put(0,count,longest(o,null),++part%997)}
 o.geometry.setAttribute('aPart',new T.BufferAttribute(d,4));
}
function kindOf(m){
 if(!m?.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.transparent||m.emissive.getHex()!==0)return null;
 const n=m.map?.name||'',p=m.map?.userData.pattern||'';
 if(n.startsWith('waxed-walnut'))return 'wood';if(p.startsWith('limewash'))return 'wall';
 if(p.startsWith('eight-point'))return 'tile';if(p.startsWith('stepped'))return 'cloth';
 if(m.metalness>.4)return 'brass';if(m.map&&m.bumpMap)return 'cloth';
 if(m.map)return m.map.repeat.x>1?'tile':null;return m.vertexColors&&m.roughness>.9?'stone':'paint';
}
function backdrop(m,mode){
 const old=mode==='old',swap=(a,b)=>{if(!m.fragmentShader.includes(a))throw Error('noise sample: line moved: '+a);m.fragmentShader=m.fragmentShader.replace(a,()=>b)};
 m.uniforms.nzT={value:0};m.uniforms.nzMap={value:NZ.tex};
 swap('uniform float home;','uniform float nzT;uniform float home;'+READ);
 swap('float grain=sin(px.x*.045+sin(plank*7.1)*3.+sin(px.x*.011)*2.)*.5+.5;',`float id=floor(plank),own=nzH(id)-.5;
  vec2 g=vec2(px.x*.00105+own*5.3,plank*.42+own*3.1),gx=dFdx(px)*.00105,gy=vec2(0.,dFdy(px.y)*.006);
  float w=textureGrad(nzMap,g,gx,gy).b*2.-1.,cloud=textureGrad(nzMap,vec2(px.x*.0007,plank*.09),gx,gy).r*2.-1.;`);
 swap('c*=.95+grain*.06;',`c*=1.+w*${old?'.34':'.25'}+own*${old?'.16':'.10'}+cloud*${old?'.20':'.09'};c*=vec3(1.+w*.04,1.,1.-w*.04);`);
 swap('vec3 ink=mix(vec3(.70,.50,.50)',`{float cl=nzT2(px*.0030+3.).a,sl=nzT2(px*.0006).r,to=nzT2(px*.0042).g;float spot=${old?'smoothstep(.62,1.12,uv.y+sl*.30+cl*.10)':'smoothstep(.15,.6,cl)'};${old?'spot=clamp(spot+.55*smoothstep(.02,.10,spot)*(1.-smoothstep(.10,.26,spot)),0.,1.);':''}c*=1.+sl*.030+to*.030-spot*${old?'.20':'.018'};c*=mix(vec3(1.),vec3(1.02,.98,.92),spot*${old?'1.':'.3'});}
 vec3 ink=mix(vec3(.70,.50,.50)`);
 swap('c=homeRoom(c,night,dusk);',`{vec2 q=vUv*vec2(3.4,2.3);float a=nzT2(q+vec2(nzT*.004,0.)).r,b=nzT2(q*1.7+a*.10-vec2(nzT*.006,0.)).r;
  c+=night*smoothstep(-.15,.75,a*.7+b*.5)*vec3(.030,.034,.060)*${old?'1.5':'1.'};}
 c=homeRoom(c,night,dusk);`);
 m.needsUpdate=true;
}
// thin night mist off the basin and the wet stones, low, in front of the plinth
function mist(root,k){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{nzMap:{value:NZ.tex},nzT:{value:0},night:{value:0},k:{value:k}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 vUv;uniform float nzT,night,k;${READ}
  void main(){vec2 q=vUv*vec2(2.3,.42);float a=nzT2(q+vec2(nzT*.012,0.)).r,b=nzT2(q*1.9+vec2(-nzT*.019,a*.12)).r;
  float e=smoothstep(0.,.15,vUv.x)*(1.-smoothstep(.85,1.,vUv.x))*smoothstep(0.,.30,vUv.y)*(1.-smoothstep(.35,1.,vUv.y+a*.2));
  gl_FragColor=vec4(vec3(.30,.34,.48),night*e*smoothstep(-.45,.75,a*.8+b*.6)*k);
  #include <colorspace_fragment>
  }`});
 for(const [z,y] of [[3.95,.0],[2.05,.30]]){const o=new T.Mesh(new T.PlaneGeometry(14,1.9),m);o.position.set(0,y,z);
  o.name='nz-mist';o.raycast=()=>{};o.renderOrder=5;root.add(o)}return m;
}
export function addNoise(rig,mode){window.__rig=rig;if(mode==='now')return;
 NZ=bake();rig.scene.updateMatrixWorld(true);
 const keep=new Set();for(const d of rig.residents.dolls)for(let n=d.hit;n&&n!==rig.house.root;n=n.parent)keep.add(n);keep.add(rig.ghost.root);
 const isDoll=o=>{for(let n=o;n;n=n.parent)if(n!==rig.house.root&&keep.has(n))return true;return false};
 const dollMats=new Set(),done=new Map(),tally={};
 rig.scene.traverse(o=>{if(o.isMesh&&isDoll(o))dollMats.add(o.material)});
 rig.scene.traverse(o=>{if(!o.isMesh||isDoll(o)||Array.isArray(o.material))return;const m=o.material;
  if(m.isShaderMaterial&&m.uniforms.home){backdrop(m,mode);rig.nzBack=m;return}
  const k=kindOf(m);if(!k||o.isInstancedMesh)return;tally[k]=(tally[k]||0)+1;label(o);
  if(!done.has(m)){const mine=dollMats.has(m)?m.clone():m;patch(mine,k,mode);done.set(m,mine)}o.material=done.get(m)});
 const fog=mist(rig.house.root,mode==='old'?.62:.34),update=rig.atmosphere.update;
 rig.atmosphere.update=(state,mix,...rest)=>{update(state,mix,...rest);const t=state.settings.reducedMotion?0:state.elapsed;
  if(rig.nzBack)rig.nzBack.uniforms.nzT.value=t;fog.uniforms.nzT.value=t;fog.uniforms.night.value=mix};
 window.__nz={tally,bakeMs:NZ.ms};
}
