import {EXPEDITIONS} from '../public/expedition-scenes.mjs';
// Local consequence -> aerial context -> next decision. One deterministic timeline.
export const BEATS=Object.freeze({approach:650,detail:2100,rise:1300,observe:1400,descend:1500});
export const duration=complete=>BEATS.approach+BEATS.detail+BEATS.rise+BEATS.observe+(complete?0:BEATS.descend);
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const pose=(target,offset)=>({target:[...target],position:target.map((v,i)=>v+offset[i])});
const frames={river:{wetlands:[-17,16,15],dam:[15,12,17],district:[16,13,17],market:[16,12,14],bridge:[-16,13,15],emergency:[17,12,17],farms:[-17,15,19]},village:{fields:[-18,15,17],reservoir:[12,13,17],hospital:[15,12,15],bridge:[-15,12,15]}};
export function locationPose(theme,point,aspect=1.5){
 const mobile=aspect<.9;
 if(EXPEDITIONS[theme]){const [x,,z]=point.pos,d=Math.hypot(x,z);const k=mobile?30:26;const ox=d>5?x/d*k:18,oz=d>5?z/d*k:22;return pose(point.pos,[ox,mobile?27:23,oz]);}
 const offset=frames[theme]?.[point.id]||(theme==='space'?[11,10,15]:[18,17,22]);
 return pose(point.pos,offset.map(n=>n*(mobile?1.22:1)));
}
export function overviewPose(theme,aspect=1.5){
 // Fit a bounding sphere of the playable geography with a generous margin
 // in both axes. Extended scenery outside it intentionally fills the edges.
 const vertical=(aspect<.9?55:42)*Math.PI/360,horizontal=Math.atan(Math.tan(vertical)*aspect);
 const radius=theme==='space'?32:theme==='village'?62:78;
 const d=radius*1.13/Math.sin(Math.min(vertical,horizontal));
 const direction=theme==='space'?[.34,.84,.42]:[.22,.95,.23],norm=Math.hypot(...direction);
 return pose([0,0,0],direction.map(v=>v/norm*d));
}
function interpolate(a,b,t){return {position:mix(a.position,b.position,t),target:mix(a.target,b.target,t)};}
export function sampleJourney({from,local,overview,to,complete},elapsed){
 const t=Math.max(0,elapsed),a=BEATS.approach,b=a+BEATS.detail,c=b+BEATS.rise,d=c+BEATS.observe;
 if(t<a)return {phase:'approach',pose:interpolate(from,local,ease(t/a)),progress:0};
 if(t<b)return {phase:'detail',pose:local,progress:clamp((t-a)/BEATS.detail)};
 if(t<c)return {phase:'rise',pose:interpolate(local,overview,ease((t-b)/BEATS.rise)),progress:1};
 if(t<d)return {phase:'observe',pose:overview,progress:1};
 if(!complete&&t<duration(false))return {phase:'descend',pose:interpolate(overview,to,ease((t-d)/BEATS.descend)),progress:1};
 return {phase:'settled',pose:complete?overview:to,progress:1};
}
