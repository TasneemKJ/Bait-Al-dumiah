// The visitor changes rooms at every bell (ten, eleven, twelve), always to a room beside, above or below; at twelve it hides the thing.
// Each doll was awake for one bell. She says where she heard it, or one side that was quiet, or that she heard nothing at all.
const R=['K','P','W','B'],pos={K:[0,0],P:[1,0],W:[0,1],B:[1,1]},home={lina:'K',noor:'B',sami:'W'},D=Object.keys(home);
const dir=(a,b)=>{const [x,y]=pos[a],[u,v]=pos[b];return a===b?'here':y===v?'beside':x===u?(v>y?'above':'below'):null};
const near=a=>R.filter(b=>['beside','above','below'].includes(dir(a,b)));
const walks=R.flatMap(a=>near(a).flatMap(b=>near(b).map(c=>[a,b,c])));
// every sentence a doll can say: [bell 0..2, kind, direction] and whether it is true of a walk
const says=d=>[0,1,2].flatMap(t=>[...R.filter(r=>dir(home[d],r)).flatMap(r=>[[t,'heard',dir(home[d],r)],[t,'quiet',dir(home[d],r)]]),[t,'nothing','']]);
const true_=(d,[t,k,x],w)=>{const h=dir(home[d],w[t]);return k==='heard'?h===x:k==='nothing'?h===null:h!==x};
const ends=(q)=>new Set(walks.filter(w=>q.every(([d,s])=>true_(d,s,w))).map(w=>w[2]));
const T={two:[],three:[]};let all=0;
for(const l of says('lina'))for(const n of says('noor'))for(const m of says('sami')){const q=[['lina',l],['noor',n],['sami',m]];if(!walks.some(w=>q.every(([d,s])=>true_(d,s,w))))continue;all++;
 const e=ends(q);if(e.size!==1)continue;if(q.some(x=>ends([x]).size===1))continue;
 const pair=[[0,1],[0,2],[1,2]].some(k=>ends(k.map(i=>q[i])).size===1);T[pair?'two':'three'].push({q,end:[...e][0]})}
const bells=x=>new Set(x.q.map(([,s])=>s[0])).size;
console.log({walks:walks.length,sayable:all,twoDolls:T.two.length,allThree:T.three.length});
for(const k of ['two','three']){const c={},b={};T[k].forEach(x=>{c[x.end]=(c[x.end]??0)+1;b[bells(x)]=(b[bells(x)]??0)+1});console.log(k,'by answer',c,'by how many bells are spoken of',b);
 const f={};T[k].forEach(x=>{const y=x.q.map(([,s])=>s[1]).sort().join('+');f[y]=(f[y]??0)+1});console.log('  kinds',f)}
const word={here:'in here',beside:'beside me',above:'over my head',below:'under my floor'},B=['Ten','Eleven','Twelve'];
const say=([d,[t,k,x]])=>`${d}: ${B[t]}. ${k==='heard'?word[x]:k==='quiet'?'Nothing '+word[x]:'I heard nothing'}`;
const three=T.three.filter(x=>bells(x)===3||bells(x)===2);
for(const x of [...T.two.filter(x=>bells(x)>=2&&x.q.filter(([,s])=>s[1]==='heard').length===2).filter((_,i)=>i%37===0).slice(0,6),...three.filter((_,i)=>i%Math.ceil(three.length/8)===0)])console.log(x.end,'|',x.q.map(say).join(' | '));
// does "take the latest thing anybody heard" already win? and "the room two dolls name"?
const at=(d,x)=>R.find(r=>dir(home[d],r)===x);let late=0,n=0,maj=0;for(const x of [...T.two,...T.three]){n++;const h=x.q.filter(([,s])=>s[1]==='heard').sort((a,b)=>b[1][0]-a[1][0]);if(h.length&&at(h[0][0],h[0][1][2])===x.end)late++;const g=h.map(([d,s])=>at(d,s[2]));if(g.some((r,i)=>g.indexOf(r)!==i&&r===x.end))maj++}
console.log({riddles:n,shortcutLatestWins:late,shortcutTwoAgreeWins:maj});
