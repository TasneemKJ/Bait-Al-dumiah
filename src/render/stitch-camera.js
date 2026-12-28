import {ROOMS,STITCH_TABLE} from '../content.js';

// Match the compact work strip while keeping the complete lifted grip and
// supported board visible, including the shortest landscape phone viewport.
// The bear's seam is seen nearer than the whole board: on a phone it was 115 points long, and a tailor could not follow
// it (blind play, 2026-12-28). Only the hoop and the red spool, set beside it, are in the picture.
export const MEND_VIEW=Object.freeze({width:1.24,x:.10,spool:[.50,0,.39]});
export function stitchFraming(width,height,mend=false){
 const w=Number.isFinite(width)&&width>0?Math.max(320,width):390,
   h=Number.isFinite(height)&&height>0?Math.max(320,height):844;
 const short=h<560&&w>h,phone=!short&&w<700;
 const top=short?(h<=340?60:68):phone?90:72,bottom=short?(h<=340?92:112):phone?176:132;
 const aspect=w/h,usable=Math.max(140,h-top-bottom),
   span=Math.max((mend?MEND_VIEW.width:1.85)/aspect,1.32*h/usable),zoom=1.8;
 const upY=14/Math.hypot(12,14),offset=((top+usable/2)/h-.5)*span/upY;
 const room=ROOMS.find(r=>r.id===STITCH_TABLE.room);
 return {height:span*zoom,zoom,aspect,eyeOffset:[0,12,14],target:[room.x+STITCH_TABLE.x+(mend?MEND_VIEW.x:0),
   room.y+.26+STITCH_TABLE.y+.26+offset,STITCH_TABLE.z],safeArea:{top,bottom}};
}
