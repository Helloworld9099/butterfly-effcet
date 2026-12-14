import {EXPEDITIONS} from '../public/expedition-scenes.mjs';
// One shared, deterministic camera choreography. All durations are milliseconds.
export const BEATS=Object.freeze({rise:1400,observe:2800,descend:1600});
export const duration=complete=>BEATS.rise+BEATS.observe+(complete?0:BEATS.descend);
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const pose=(target,offset)=>({target:[...target],position:target.map((v,i)=>v+offset[i])});
export function locationPose(theme,point,aspect=1.5){
 const mobile=aspect<.9;
 if(EXPEDITIONS[theme]){const [x,,z]=point.pos,d=Math.hypot(x,z);const k=mobile?30:26;const ox=d>5?x/d*k:18,oz=d>5?z/d*k:22;return pose(point.pos,[ox,mobile?27:23,oz]);}
 const offset=theme==='space'?(mobile?[13,12,17]:[11,10,15]):(mobile?[22,21,27]:[18,17,22]);
 return pose(point.pos,offset);
}
export function overviewPose(theme,aspect=1.5){
 const mobile=aspect<.9;
 return theme==='space'?pose([0,0,0],mobile?[31,74,41]:[36,61,46]):pose([0,0,0],mobile?[47,168,54]:[52,155,65]);
}
function interpolate(a,b,t){return {position:mix(a.position,b.position,t),target:mix(a.target,b.target,t)};}
export function sampleJourney({from,overview,to,complete},elapsed){
 const t=Math.max(0,elapsed);
 if(t<BEATS.rise)return {phase:'rise',pose:interpolate(from,overview,ease(t/BEATS.rise)),progress:0};
 if(t<BEATS.rise+BEATS.observe)return {phase:'observe',pose:overview,progress:clamp((t-BEATS.rise)/BEATS.observe)};
 if(!complete&&t<duration(false))return {phase:'descend',pose:interpolate(overview,to,ease((t-BEATS.rise-BEATS.observe)/BEATS.descend)),progress:1};
 return {phase:'settled',pose:complete?overview:to,progress:1};
}
