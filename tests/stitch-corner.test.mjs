import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/simulation.js';
// 2026-12-08, four blind runs stalled the seam at about half: an edge completed only when the needle entered a
// 0.04 disk round its corner (about 3 px on a phone), so a hand passing a few px wide of a corner froze the seam there
// for good. A hand that misses each corner by 0.06 (about 5 px) or stops short of it must still finish every section.
const active=s=>s.activities.active;
function hand(miss,over){
 const s=sim.createState();sim.beginActivity(s,'stitch');const secs=sim.stitchStatus(s).sections;
 const go=(x,y)=>{sim.controlStitch(s,{x,y,pressed:true});
  for(let k=0;k<60&&Math.hypot(active(s).needle.x-x,active(s).needle.y-y)>1e-6;k++)sim.step(s,.05)};
 for(const sec of secs)for(let i=1;i<sec.length;i++){
  const [ax,ay]=sec[i-1],[bx,by]=sec[i],len=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,nx=-uy,ny=ux;
  for(const f of [.25,.5,.75])go(ax+(bx-ax)*f+nx*.06*(f===.5?-1:1),ay+(by-ay)*f+ny*.06*(f===.5?-1:1));
  go(bx+nx*miss+ux*over,by+ny*miss+uy*over);
 }
 return {a:active(s),n:secs.length};
}
for(const [miss,over] of [[.06,0],[-.06,0],[0,-.06],[.04,.04]])test(`a hand that misses each corner (${miss}, ${over}) still finishes the seam`,()=>{
 const {a,n}=hand(miss,over);assert.equal(a.loose,false);assert.equal(a.section,n,`seam stopped in section ${a.section} at ${a.distance.toFixed(3)}`);
});
