// The midnight visitor's mischief. Each night (one a game day, never on a hurried one) the little visitor
// borrows one small thing that belongs to a doll and hides it somewhere in the house. Touching the right
// place before dawn (the next nightfall after a hurried dawn) brings it home and its owner brightens (closeness
// and comfort, never buttons). Missed, its owner loses comfort, is quiet for a day and the house gets a short
// elegy; the thing itself comes back the dawn after, so nothing is ever lost for good.
// The first night is taught in the owner's room with a glint. From the second night two signs name the place, and only
// together: its footprints cross the floor of the room it hid in, and the slate by the empty place says high,
// middle or low.
import {emit,growBond,checkMilestones,storyStatus} from './sim-core.js';
import {isNight,boxNight} from './sim-queries.js';
import {clamp,integer,fail} from './sim-util.js';
import {DOLLS,MISCHIEF_ITEMS,MISCHIEF_SPOTS,MISCHIEF_GRACE,MISCHIEF_LOG,WISH_REFRESH_SECONDS} from './content.js';

// Elegies per thing (copy keys `elegy-<item>-<n>` in locale-mischief.js); a thing lost again gets the next one.
export const ELEGIES=Object.freeze({teaspoon:2,strainer:1,thimble:2,'blue-button':2,spool:1,ribbon:2,hairpin:1,bell:1});
export const FIRST_VISIT_SECONDS=8,DUSK_WARN=100,HANDS_WAIT=40;
// Home by dawn (2026-12-09, kit PRESSURE: blind players never saw a loss, which came a day later). A night lived
// for NIGHT_LIVED seconds with the thing still away ends at dawn with its loss; DAWN_WARN says so on the scene
// first. A hurried dawn keeps the old deadline (the next nightfall), so the light control still loses nothing.
// Rummaging is heard: one wrong place is allowed and the next one loses the thing. Worked out over the twelve places: a
// reader of both signs always finds it, the room alone 67%, the mark alone 50%, blind 17% (2026-12-22, round 2).
export const NIGHT_LIVED=60,DAWN_WARN=215,LOST_COMFORT=25;
export const STIRS=Object.freeze({first:1,signs:1});
export const FOUND_BOND=4,FOUND_COMFORT=10,QUIET_NEED=.75,QUIET_BOND=.5;
const ORDER=['lina','noor','sami'];
export const itemDef=id=>MISCHIEF_ITEMS.find(i=>i.id===id)??null;
export const spotDef=id=>MISCHIEF_SPOTS.find(p=>p.id===id)??null;
// A story object that doubles as a hiding place ('prop:moon-bed' -> the quilt).
// A touch on a nook: search it when the borrowed thing hides there; a nook that is also a story thing (the kettle
// the opening line names) otherwise opens that thing, so the touch is never only dust (four blind runs, 2026-12).
// Sami's spools lie over half of his thread board: while a thing is missing they are searched (`searchedFirst`).
export function nookTouch(s,spotId){
 const spot=spotDef(spotId);if(!spot)return null;
 const seeking=spot.searchedFirst&&s.mischief?.item;
 // With nothing missing the basket is a basket: the search lay over it, and a touch gave a breath of dust (2026-12-28).
 if(spot.thing&&!s.mischief?.item)return {thing:spot.thing};
 return spot.opens&&!seeking&&s.mischief?.spot!==spot.id?{object:'prop:'+spot.opens}:{search:spot.id};
}
export const spotForObject=key=>MISCHIEF_SPOTS.find(p=>'prop:'+(p.prop??p.behind)===key)??null;
export const freshMischief=()=>({nights:0,warnedDay:0,dawnWarned:0,due:false,stirs:0,
 item:'',spot:'',lastSpot:'',takenDay:0,takenAt:0,lastDay:0,losses:0,
  lost:Object.fromEntries(MISCHIEF_ITEMS.map(i=>[i.id,0])),gone:'',goneDay:0,
  quiet:Object.fromEntries(DOLLS.map(d=>[d.id,0])),log:[]});

// The game's own deterministic scramble (the audio noise LCG), seeded by the night, never a random source.
function scramble(a,b){let x=(Math.imul(a+1,1664525)+Math.imul(b+7,22695477)+1013904223)>>>0;
 x=(Math.imul(x^(x>>>15),2246822519)+3266489917)>>>0;return (x^(x>>>13))>>>0}
// The first night is taught: its steps end at the stove, so the oven under the kettle is no wrong guess: it only
// answers that the thing is close (2026-12-24: a player followed the steps, touched it and lost the spoon for it).
// It does not find the spoon either: then blind tapping would win too often (tools/pressure-probe.mjs).
const atTheStove=(m,spot)=>scopeFor(m.nights)==='first'&&m.spot==='kettle'&&spot.id==='oven';
// The first night is taught; every later one is read from its two signs.
export const scopeFor=n=>n<=1?'first':'signs';
function pickItem(s,n){
 if(n<=1)return 'teaspoon';
 const doll=ORDER[(n-1)%ORDER.length],last=s.mischief.log.at(-1)?.item;
 const own=MISCHIEF_ITEMS.filter(i=>i.doll===doll&&i.id!==last);
 return own[scramble(n,s.day)%own.length].id;
}
function pickSpot(s,n){
 if(scopeFor(n)==='first')return 'kettle';
 // Never where it hid last: a player found it by touching last night's place again (2026-12-29).
 const at=scramble(n*3,s.day+11)%MISCHIEF_SPOTS.length,spot=MISCHIEF_SPOTS[at].id;
 return spot===s.mischief.lastSpot?MISCHIEF_SPOTS[(at+5)%MISCHIEF_SPOTS.length].id:spot;
}
export function missing(s){const m=s.mischief;if(!m?.item)return null;const item=itemDef(m.item),spot=spotDef(m.spot);
 return {item:item.id,doll:item.doll,home:item.room,spot:spot.id,room:spot.room,mark:spot.mark,night:m.nights,
   scope:scopeFor(m.nights),glint:scopeFor(m.nights)==='first'}}
// What the slate in `room` shows: tonight's mark, or nothing (the first night is taught by its glint).
export const slateMark=(s,room)=>{const m=missing(s);return m&&!m.glint&&m.home===room?m.mark:null};
// Missed tonight: its place stays empty until dawn, then the visitor quietly puts it back.
export const goneItem=s=>s.mischief?.gone&&s.mischief.goneDay===s.day?s.mischief.gone:null;
export const quietDoll=(s,id)=>(s.mischief?.quiet?.[id]??0)>=s.day;
function record(s,entry){s.mischief.log.push(entry);if(s.mischief.log.length>MISCHIEF_LOG)s.mischief.log.shift()}
function take(s){
 const m=s.mischief,n=Math.min(9999,m.nights+1),item=pickItem(s,n),spot=pickSpot(s,n);
 Object.assign(m,{nights:n,item,spot,lastSpot:spot,takenDay:s.day,takenAt:s.elapsed,lastDay:s.day,due:false,stirs:0});
 emit(s,{type:'mischief-take',...missing(s)});
}
// why: 'night' (the old next-nightfall deadline), 'dawn' (home by dawn), 'stirred' (heard in the wrong rooms).
// A dawn loss falls on the new day, so that very day is the quiet one; the others quiet the day after.
function lose(s,why='night'){
 // Each thing's own losses choose its elegy: its first loss gets its first line, a second loss the next.
 const m=s.mischief,item=itemDef(m.item),elegy=m.lost[item.id]%ELEGIES[item.id];
 m.losses=Math.min(9999,m.losses+1);m.lost[item.id]=Math.min(9999,m.lost[item.id]+1);
 m.quiet[item.doll]=why==='dawn'?s.day:s.day+1;m.gone=item.id;m.goneDay=s.day;
 const d=s.dolls.find(x=>x.id===item.doll);if(d)d.comfort=clamp(d.comfort-LOST_COMFORT);
 record(s,{item:item.id,day:s.day,found:false,elegy});
 // No new mischief on a night that has just cost something (a dawn loss leaves the coming night its visitor).
 Object.assign(m,{item:'',spot:'',lastDay:why==='dawn'?m.lastDay:s.day,due:false,stirs:0});
 emit(s,{type:'mischief-lost',item:item.id,doll:item.doll,elegy,why});
}
// A lived-in day (the wish rule): hurrying dawn or dusk with the light control never takes or loses anything.
const lived=s=>s.dayTime>=WISH_REFRESH_SECONDS;
// Called at every dawn (natural or hurried): a thing still away after a lived night is due.
export function dawnMischief(s){const m=s.mischief;
 if(m?.item&&s.elapsed-m.takenAt>=NIGHT_LIVED&&s.day>m.takenDay)m.due=true}
export function stepMischief(s){
 const m=s.mischief;if(!m||s.activities.active)return;
 // Lost at dawn, after the ritual or sheet that held the moment (a panel never hides the loss).
 if(m.due&&m.item&&!isNight(s)){lose(s,'dawn');return}
 // The sky pales with the thing still away: said once, at its owner, before the dawn takes it.
 if(isNight(s)&&m.item&&m.takenDay===s.day&&s.clock>=DAWN_WARN&&m.dawnWarned!==s.day&&
  s.elapsed-m.takenAt+(240-s.clock)>=NIGHT_LIVED){m.dawnWarned=s.day;
  emit(s,{type:'mischief-dawn',item:m.item,doll:itemDef(m.item).doll})}
 // Dusk with the thing still away says so once (3 of 3 blind players, 2026-12-09: the deadline was never felt).
 if(!isNight(s)){if(m.item&&s.day>m.takenDay&&lived(s)&&s.clock>=DUSK_WARN&&m.warnedDay!==s.day){
  m.warnedDay=s.day;
  emit(s,{type:'mischief-dusk',item:m.item,doll:itemDef(m.item).doll})}return}
 if(m.item){if(lived(s)&&s.day>m.takenDay&&s.elapsed-m.takenAt>=MISCHIEF_GRACE)lose(s);return}
 // A visit does not wait for a lived day: a new player presses for night at once (2026-12-08: after a found
 // teaspoon a hurried night 2 took nothing, so night 2 was night 1 again). Losing still waits for one.
 // It lets full hands finish first, for a while (2026-12-24: the night's paper replaced the puzzle a player was in the
 // middle of). Not all night: most story steps leave something in the hand, and the visitor would never come.
 const handsFull=storyStatus(s).held&&s.clock<120+HANDS_WAIT;
 if(m.lastDay!==s.day&&!boxNight(s)&&s.dayTime>=FIRST_VISIT_SECONDS&&!handsFull)take(s);
}
// The canary's silence (the app's subscription, drawn only for it): at dusk it knows tonight's visitor
// from the very choice nightfall will make, and faces the room the visitor comes to first: the borrowed
// thing's own room, which every player sees moments later. Never the hiding place. Read-only, never saved.
export const CANARY_DUSK=96,CANARY_SLEEP=180;
export function forecast(s){
 const m=s.mischief;if(!m||isNight(s)||boxNight(s)||
  s.clock<CANARY_DUSK||m.item||m.lastDay===s.day||!lived(s))return null;
 const item=itemDef(pickItem(s,Math.min(9999,m.nights+1)));return {item:item.id,doll:item.doll,room:item.room};
}
// Where the canary keeps watch: from dusk until the visitor has come, then that night while the thing is out.
export function canaryWatch(s){
 const f=forecast(s);if(f)return f.room;const m=s.mischief;
 return isNight(s)&&m?.item&&m.takenDay===s.day?itemDef(m.item).room:null;
}
// The morning after the visitor took something, the canary has a word to say about it. Read from what a reload
// keeps (a night's take or loss sets lastDay; only a loss sets goneDay), so a found thing still counts.
// The journal's last entry tells a loss of last night (at its nightfall, or at this dawn) from an older one.
export const visitorLastNight=s=>{const m=s.mischief,last=m?.log.at(-1);return Boolean(m?.nights)&&
 m.lastDay===s.day-1&&!(last&&!last.found&&last.day>=s.day-1)};
// A touch on a hiding place. Wrong places answer whether the thing is in this room (`near`), never where.
export function search(s,spotId){
 const spot=spotDef(spotId);if(!spot)return fail('invalid');if(s.paused)return fail('paused');
 const m=s.mischief;if(!m.item)return {ok:true,found:false,empty:true,spot:spot.id,room:spot.room};
 if(m.spot!==spot.id){const near=spotDef(m.spot).room===spot.room;
  const base={ok:true,found:false,near,spot:spot.id,room:spot.room};
  if(atTheStove(m,spot))return base;
  // A wrong nook is heard. The last allowed one warns; one more and the visitor carries the thing off.
  const allowed=STIRS[scopeFor(m.nights)];m.stirs=Math.min(99,m.stirs+1);
  if(m.stirs>allowed){const item=m.item;lose(s,'stirred');return {...base,stirred:true,lost:true,item}}
  return {...base,stirred:true,warn:m.stirs===allowed}}
 const item=itemDef(m.item),d=s.dolls.find(x=>x.id===item.doll);
 record(s,{item:item.id,day:s.day,found:true,elegy:0});Object.assign(m,{item:'',spot:''});
 d.comfort=clamp(d.comfort+FOUND_COMFORT);growBond(s,d,FOUND_BOND);checkMilestones(s);
 return {ok:true,found:true,item:item.id,doll:item.doll,home:item.room,spot:spot.id,room:spot.room,
   first:m.nights===1};
}
export function restoreMischief(v,day,elapsed){
 const m=freshMischief();if(!v||typeof v!=='object'||Array.isArray(v))return m;
 m.nights=integer(v.nights,0,9999);m.warnedDay=integer(v.warnedDay,0,day);m.dawnWarned=integer(v.dawnWarned,0,day);
 m.losses=integer(v.losses,0,9999);m.lastDay=integer(v.lastDay,0,day);
 if(itemDef(v.item)&&spotDef(v.spot)&&m.nights>0){m.item=v.item;m.spot=v.spot;
  m.takenDay=integer(v.takenDay,1,day);m.takenAt=clamp(v.takenAt,0,elapsed);
  m.due=v.due===true&&m.takenDay<day;m.stirs=integer(v.stirs,0,99)}
 if(spotDef(v.lastSpot))m.lastSpot=v.lastSpot;
 if(itemDef(v.gone)){m.gone=v.gone;m.goneDay=integer(v.goneDay,0,day)}
 for(const d of DOLLS)m.quiet[d.id]=integer(v.quiet?.[d.id],0,day+1);
 for(const i of MISCHIEF_ITEMS)m.lost[i.id]=integer(v.lost?.[i.id],0,9999);
 if(Array.isArray(v.log))m.log=v.log.filter(e=>e&&itemDef(e.item)).slice(-MISCHIEF_LOG).map(e=>({item:e.item,
   day:integer(e.day,1,day),found:e.found===true,elegy:e.found===true?0:integer(e.elegy,0,ELEGIES[e.item]-1)}));
 return m;
}
