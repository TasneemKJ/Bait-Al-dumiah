// Night 2 "one of them dreamed it": two lines true, one false. Night 3: things out of place make a chain.
const R=['kitchen','parlor','studio','bedroom'],adj={kitchen:['parlor','studio'],parlor:['kitchen','bedroom'],studio:['kitchen','bedroom'],bedroom:['parlor','studio']};
const home={lina:'kitchen',noor:'bedroom',sami:'studio'};
const rel={kitchen:{here:'kitchen',beside:'parlor',above:'studio'},studio:{here:'studio',beside:'bedroom',below:'kitchen'},bedroom:{here:'bedroom',beside:'studio',below:'parlor'}};
const routes=[];for(const a of R)for(const b of adj[a])for(const c of adj[b])routes.push([a,b,c]);
const lines=d=>[0,1,2].flatMap(t=>[1,0].flatMap(y=>Object.entries(rel[home[d]]).map(([w,r])=>({d,t,y,w,r}))));
const holds=(l,x)=>(x[l.t]===l.r)===!!l.y;
let all=0,fair=[],trust=0;
for(const a of lines('lina'))for(const b of lines('noor'))for(const c of lines('sami')){
 
 all++;const L=[a,b,c];
 if(routes.some(x=>L.every(l=>holds(l,x))))continue; // all three fit: nobody seems to have dreamed
 const worlds=[];for(const x of routes){const no=L.filter(l=>!holds(l,x));if(no.length===1)worlds.push([no[0].d,x])}
 if(!worlds.length)continue;const ends=new Set(worlds.map(w=>w[1][2])),who=new Set(worlds.map(w=>w[0]));
 if(ends.size!==1)continue;const end=[...ends][0],last=L.find(l=>l.t===2&&l.y&&l.r===end);
 const direct=Boolean(last);
 fair.push({L,end,who:[...who],n:worlds.length,direct,pos:L.filter(l=>l.y).length});
}
console.log('sets',all,'one end',fair.length,'and one dreamer',fair.filter(f=>f.who.length===1).length,'twelve line does not say it',fair.filter(f=>!f.direct&&f.who.length===1).length);
const say=l=>`${l.d} ${10+l.t} ${l.y?'steps':'no steps'} ${l.w}`;
for(const f of fair.filter(f=>!f.direct&&f.who.length===1).sort((a,b)=>b.pos-a.pos||a.n-b.n).slice(0,24))console.log(f.pos,f.n,f.end,'| dreamer',f.who[0],'|',f.L.sort((a,b)=>a.t-b.t).map(say).join(' ; '));
const ends={};for(const f of fair.filter(f=>!f.direct&&f.who.length===1))ends[f.end]=(ends[f.end]||0)+1;console.log(ends);
const chains=[];const go=p=>{if(p.length>=3)chains.push(p);for(const n of adj[p.at(-1)])if(!p.includes(n))go([...p,n])};R.forEach(r=>go([r]));
console.log('chains',chains.length,'of 2 moves',chains.filter(c=>c.length===3).length,'of 3',chains.filter(c=>c.length===4).length,'with places',chains.reduce((s,c)=>s+3**(c.length-1),0));
console.log('--- two dolls claim twelve in two rooms, the third settles it');
const duel=fair.filter(f=>f.who.length===1).filter(f=>{const y=f.L.filter(l=>l.t===2&&l.y);return y.length===2&&y[0].r!==y[1].r});
const byEleven=duel.filter(f=>f.L.some(l=>l.t<2));console.log('all',duel.length,'settled by an earlier hour',byEleven.length);
for(const f of byEleven)console.log(f.end,'| dreamer',f.who[0],'|',f.L.sort((a,b)=>a.t-b.t).map(say).join(' ; '));
