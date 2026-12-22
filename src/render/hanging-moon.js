// Noor's moons: a gold crescent and two small stars on threads. The keepsake hangs from a bent walnut arm on a round
// foot; the bedroom's own mobile hangs from the ceiling. (They were plain ovals and read as eggs on a stand.)
import * as T from 'three';
import {crescentGeometry} from './resident-effects.js';
import {palette as P,mat,cylinder,ball,line} from './primitives.js';

export const MOON={gold:0xd9a94e,cream:0xf6ead2,rose:0xc4849a};
function star(parent,x,y,color,size){
 const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=(i%2?.45:1)*size;
  s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
 const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.022,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,
  bevelSegments:2}),mat(color));m.position.set(x,y,-.011);m.castShadow=true;parent.add(m);
}
function crescent(parent,x,y,size){
 const m=new T.Mesh(crescentGeometry(size),mat(MOON.gold));m.position.set(x+size*.45,y,-.01);m.rotation.z=.32;
 m.castShadow=true;parent.add(m);
}
function strand(parent,x,top,bottom){line(parent,[x,top,0],[x,bottom,0],.006,P.gold)}
export function hangingMoon(g){
 cylinder(g,0,.03,0,.19,.06,P.wood);cylinder(g,0,.07,0,.13,.03,P.wood);
 const bend=new T.CatmullRomCurve3([[-.17,.07],[-.27,.40],[-.25,.80],[-.12,1.06],[.06,1.12]]
  .map(([x,y])=>new T.Vector3(x,y,0)));
 const arm=new T.Mesh(new T.TubeGeometry(bend,28,.021,8),mat(P.wood));arm.castShadow=true;g.add(arm);
 ball(g,.06,1.12,0,.032,.032,.032,P.gold);
 strand(g,.06,1.12,.86);crescent(g,.06,.66,.21);
 strand(g,-.13,1.03,.80);star(g,-.13,.75,MOON.cream,.062);
 strand(g,.10,.50,.38);star(g,.10,.33,MOON.rose,.056);
}
export function ceilingMoons(mobile){
 line(mobile,[0,.25,0],[0,0,0],.008,P.gold);line(mobile,[-.35,0,0],[.35,0,0],.012,P.gold);
 strand(mobile,-.3,0,-.26);star(mobile,-.3,-.33,MOON.cream,.075);strand(mobile,0,0,-.28);crescent(mobile,0,-.45,.17);
 strand(mobile,.3,0,-.20);star(mobile,.3,-.27,MOON.rose,.075);
}
