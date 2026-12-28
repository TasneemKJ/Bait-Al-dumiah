import * as T from 'three';

// Soft directional shadows (owner, 2026-12-27). The key light is a small sun, not a point: a shadow is crisp where a
// thing touches the floor and its edge widens with the distance it falls. three.js's own soft filter has one fixed,
// narrow edge, so its branch is replaced: look round the place for what stands in the light, see how far off it is,
// then blur by that. It follows the slope of the surface itself, so it needs no push along the normal (normalBias 0).
export const SUN=.075;    // how wide the edge grows, each way, for every unit a shadow falls
export const WIDEST=.34;  // the widest edge, each way, in house units
const LOOKS=10,TAPS=20;   // points that search, points that blur, each set turned a little from pixel to pixel
const FIRST='#if defined( SHADOWMAP_TYPE_PCF )',FROM='#elif defined( SHADOWMAP_TYPE_PCF_SOFT )';
const TO='#elif defined( SHADOWMAP_TYPE_VSM )';
const f=n=>n.toFixed(6);
const filter=(wide,most,lamp)=>`${FROM}
   // z falls or climbs across a slope: without this a floor would shade itself
   vec2 nzTilt=vec2(nzDy.y*nzDx.z-nzDx.y*nzDy.z,nzDx.x*nzDy.z-nzDy.x*nzDx.z);
   float nzDet=nzDx.x*nzDy.y-nzDx.y*nzDy.x;nzTilt=abs(nzDet)>1e-14?nzTilt/nzDet:vec2(0.);
   nzTilt*=min(1.,2.5/max(length(nzTilt),1e-6));
   const vec2 nzWide=vec2(${wide.map(f).join()}),nzMost=vec2(${most.map(f).join()});
   float nzTurn=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   float nzSum=0.,nzHits=0.;
   // the first look is at the very place, the rest crowd towards it: lace lying on a skirt is never missed
   for(int i=0;i<${LOOKS};i++){vec2 o=nzDisk(i,${LOOKS}.,nzTurn)*nzMost*float(i)/${LOOKS}.;
    float d=nzOver(shadowMap,shadowMapSize,shadowCoord.xyz,nzTilt,o);if(d>0.){nzSum+=d;nzHits+=1.;}}
   if(nzHits>0.){${lamp}vec2 nzEdge=clamp(nzSum/nzHits*nzWide,max(shadowRadius,1.5)/shadowMapSize,nzMost);shadow=0.;
    for(int i=0;i<${TAPS};i++){vec2 o=nzDisk(i,${TAPS}.,nzTurn)*nzEdge;
     shadow+=step(nzOver(shadowMap,shadowMapSize,shadowCoord.xyz,nzTilt,o),0.);}
    shadow/=${TAPS}.;}
   // each pixel shares its answer with the three beside it, which took other points
   vec2 nzOdd=fract(floor(gl_FragCoord.xy)*.5)*2.-.5;
   shadow-=dFdx(shadow)*nzOdd.x;shadow-=dFdy(shadow)*nzOdd.y;
   shadow=clamp(shadow,0.,1.); // a phone may read the slope of only one row
  `;
// Shadows on or off, and their edge: `wide` is the filter above, else three.js's own narrow one (the light look, for
// phones). A surface keeps the way it was built until it is told: else Low would freeze the last map.
export const edge=wide=>wide?T.PCFSoftShadowMap:T.PCFShadowMap;
export function setShadows(map,scene,on,wide=true){
 if(map.enabled===on&&map.type===edge(wide))return;map.enabled=on;map.type=edge(wide);map.needsUpdate=on;
 scene.traverse(o=>{for(const m of [o.material??[]].flat())m.needsUpdate=true});
}
// How much of the house the shadow map holds, each way: a box for a sun, the width of the cone for a lamp.
function reach(key){
 const c=key.shadow.camera;if(!key.isSpotLight)return [c.right-c.left,c.top-c.bottom];
 const wide=2*Math.tan(key.angle*key.shadow.focus)*key.position.distanceTo(key.target.position);return [wide,wide];
}
// `key` tells how the light's box measures the house, so an edge is as wide across as it is down.
export function softShadows(key){
 const all=T.ShaderChunk.shadowmap_pars_fragment;if(all.includes('nzDisk('))return;
 const {near,far}=key.shadow.camera,box=reach(key);
 // Seen from a lamp, near things take more of the depth map than far ones: give each its true distance back.
 const lamp=key.isSpotLight?`float nzFar=${f(near*far)}/(${f(far)}-shadowCoord.z*${f(far-near)});
    nzSum*=nzFar*nzFar/${f(near*far)};`:'';
 const open=/shadowCoord\.xyz\s*\/=\s*shadowCoord\.w;/;
 const from=all.indexOf(FROM),to=all.indexOf(TO),fn=all.indexOf('float getShadow('),first=all.indexOf(FIRST,fn);
 if(fn<0||first<fn||from<first||to<from||!open.test(all.slice(fn,first)))
  throw new Error('three.js changed its shadow filter');
 T.ShaderChunk.shadowmap_pars_fragment=all.slice(0,fn)+
  `vec2 nzDisk(int i,float n,float turn){float a=float(i)*2.3999632+turn;
  return sqrt((float(i)+.5)/n)*vec2(cos(a),sin(a));}
 // how far above the surface, at this offset, the thing nearest the light is, read at the middle of the map's own cell
 float nzOver(sampler2D map,vec2 size,vec3 at,vec2 tilt,vec2 o){vec2 c=(floor((at.xy+o)*size)+.5)/size;
  return at.z+dot(tilt,c-at.xy)-length(o)*.02-unpackRGBAToDepth(texture2D(map,c));}
 `+all.slice(fn,first).replace(open,'$&vec3 nzDx=dFdx(shadowCoord.xyz),nzDy=dFdy(shadowCoord.xyz);')+
  FIRST+all.slice(from+FROM.length,to)+ // the narrow edge, in the place of a filter the game never used
  filter(box.map(w=>(far-near)*SUN/w),box.map(w=>WIDEST/w),lamp)+all.slice(to);
}
