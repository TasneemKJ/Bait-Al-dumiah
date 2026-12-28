// How many different nights can "what the dolls heard" give? The visitor walks through the four rooms; each doll lies in one room and tells only which side she heard it on.
const R=['K','S','W','B'],pos={K:[0,0],S:[1,0],W:[0,1],B:[1,1]},next={K:['S'],S:['K','W'],W:['S','B'],B:['W']};
const side=(me,at)=>{const [a,b]=pos[me],[c,d]=pos[at];return a===c&&b===d?'here':b===d?'beside':a===c?(d>b?'above':'below'):null}; // a corner room is not heard
const routes=[];const go=r=>{if(r.length>=3)routes.push(r);if(r.length<5)for(const n of next[r.at(-1)])go([...r,n])};R.forEach(r=>go([r]));
const places=[];for(const a of R)for(const b of R)for(const c of R)if(new Set([a,b,c]).size===3)places.push([a,b,c]); // each doll in a room of her own
const hears=(me,route)=>route.map(x=>side(me,x)).filter(Boolean).join('>');
let nights=0,need3=0,need2=0,one=0,open=0;const kinds=new Set(),len={};
for(const p of places){const tell=routes.map(r=>p.map(m=>hears(m,r)));
 routes.forEach((r,i)=>{const ends=k=>new Set(routes.filter((_,j)=>k.every(d=>tell[j][d]===tell[i][d])).map(x=>x.at(-1))).size;
  if(ends([0,1,2])>1){open++;return}nights++;const single=[0,1,2].some(d=>ends([d])===1),pair=[[0,1],[0,2],[1,2]].some(k=>ends(k)===1);
  if(single)one++;else if(pair)need2++;else need3++;if(!single){kinds.add(p.join('')+tell[i].join('|'));len[r.length]=(len[r.length]??0)+1}})}
console.log({routes:routes.length,placements:places.length,all:routes.length*places.length,oneAnswer:nights,moreThanOneAnswer:open,oneDollIsEnough:one,needsTwo:need2,needsThree:need3,differentRiddles:kinds.size,byRooms:len});
// The same with sleep: each doll hears all, or only what came before she slept, or only what came after she woke (she says which).
{const cut={all:r=>r,early:r=>r.map((x,i)=>i<Math.ceil(r.length/2)?x:null),late:r=>r.map((x,i)=>i>=Math.ceil(r.length/2)?x:null)},M=Object.keys(cut);
 const say=(me,r,m)=>m+':'+cut[m](r).map(x=>x&&side(me,x)).filter(Boolean).join('>');let c={one:0,two:0,three:0,open:0};const kinds={two:new Set(),three:new Set()};
 for(const p of places)for(const a of M)for(const b of M)for(const d of M){const ms=[a,b,d],tell=routes.map(r=>p.map((m,i)=>say(m,r,ms[i])));
  routes.forEach((r,i)=>{const n=k=>new Set(routes.filter((_,j)=>k.every(q=>tell[j][q]===tell[i][q])).map(x=>x.at(-1))).size;
   if(n([0,1,2])>1)return c.open++;const k=[0,1,2].some(q=>n([q])===1)?'one':[[0,1],[0,2],[1,2]].some(q=>n(q)===1)?'two':'three';c[k]++;kinds[k]?.add(p.join('')+tell[i].join('|'))})}
 console.log('with sleep',c,'different riddles: two dolls',kinds.two.size,'all three dolls',kinds.three.size)}
