// Sorts the measured pairs. A depth fight: two paints share one plane. A crossing: parts made by different lines of code
// share more than a centimetre. Counted by pair of files, so an edit that only moves lines changes nothing.
export const CROSS_MIN=0.01; // the thinnest-axis overlap, in house units, that counts as crossing
const line=m=>String(m).split(':').slice(0,2).join(':'),file=m=>String(m).split(':')[0];
export function classify(rows,fights){
 return {depthFights:fights.filter(f=>f.seen&&!f.same),
  crossings:rows.filter(r=>r.seen&&r.over>CROSS_MIN&&line(r.a)!==line(r.b)).sort((x,y)=>y.over-x.over)};
}
export function byFiles(crossings){const out={};
 for(const r of crossings){const k=[file(r.a),file(r.b)].sort().join(' | ');out[k]=(out[k]??0)+1}return out}
// Groups of parts whose boxes come within `gap` of each other; every group but the largest touches nothing of the house.
export function alone(items,gap=.004){const p=items.map((_,i)=>i),root=i=>{while(p[i]!==i)i=p[i]=p[p[i]];return i};
 for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const a=items[i].box,b=items[j].box;
  if([0,1,2].every(k=>a.a[k]-gap<=b.b[k]&&b.a[k]-gap<=a.b[k]))p[root(i)]=root(j)}
 const sets=new Map();items.forEach((x,i)=>{const r=root(i);sets.set(r,[...(sets.get(r)??[]),x])});
 const count={};for(const s of [...sets.values()].sort((a,b)=>b.length-a.length).slice(1)){const k=file(s[0].made);count[k]=(count[k]??0)+1}
 return count}
