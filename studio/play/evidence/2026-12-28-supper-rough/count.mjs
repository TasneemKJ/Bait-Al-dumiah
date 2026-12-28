// Counts the answers of the rough chapter "Supper was called": who stood in which room when supper was called.
// K kitchen, P sitting room (down); S sewing room over K, B bedroom over P (up). M is the fourth one; c the room of the count.
const R=['K','P','S','B'],above={K:'S',P:'B'},beside={K:'P',P:'K',S:'B',B:'S'},who=['lina','noor','sami','M'];
const all=[];for(const a of R)for(const b of R)for(const c of R)for(const d of R)if(new Set([a,b,c,d]).size===4)all.push({lina:a,noor:b,sami:c,M:d});
const F={
 chalk:(w,c)=>c==='P',              // ten strokes low on the sitting room's wall
 lina:(w,c)=>above[c]===w.lina,     // "The counting came up through my floor."
 noor:(w,c)=>beside[w.lina]===w.noor, // "I could hear Lina laughing through the wall."
 sami:(w,c)=>w.sami===c};           // "My eyes were shut. I got to ten, and then supper was called."
const fit=use=>{const out=new Set();for(const w of all)for(const c of R)if(who.some(x=>w[x]===c)&&use.every(k=>F[k](w,c)))out.add(`${w.lina}${w.noor}${w.sami}`);return [...out]};
const names=Object.keys(F);console.log('all four clues',fit(names),'of',all.length,'ways to stand alone in a room');
for(const k of names)console.log('without',k,fit(names.filter(x=>x!==k)).join(' '));
