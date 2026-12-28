// Sorts the measured pairs: a depth fight (two paints share a plane) and a fault (parts of different things cross by more
// than a centimetre). A seen crossing on the JOINTS list is made that way on purpose, and is not a fault.
export const DEPTH_FIGHT_MIN=0;      // any seen fight between different paints is a fault
export const CROSS_MIN=0.01;         // the thinnest-axis overlap, in house units, that counts as crossing
const thing=m=>String(m).split(':').slice(0,2).join(':');   // file:line, the code that made the part
export function jointed(a,b,joints){const ka=thing(a),kb=thing(b);
 return joints.some(j=>(j.a===ka&&j.b===kb)||(j.a===kb&&j.b===ka))}
export function classify(rows,fights,joints){
 const depthFights=fights.filter(f=>f.seen&&!f.same);
 const faults=rows.filter(r=>r.seen&&r.over>CROSS_MIN&&thing(r.a)!==thing(r.b)&&!jointed(r.a,r.b,joints));
 return {depthFights,faults:faults.sort((x,y)=>y.over-x.over)};
}
