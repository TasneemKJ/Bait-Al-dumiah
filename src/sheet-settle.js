/* 2026-12-10 Antigravity animation audit: the sheet popped open in one frame.
   It rises on a phone and settles on a wide screen; still under reduced motion. */
const still=()=>document.body.classList.contains('reduced-motion')
 ||matchMedia('(prefers-reduced-motion: reduce)').matches;
const RISE=[{transform:'translateY(40%)',opacity:.4},{transform:'none',opacity:1}];
const SETTLE=[{transform:'translateY(10px) scale(.985)',opacity:0},{transform:'none',opacity:1}];
export function settleIn(d){
 d.showModal();
 if(still()||!d.animate)return;
 const phone=matchMedia('(max-width:680px)').matches;
 d.animate(phone?RISE:SETTLE,{duration:phone?280:250,
  easing:phone?'cubic-bezier(.22,1,.36,1)':'cubic-bezier(.16,1,.3,1)'});
}
