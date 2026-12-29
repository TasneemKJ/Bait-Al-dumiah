// Coins on paper. 1: every order of buying in the rough kitchen, does any leave a player stuck? 2: thirty days of a whole house, with ASSUMED prices.
// Usage: node studio/rough/empty-house/coins.mjs
const PRICE={oven:18,pot:10,set:32},START=30,WARM=10,TILES=20;let ways=0,stuck=0;
(function go(own,coins,warm,tiles){let moved=false;const next=(...a)=>{moved=true;go(...a)};
 for(const id of Object.keys(PRICE))if(!own.includes(id)&&coins>=PRICE[id])next([...own,id],coins-PRICE[id],warm,tiles);
 if(own.includes('oven')&&!warm)next(own,coins+WARM,true,tiles);if(warm&&!tiles)next(own,coins+TILES,warm,true);
 if(!moved){ways++;if(own.length<3){stuck++;console.log('STUCK',own,coins)}}})([],START,false,false);
console.log(`rough kitchen: ${ways} ways through, ${stuck} stuck`);
// The whole house, assumed: each further room is opened, furnished with six things, then its doll moves in.
const list=[['sitting room',40],...[14,18,22,24,28,34].map((p,i)=>['sitting '+(i+1),p]),['second doll',60],['workroom',60],...[16,20,24,28,32,40].map((p,i)=>['work '+(i+1),p]),['third doll',80],
 ['bedroom',80],...[18,22,26,32,38,44].map((p,i)=>['bed '+(i+1),p])];
const total=list.reduce((a,b)=>a+b[1],0);console.log(`the rest of the house costs ${total} coins, ${list.length} purchases`);
for(const [name,sessions,puzzles] of [['one short visit a day',1,.5],['two visits a day',2,.5],['one long evening a day',1,2]]){let coins=20,i=0,dolls=1,done=0,dry=0,worst=0,firstDay=0;const at={};
 for(let day=1;day<=30&&i<list.length;day++)for(let s=0;s<sessions;s++){coins+=10+dolls*6+puzzles*20;let bought=0;
  while(i<list.length&&coins>=list[i][1]){coins-=list[i][1];if(/doll/.test(list[i][0]))dolls++;if(/room|doll/.test(list[i][0]))at[list[i][0]]=day;i++;bought++}
  dry=bought?0:dry+1;worst=Math.max(worst,dry);if(i>=list.length)done=day}
 console.log(`${name}: ${i} of ${list.length} bought, ${done?'complete on day '+done:'not complete in 30 days'}; most visits in a row with nothing to buy: ${worst}; `+Object.entries(at).map(([k,v])=>k+' day '+v).join(', '))}
