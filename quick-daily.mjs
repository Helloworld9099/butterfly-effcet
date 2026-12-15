// Short daily mode. Each site has its own response team. The dispatch
// timetable is scenario-authored and independent of the selected answer;
// longer alternatives are launched no later than the last feasible day.
import {strategySpec,strategyView,solutionFor} from './public/strategy-engine.mjs';
import {WITNESSES} from './strategy-solutions.mjs';
export function quickWorld(w){return {...w,dispatch:true};}
export function quickPlan(w,choices){
 const spec=strategySpec(w),template=WITNESSES[w.id];
 if(!Array.isArray(choices)||choices.length!==spec.tasks.length||choices.some(c=>!Number.isInteger(c)||c<0||c>2))throw Error('Choose one action at every location.');
 return choices.map((choice,i)=>({choice,start:Math.min(template[i][1],spec.horizon-spec.tasks[i].options[choice].duration)}));
}
export function quickView(w,day,choices=null){
 return {...strategyView(quickWorld(w),day,choices?quickPlan(w,choices):null),quick:true};
}
export function quickOptimal(w){const plan=quickPlan(w,WITNESSES[w.id].map(a=>a[0]));return {...solutionFor(quickWorld(w),plan),tieNote:'These choices reach the minimum possible loss under this crisis’s automatic dispatch timetable. Other choices may tie.'};}
export function savedResult(w,day,saved){
 // Existing manual plans are arrays; preserve their exact scoring.
 if(Array.isArray(saved))return {...strategyView(w,day,saved),quick:true,solution:solutionFor(w,WITNESSES[w.id].map(([choice,start])=>({choice,start})))};
 if(saved?.version!==3)throw Error('Unsupported saved plan');
 return {...quickView(w,day,saved.choices),solution:quickOptimal(w)};
}
export function sealedView(w,day){return {...quickView(w,day),locked:true,revealAt:new Date(Date.parse(day+'T00:00:00Z')+86400000).toISOString(),observations:[]};}
