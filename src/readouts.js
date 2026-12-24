// Unit conversions for what the player reads on screen. Rules and state stay in simulation.js.

// Degrees of the clock face swept by the day so far; a corrupt clock reads as dawn.
export const daySweepDegrees=s=>Number.isFinite(s.clock)?Math.max(0,Math.min(240,s.clock))*1.5:0;
// Whole-number percent of a cup's fill or target (0-1 scale).
export const teaPercent=value=>Math.round(Math.max(0,value)*100);
// Whole-number percent of the cloth for a needle or guide coordinate (-1..1 scale).
export const stitchCoordinate=value=>Math.round(value*100);
// A doll's need and a pair of hands, in words: bars and scores out of a hundred made the house read as a chart.
export const needWord=(t,key,value)=>t(`need-${key}-${value>=75?2:value>=45?1:0}`);
export const handWord=(t,score)=>t(`hand-${score>=85?2:score>=60?1:0}`);
// "This time: a careful hand"; a hurried hand is not remarked on, and a better one before is remembered.
export function handLine(t,work,score,best=0){
 const say=(key,v)=>t(key).replace('{score}',handWord(t,v)),out=[];
 if(score>=60)out.push(say(work+'Score',score));if(best>score&&best>=60)out.push(say(work+'Best',best));
 return out.join(' · ');
}
