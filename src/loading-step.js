// The loading card (index.html, src/loading.css): the house in the evening, a lamp for each piece of the work.
//   kitchen: the game and the dolls are read · sitting room: the house is built · embroidery room: its shaders
//   are built · moon bedroom: each surface is drawn once. The room in hand glows; a room that is done stays lit.
export function loadingStep(n){
 const card=document.querySelector('#loading');if(card&&n>Number(card.dataset?.step??0))card.dataset.step=String(n);
}
// Building the house holds the page for a second, on a phone for several. What the browser has been given before that
// goes on by itself, so the card must be on the screen first: its pictures read, then two frames. Never longer than
// this.
export const LONGEST=600;
export function painted({frame=requestAnimationFrame,pictures=document.querySelectorAll('#loading img'),
  longest=LONGEST}={}){
 return new Promise(done=>{
  const late=setTimeout(done,longest);
  Promise.allSettled([...pictures].map(p=>p.decode())).then(()=>frame(()=>frame(()=>{clearTimeout(late);done()})));
 });
}
