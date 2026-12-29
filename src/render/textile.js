// Four cloths that can be felt (owner, 2026-12-28: "i dont feel fabrics, wool, cushions").
// studio/fabrics-2026-12-28.md:
// in a miniature the thread is never miniature. A phone shows about 200 dots to a house unit, so no thread here is
// finer
// than .04 of one; each fades out before it is too small to draw. One program for all four, told by a number.
// Every other woven thing (a curtain, a tablecloth, a towel) is read as 'cloth' (surface-noise.js) and is linen.
// 'textile' is the house's one batch of all four: each part carries its cloth's number where a map would be read
// (uv).
export const CLOTH={textile:0,velvet:1,linen:2,cloth:2,knit:3,pile:4};
export const isCloth=kind=>kind in CLOTH;
// Its size to the eye decides, not the dots (owner's phone, 29 December: at three dots a point the carpet was a grid).
export const DOTS={value:1},clothDots=ratio=>Math.max(1,ratio/2);
export const TEXTILE=`
 vec2 on=bl.x>.5?vP.zy:bl.y>.5?vP.xz:vP.xy,sl=vec2(0.);
 vec3 a1=bl.x>.5?vec3(0.,0.,1.):vec3(1.,0.,0.),a2=bl.y>.5?vec3(0.,0.,1.):vec3(0.,1.,0.);
 float fw=length(fwidth(on))*uDots,face=abs(dot(normalize(vNormal),normalize(vViewPosition)));
 h=.0030;rough=.05;
 if(cloth<1.5){ // ribbed velvet: soft whole ribs with a dark furrow between; dark face-on, pale at the turn, stroked
  float turn=1.-face,hand=smoothstep(-.20,.20,n.a+n.r*.5),near=1.-smoothstep(.30,.65,fw/.048);
  float p=on.x/.048+n.r*.55,f=fract(p)-.5,rib=nzH(floor(p))-.5;
  v=-.14+.66*turn*turn+(hand-.5)*.26+near*(rib*.07+n.g*.10-.20*smoothstep(.22,.5,abs(f)));
  warm=(hand-.5)*.03-.03*turn;sl=near*vec2(-.62*f,0.);
 }else if(cloth<2.5){
   // linen: fine threads both ways; here and there one is thicker for a short way, never a whole line
  vec2 p=on/.041+n.rg*.55,c=floor(p),f=fract(p)-.5;float near=1.-smoothstep(.30,.65,fw/.041);
  float across=nzH(c.y*7.+floor(p.x/6.+nzH(c.y)*6.)*3.),down=nzH(c.x*11.+floor(p.y/5.+nzH(c.x+9.)*5.)*5.+40.);
  v=near*(.028*(cos(f.x*6.283)+cos(f.y*6.283))+.15*(smoothstep(.72,1.,across)+smoothstep(.76,1.,down))-.05)+n.a*.05;
  sl=near*-.15*sin(f*6.283);
 }else if(cloth<3.5){ // knit: columns of V stitches, dark between them, no shine
  vec2 p=on/vec2(.062,.050);p.x+=n.r*.12;float x=fract(p.x)-.5,leg=(abs(x)-.25)/.27;
  float y=fract(p.y-abs(x)*1.15)-.5,near=1.-smoothstep(.34,.70,fw/.050),d=leg*leg+y*y*3.4;
  v=near*(.12-.50*smoothstep(.25,1.15,d))+(nzH(floor(p.x)*7.+floor(p.y-abs(x)*1.15))-.5)*.08*near;
  sl=near*-.75*vec2(sign(x)*leg,1.5*y);
 }else{ // pile: rows of cut knots with a dark furrow between the rows, the whole stroked one way and the other
  vec2 p=on/vec2(.060,.080)+n.rg*.35;p.x+=.5*mod(floor(p.y),2.);vec2 f=fract(p)-.5;
  // Seen from very near (the sewing table) the oversized knots would be cobbles: they sink, and short hairs take over.
  float far=smoothstep(.0022,.0060,fw),near=(1.-smoothstep(.34,.70,fw/.068))*mix(.22,1.,far);
  float d=dot(f,f)*4.,hand=smoothstep(-.18,.18,n.a);
  v=(1.-far)*(nzH(dot(floor(on/vec2(.008,.026)),vec2(1.,91.)))-.5)*.16;
  v+=near*(.13-.34*smoothstep(.30,1.1,d)-.16*smoothstep(.30,.5,abs(f.y))+(nzH(floor(p.x)+13.*floor(p.y))-.5)*.24)
   +(hand-.5)*.20;
  sl=near*-1.7*f;
 }`;
