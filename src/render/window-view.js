import * as T from 'three';
import {seeded} from './foliage.js';

// What stands behind the glass (owner, 2026-12-29: "Do the visual work"). At night the windows were as pale as by day:
// one flat grey for both. Now the pane goes as dark as the night outside, a little paler low down where the sky meets
// the garden, and the tops of the garden's bushes stand before it. One small picture, for every window; by day it is
// so faint that the glass keeps its old look.
export const NIGHT_GLASS={pane:0x1a2340,sky:0x5a78bc,glow:.62};
const DAY_PANE=new T.Color(0xb9cacc),NIGHT_PANE=new T.Color(NIGHT_GLASS.pane);
const DAY_SKY=new T.Color(0x8baaca),NIGHT_SKY=new T.Color(NIGHT_GLASS.sky),DUSK_SKY=new T.Color(0xffc27d);
let view=null;
export function gardenView(){
 if(view)return view;
 const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d'),rnd=seeded(1231);
 const sky=g.createLinearGradient(0,0,0,256);sky.addColorStop(0,'#868686');sky.addColorStop(.7,'#d2d2d2');
 sky.addColorStop(1,'#f4f4f4');g.fillStyle=sky;g.fillRect(0,0,128,256);
 // far bushes, two slim cypresses, near bushes: each crown is many small leaves, so no edge is a clean curve
 const leaves=(x,y,wide,high,n)=>{for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,r=Math.sqrt(rnd());g.beginPath();
  g.ellipse(x+Math.cos(a)*r*wide,y+Math.sin(a)*r*high,1.6+rnd()*2.6,1+rnd()*1.4,rnd()*3,0,Math.PI*2);g.fill()}};
 const row=(tone,foot,size,step)=>{g.fillStyle=tone;g.fillRect(0,foot+size*.5,128,256);
  for(let x=-4;x<136;x+=step)leaves(x+rnd()*6,foot+rnd()*size*.7,size*(.7+rnd()*.5),size*(.6+rnd()*.5),90)};
 row('#a3a9a4',204,13,15);g.fillStyle='#868d88';for(const [x,h] of [[29,46],[98,35]])for(let k=0;k<9;k++)
  leaves(x,212-h*(k/8)*1.25,7*(1-k/9.5),6,34);
 row('#5c645f',228,17,19);
 view=new T.CanvasTexture(c);view.colorSpace=T.SRGBColorSpace;view.name='garden-behind-glass';view.userData.shared=true;
 // the pane's own measure: .87 wide round its middle, 1.47 high from its foot (house.js window)
 view.repeat.set(1/.87,1/1.47);view.offset.set(.5,0);return view;
}
// night 0 to 1; dusk is the golden hour's warmth.
export function lightGlass(m,night,dusk){
 m.color.copy(DAY_PANE).lerp(NIGHT_PANE,night);
 m.emissive.copy(DAY_SKY).lerp(NIGHT_SKY,night).lerp(DUSK_SKY,dusk*(1-night));
 m.emissiveIntensity=.14+night*(NIGHT_GLASS.glow-.14)+dusk*.30;
}
