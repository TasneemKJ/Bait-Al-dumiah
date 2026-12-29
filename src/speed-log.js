// How fast the pictures came in the last ten seconds of play, for the line in Settings (owner, 29 December 2026: a
// phone is measured where it is slow, not guessed at from here). Milliseconds in; nothing is kept or sent.
const SPAN=10000,FEWEST=60,PUT_AWAY=1000;
export function createSpeedLog(){
 const frames=[];let sum=0;
 return {
  clear(){frames.length=0;sum=0},
  // `work`: how much of the time this page's own code took; the rest is the graphics chip, or waiting for the screen.
  add(ms,work){if(!(ms>0&&ms<PUT_AWAY))return;
   frames.push([ms,work]);sum+=ms;while(sum-frames[0][0]>=SPAN)sum-=frames.shift()[0]},
  read(){if(frames.length<FEWEST)return null;
   const by=frames.map(f=>f[0]).sort((a,b)=>a-b),at=share=>Math.round(by[Math.floor((by.length-1)*share)]);
   return {fps:Math.round(1000*frames.length/sum),typical:at(.5),slow:at(.95),
    work:Math.round(frames.reduce((all,f)=>all+f[1],0)/frames.length)}},
 };
}
