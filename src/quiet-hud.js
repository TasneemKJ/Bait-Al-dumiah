// The quiet house (UI bible §2b): at rest the screen holds the house, one folded paper, one key and the bell.
// This keeps the time: when the paper opens by itself, when it folds, and when the counters are worth showing.
// Pure, clock in seconds; src/ui.js applies it to the page.
export const PAPER=Object.freeze({min:5,max:11,idle:25,hush:3.5});
export const COUNTERS=5,ASKED=1.5;
export const readSeconds=text=>Math.min(PAPER.max,PAPER.min+(text?.length??0)*.05);
export function createQuiet(){
 let copy=null,open=true,byHand=false,openedAt=0,touchedAt=0,reminded=null,seen=null;
 let countersUntil=-Infinity,last=0,held=false,read=false,opening=false,askedAt=-Infinity,behind=null;
 const show=(now,hand)=>{open=true;read=false;byHand=hand;openedAt=now};
 return {
  touch(now){touchedAt=askedAt=now},
  // The player opens or folds the paper.
  set(now,on){touchedAt=now;if(on)show(now,true);else{open=false;byHand=false}},
  // A touch on the house puts the paper away, once it has been up long enough to be seen. The first goal stays: Play
  // and Skip are touches too, and it was gone before the house was ever seen (blind play, 2026-12-27).
  away(now){touchedAt=now;if(open&&!opening&&(byHand||now-openedAt>=PAPER.hush)){open=false;byHand=false}},
  // The paper is speaking by itself: news waits until it is read. An answer to a touch takes its place at once.
  speaking:()=>open&&!byHand&&!held&&!read,
  hush(){if(open&&!byHand&&!opening&&!read)open=false},
  // It says its words once more by itself, when an answer that stood before them has been read.
  tell(now){show(now,false)},
  tick(now,{text,counters,first=false,busy=false}){
   if(busy)openedAt+=Math.max(0,now-last);last=now;held=first||busy;opening=first;
   // Words the player asked for stay until they turn to the house: a help folded itself under the finger that was
   // about to press «show me the place» (two of three players, 2026-12-24).
   // Words that came while a close look or a table covered them are shown when it is gone: the touch that closed the
   // look folded a line nobody had seen (blind play, 2026-12-28).
   if(text!==copy){copy=text;show(now,now-askedAt<ASKED);reminded=null;behind=busy?{hand:byHand}:null}
   else if(behind&&!busy){show(now,behind.hand);behind=null}
   // Read, it stays where it is: folding by itself, it left from under the finger of two of two beginners, who
   // touched the house behind it (2026-12-29). The house folds it.
   else if(open&&!byHand&&!first&&!busy&&now-openedAt>readSeconds(copy))read=true;
   if(!open&&!busy&&reminded!==copy&&now-touchedAt>PAPER.idle){reminded=copy;show(now,false)}
   if(counters!==seen){if(seen!==null)countersUntil=now+COUNTERS;seen=counters}
   return {paper:open,counters:now<countersUntil};
  },
 };
}
