// News (a milestone, a new key) waits while the player looks close or searches for a thing at night, and is dropped
// once it is no longer true: a line about the evening came in the morning (two of two players, 2026-12-29).
import * as sim from './simulation.js';

// The house's news stands back while a thing is carried, and this long after the story has turned: three messages came
// at once as the music cabinet opened, and the new question went unread (blind play, 2026-12-28).
export const TURN=20;
const storyTurns=s=>{const {held,index,step}=sim.storyStatus(s);
 return Boolean(held)||index+step>0&&s.elapsed-s.story.lastActionAt<TURN};

export const stillWaits=app=>()=>sim.visitorWaiting(app.state);
export function createNews(app,say){
 const news=new Map(),searching=s=>sim.isNight(s)&&Boolean(sim.missing(s));
 const sameDay=night=>{const {day}=app.state;return()=>app.state.day===day&&sim.isNight(app.state)===night};
 const holds=m=>news.get(m)?.()!==false;
 app.dueNotice=()=>app.storyUI?.selected||app.ui?.placement||storyTurns(app.state)||searching(app.state)?
  app.notices.findIndex(m=>!news.has(m)):app.notices.length?0:-1;
 app.tellNews=(message,still=()=>true)=>{news.set(message,still);say(message)};
 return {tonight:()=>sameDay(true),today:()=>sameDay(false),told:m=>news.delete(m),
  dropStale(){for(const m of app.notices.filter(m=>!holds(m))){
   news.delete(m);app.notices.splice(app.notices.indexOf(m),1)}},
  stillDay:()=>!sim.houseWaits(app.state)&&!sim.isNight(app.state)};
}
