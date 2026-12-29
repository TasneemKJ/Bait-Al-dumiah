// The first deeds of the game are touches on the house: a doll, then a room. Four of four beginners had learned to
// press the paper's button instead, and two never tried the house itself (2026-12-29). The button comes back by itself.
import * as sim from './simulation.js';

export const LESSON_SECONDS=15,WAVE_SECONDS=6;
export const firstTea=s=>!s.cares&&s.day===1&&sim.wishFor(s,'lina')==='tea';
const lessonAge=s=>s.elapsed-(s.hints?.lessonAt??0);
// Whom the paper asks for: Lina in the kitchen the game opens in, then Noor once the whole house is seen; else nobody.
export function touchLesson(s,room=''){
 if(lessonAge(s)>=LESSON_SECONDS)return null;
 if(firstTea(s))return !room||room==='kitchen'?'lina':null;
 return !room&&s.day===1&&s.hints?.lesson==='house'?sim.opening(s):null;
}
// Its words follow what is asked or wished; the step under them stays the same, for a keyboard and VoiceOver.
export function withLesson(s,t,step,room){
 const lesson=touchLesson(s,room);if(!lesson)return step;
 return {...step,lesson,copy:step.copy+' '+t(lesson==='noor'?'lessonNoor':room?'lessonDoll':'lessonRoom')};
}
// In the kitchen the time to find her begins again.
export function enterLesson(s,room){if(room==='kitchen'&&touchLesson(s)==='lina')s.hints.lessonAt=s.elapsed}
// The second part begins when the whole house is first seen after the tea. Untouched for a while, she waves, once.
export function createLessonWave(app){
 let waved=null;
 return {tick(){const s=app.state,{focusRoom='',focusDoll=''}=app.host.dataset;
  if(app.ui.panel||s.paused||app.physicalActivity())return;
  if(s.hints&&s.hints.lesson!=='house'&&!focusRoom&&!focusDoll&&sim.opening(s))
   Object.assign(s.hints,{lesson:'house',lessonAt:s.elapsed});
  const doll=touchLesson(s,focusRoom);if(!doll||lessonAge(s)<WAVE_SECONDS)return;
  const part=doll+(s.hints?.lessonAt??0);if(waved!==part){waved=part;app.world?.greet?.(doll)}}};
}
