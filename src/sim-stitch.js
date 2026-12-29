// The physical sewing ritual: needle, thread, finish.
import {activityLevel,completeActivity,storyStatus,advanceStory} from './sim-core.js';
import {integer,fail} from './sim-util.js';
import {requiredLength,stitchEdge,stitchFront,acceptedTrail,stitchStrain,moveStitch,
  STITCH_VERTEX_RADIUS,sectionLength} from './stitch-path.js';
import {STITCH_PATTERNS} from './content.js';
export const stitchActive=s=>s.activities.active?.id==='stitch'?s.activities.active:null;
const authored=a=>STITCH_PATTERNS.find(p=>p.id===a.patternId).sections;
const turned=new Map(STITCH_PATTERNS.map(p=>[p.id,p.sections.map(section=>[...section].reverse()).reverse()]));
export const stitchSections=a=>a.fromEnd?turned.get(a.patternId):authored(a);
// A seam with two ends (the bear's); a leaf or a heart comes back to where it began.
const twoEnds=a=>{const p=authored(a),q=p[0][0],z=p.at(-1).at(-1);return q[0]!==z[0]||q[1]!==z[1]};
export function createStitch(s,mode){
 const level=mode==='mend'?0:activityLevel(s,'stitch'),patternId=mode==='mend'?
   'bear-seam':['leaf','diamond','jasmine','heart'][level];
 const p=STITCH_PATTERNS.find(p=>p.id===patternId).sections[0][0],needle={x:p[0],y:p[1]};
 const a={id:'stitch',mode,phase:'sew',level,patternId,section:0,distance:0,needle,target:{...needle},
   pressed:false,loose:false,travel:0,alignmentTravel:0,repairs:0,capture:null,result:null};
 // An unfinished seam left on the hoop is picked up where it stopped
 // (three blind runs, 2026-12-08, lost it on leaving).
 const h=s.activities.hoop;s.activities.hoop=null;
 if(h&&h.mode===mode&&h.patternId===patternId&&h.section<stitchSections(a).length){
  if(h.fromEnd)a.fromEnd=true;
  a.section=h.section;a.distance=h.distance;a.needle=stitchFront(a,stitchSections(a));a.target={...a.needle}}
 return a;
}
// Leaving the cloth mid-seam keeps the place: only its pattern, section and distance, so a save can hold it too.
export function hoopStitch(s){
 const a=s.activities.active;
 if(a?.id==='stitch'&&a.phase==='sew'&&(a.section>0||a.distance>0))
  s.activities.hoop={mode:a.mode,patternId:a.patternId,section:a.section,distance:a.distance,
   ...(a.fromEnd&&{fromEnd:true})};
}
export function stitchStatus(s){
 const a=stitchActive(s);if(!a)return null;const sections=stitchSections(a),e=stitchEdge(a,sections);
 return {...structuredClone(a),sections:structuredClone(sections),
   completedSections:Math.min(a.section,sections.length),acceptedTrail:acceptedTrail(a,
   sections),nextGuidePoint:e?{...e.end}:null,
   strain:stitchStrain(a,sections),front:a.section<sections.length?stitchFront(a,sections):null,
   requiredLength:requiredLength(sections),
     best:a.mode==='ritual'?s.activities.stitchRecords[a.level]:null,
   ready:a.phase==='sew'&&a.section===sections.length&&!a.pressed&&!a.loose&&!a.capture};
}
// Where the needle is in the current section, for readouts: 1-based section and rounded percent.
export function stitchSectionProgress(stitch){
 const total=stitch.sections.length,covered=stitch.completedSections>=total;
 const length=stitch.sections[stitch.section]?.reduce((sum,p,i,points)=>i?
   sum+Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1]):sum,0)??0;
 const fraction=length?Math.max(0,Math.min(1,stitch.distance/length)):0;
 return {section:Math.min(total,stitch.section+1),percent:covered?100:Math.round(fraction*100)};
}
export function stitchCommand(s){
 if(s.paused)return fail('pausedActivity');const a=stitchActive(s);
 if(!a)return fail('stitchNotActive');if(a.phase==='finished')return fail('stitchFinished');return null;
}
export function controlStitch(s,input){
 const blocked=stitchCommand(s);if(blocked)return blocked;
 if(!input||typeof input!=='object'||Array.isArray(input)||
   Object.keys(input).some(k=>!['x','y','pressed'].includes(k))||!Number.isFinite(input.x)||
   input.x< -1||input.x>1||!Number.isFinite(input.y)||input.y< -1||input.y>1||
     typeof input.pressed!=='boolean')return fail('invalid');
 const a=stitchActive(s);if(!input.pressed)landCapture(a);
 // A new press starts a pass; its start lets a release say when the pass sewed nothing (blind critics 2026-12-09).
 if(input.pressed&&!a.pressed)a.passFrom={section:a.section,distance:a.distance};
 a.target={x:input.x,y:input.y};a.pressed=input.pressed;
 if(!input.pressed)a.capture=null;return {ok:true};
}
// A lift while the seam's end is pulling the needle in lets that last stitch land (blind run 2026-12-08-22-24: the
// needle trails the finger, the lift cancelled the pull, and the seam stayed at 97% for five tries).
function landCapture(a){
 if(!a.capture||a.loose||!a.pressed)return;const sections=stitchSections(a);
 for(let k=0;k<40&&a.capture&&!a.loose;k++)moveStitch(a,sections,.05);
}
export function releaseStitch(s,{land=true,stroke=null}={}){
 const a=stitchActive(s);if(!a)return fail('stitchNotActive');if(land)landCapture(a);
 const from=a.pressed?a.passFrom:null;a.pressed=false;a.passFrom=null;a.capture=null;
 const sewing=a.phase==='sew'&&a.section<stitchSections(a).length;
 const missed=Boolean(from&&sewing&&a.section===from.section&&a.distance<=from.distance+1e-9);
 // A needle pass is also read as a stroke along its drag, measured from where the pass began; it counts when it
 // reaches farther than the needle did (redesign 2026-12-09; the look found a pass that sewed 9% and stopped).
 const sr=stroke&&from&&sewing&&a.section===from.section?strokeFrom(a,from,stroke):null;
 if(sr===true)return {ok:true,stroked:true};
 // A pass that ran the wrong way says which way the seam runs (critic 1 on f36fea8: three such misses taught nothing).
 const way=sr?.missed==='stitchStrokeWay';
 // Lifting a slack needle pulls the thread taut at the last good stitch: the lift-then-spool rule was hidden from
 // three of three blind critics (2026-12-09). The spool still does it for a thread left slack.
 if(a.loose&&a.phase==='sew'){rethread(a);return way?{ok:true,rethreaded:true,way}:{ok:true,rethreaded:true}}
 a.target={...a.needle};
 if(way)return {ok:true,missed:true,way};
 return missed?{ok:true,missed}:{ok:true};
}
// A stroke: the drag's direction sews from the front toward the next bead, as far as the drag ran along the
// seam. Redesign 2026-12-09 (sewing was the quit point in 3 of 3 title critics after six patches): their drags
// ran along the seam but the needle trailed the finger and the pass lifted before it sewed. A stroke is graded
// by its lean, so a straight hand still scores higher. A stroke ending within the bead's radius lands on it.
export const STITCH_STROKE_MIN=.03,STITCH_STROKE_MAX_LEAN=Math.PI/3;
// Moves {section,distance} len along the seam, across corners and beads; returns the point reached.
function along(pos,sections,len){
 while(pos.section<sections.length){const e=stitchEdge(pos,sections),left=e.size-e.front;
  if(len<left-1e-12){pos.distance+=len;return stitchFront(pos,sections)}
  len-=left;pos.distance=e.offset+e.size;if(e.last){pos.section++;pos.distance=0}else pos.distance+=1e-12;
  if(len<=1e-12)break}
 return pos.section<sections.length?stitchFront(pos,sections):{x:sections.at(-1).at(-1)[0],y:sections.at(-1).at(-1)[1]};
}
function applyStroke(a,dx,dy){
 const sections=stitchSections(a);if(a.loose)rethread(a);
 const size=Math.hypot(dx,dy);if(!(size>=STITCH_STROKE_MIN))return {ok:true,missed:'stitchMissed'};
 const e=stitchEdge(a,sections);if(!e)return {ok:true,missed:'stitchMissed'};
 // The drag is held against the current edge and against the chord to where its length reaches along the seam
 // (the look, 2026-12-09: part 1 is a short edge, and the critics dragged along the long line they could see).
 const front=stitchFront(a,sections),ahead=along({section:a.section,distance:a.distance},sections,size);
 const cx=ahead.x-front.x,cy=ahead.y-front.y,chord=Math.hypot(cx,cy);
 const edgeCos=(dx*e.ux+dy*e.uy)/size,chordCos=chord>1e-9?(dx*cx+dy*cy)/(size*chord):-1;
 const cos=Math.max(edgeCos,chordCos);
 if(cos<Math.cos(STITCH_STROKE_MAX_LEAN))return {ok:true,missed:'stitchStrokeWay'};
 let sewn=size*cos,pos;const left=e.size-e.front;
 if(edgeCos>=chordCos)sewn=Math.min(sewn,left);
 // One stroke sews at most to the next bead: each part takes its own graded stroke
 // (the look: one sweep sewed 1.7 parts).
 sewn=Math.min(sewn,sectionLength(sections[a.section])-a.distance);
 pos={section:a.section,distance:a.distance};along(pos,sections,sewn);
 // A stroke that stops just short of a bead or corner lands on it (no 97% stall).
 if(pos.section<sections.length){const f=stitchEdge(pos,sections);
  if(f.size-f.front<=STITCH_VERTEX_RADIUS){sewn+=f.size-f.front;along(pos={section:a.section,distance:a.distance},
   sections,sewn)}}
 a.travel+=sewn/cos;a.alignmentTravel+=sewn*cos;a.section=pos.section;a.distance=pos.distance;
 const p=a.section<sections.length?stitchFront(a,sections):along({...pos},sections,0);
 // The needle glides to the new front (moveStitch, unpressed), it never pops.
 a.capture=null;a.target={x:p.x,y:p.y};
 return {ok:true,stitched:true};
}
function strokeFrom(a,from,{dx,dy}){
 const keep={distance:a.distance,loose:a.loose,travel:a.travel,alignmentTravel:a.alignmentTravel,
   target:a.target,repairs:a.repairs};
 a.loose=false;a.distance=from.distance;const r=applyStroke(a,dx,dy);
 if(r.stitched&&(a.section>from.section||a.distance>keep.distance+1e-9)){if(keep.loose)a.repairs++;return true}
 Object.assign(a,keep,{section:from.section});return r;
}
export function strokeStitch(s,{dx,dy}={}){
 const blocked=stitchCommand(s);if(blocked)return blocked;const a=stitchActive(s);
 if(a.pressed)return fail('stitchHeld');if(!Number.isFinite(dx)||!Number.isFinite(dy))return fail('invalid');
 if(a.section>=stitchSections(a).length)return fail('stitchNotReady');
 const r=applyStroke(a,dx,dy);
 // A seam nobody has begun starts at the end the finger starts from (beginner 5, 2026-12-29: reads Arabic, began at
 // the right end twice, along the line, and was refused twice).
 if(r.missed!=='stitchStrokeWay'||a.section||a.distance||!twoEnds(a))return r;
 a.fromEnd=!a.fromEnd;const back=applyStroke(a,dx,dy);if(back.stitched)return back;
 a.fromEnd=!a.fromEnd;return r;
}
function rethread(a){const p=stitchFront(a,stitchSections(a));a.loose=false;a.capture=null;a.needle={x:p.x,y:p.y};
 a.target={...a.needle};a.repairs++}
export function unpickStitch(s){
 const blocked=stitchCommand(s);if(blocked)return blocked;const a=stitchActive(s);
 if(a.pressed)return fail('stitchHeld');
 if(a.section>=stitchSections(a).length)return fail('stitchNoRepair');
 // A slack thread is rethreaded at the last good stitch and keeps the work (two blind runs, 2026-12-08). A spool tap
 // on a taut seam no longer unpicks it: a critic lost a 70% section that way with no word (2026-12-09).
 if(!a.loose)return fail('stitchTaut');
 rethread(a);return {ok:true};
}
// 2026-12-10 blind run: both seams sewn, a tap missed the cloth, then «اترك القماش» threw the mended bear away and the
// machine started again at 0/2. Leaving a seam that is already ready now keeps it: the work finishes first.
export function finishReadyStitch(s){
 const a=stitchActive(s);if(!a||a.phase!=='sew'||!stitchStatus(s).ready)return null;return finishStitch(s);
}
export function finishStitch(s){
 const blocked=stitchCommand(s);if(blocked)return blocked;const a=stitchActive(s),sections=stitchSections(a);
 if(a.pressed)return fail('stitchHeld');
 if(a.loose||a.capture||a.section!==sections.length)return fail('stitchNotReady');
 if(a.mode==='mend'){const story=storyStatus(s);
 if(story.chapter?.id!=='mended-friend'||story.step!==1)return fail('storyNotHere')}
 const score=integer(Math.round(100*(a.travel>0?a.alignmentTravel/a.travel:0)*Math.min(1,
   requiredLength(sections)/Math.max(a.travel,1e-9))),0,100);
 let result;
 if(a.mode==='mend')result={ok:true,complete:true,id:'stitch',mode:'mend',reward:0,bonus:0,level:a.level,
   practice:true,score,storyResult:advanceStory(s,storyStatus(s))};
 else{result={...completeActivity(s,'stitch'),mode:'ritual',score};
 s.activities.stitchRecords[a.level]=Math.max(s.activities.stitchRecords[a.level]??0,score)}
 a.phase='finished';a.capture=null;a.pressed=false;a.target={...a.needle};
 a.result=structuredClone(result);return structuredClone(result);
}

