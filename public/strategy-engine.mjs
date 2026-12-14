import {EXPEDITIONS} from './expedition-scenes.mjs';
import {decisionLocation} from './world-state.mjs';
import {observationsFor} from './observations.mjs';
export const CREWS=2;
const DURATIONS={signal:1,repair:5,supply:3,water:4,evacuate:3,transport:4,route:4,barrier:2,power:3,medical:2,shelter:4,hazard:1};
const WEIGHTS=[.28,.19,.20];
export function strategyRules(w){
 if(w.id==='harvest')return {horizon:12,deadlines:[3,7,12],durations:[[4,2,1],[4,2,3],[2,4,3]],hazards:[{threshold:[60,0,40],cause:'water and power shortages',exposure:[0,0,0]},{threshold:[0,45,50],cause:'storm disruption',exposure:[0,0,0]},{threshold:[65,55,55],cause:'food shortages and hospital outages',exposure:[0,0,0]}]};
 const s=EXPEDITIONS[w.theme];if(!s||w.steps.length!==10)throw Error('Unsupported strategy world');
 const durations=s.effects.map(row=>row.map(o=>DURATIONS[o.kind]));
 // Portable equipment and temporary shelter are quick alternatives to full repairs.
 if(w.id==='white'){durations[2][2]=2;durations[4][2]=1;}
 return {horizon:24,deadlines:[3,5,7,9,11,13,16,19,21,24],durations,hazards:w.hazards};
}
export function strategySpec(w){
 const r=strategyRules(w);
 return {horizon:r.horizon,crews:CREWS,tasks:w.steps.map(([question,,options],i)=>({id:i,site:decisionLocation(w.theme,i).id,location:decisionLocation(w.theme,i).name,question,deadline:r.deadlines[i],options:options.map((o,c)=>({title:o[0],duration:r.durations[i][c]}))}))};
}
export function planCheck(spec,plan,partial=false){
 const occupancy=Array(spec.horizon).fill(0);
 if(!Array.isArray(plan)||plan.length!==spec.tasks.length)return {ok:false,error:'Choose one action for every site.',occupancy};
 let count=0;for(let i=0;i<plan.length;i++){
  const a=plan[i],task=spec.tasks[i];
  if(a==null){if(partial)continue;return {ok:false,error:'Schedule every action.',occupancy};}
  if(!Number.isInteger(a.choice)||a.choice<0||a.choice>2||!Number.isInteger(a.start)||a.start<0)return {ok:false,error:'Choose an action and a valid start hour.',occupancy};
  const d=task.options[a.choice].duration;if(a.start+d>spec.horizon)return {ok:false,error:task.location+' would finish after the crisis ends.',occupancy};
  count++;for(let t=a.start;t<a.start+d;t++)occupancy[t]++;
 }
 const conflict=occupancy.findIndex(n=>n>spec.crews);
 return {ok:conflict<0&&count===plan.length,count,occupancy,error:conflict>=0?'Too many crews assigned at hour '+conflict+'. Move or shorten an action.':count<plan.length?'Schedule all '+plan.length+' actions.':''};
}
const clamp=v=>Math.max(0,Math.min(100,v));
const population=(initial,alive)=>({initial,alive,lost:initial-alive,percent:Math.round(alive/initial*1000)/10});
const ending=p=>p.lost===0?'Everyone survived':p.alive===0?'No survivors':p.percent>=90?'Most survived':p.percent>=70?'A difficult survival':'Devastating losses';
const name=(w,j)=>w.id==='harvest'?['Crop condition','Food and fuel reserves','Grid capacity'][j]:w.stats[j];
function describe(w,delta,sign){return delta.map((v,j)=>sign*v>0?name(w,j)+' '+(v>0?'+':'')+v:null).filter(Boolean);}
export function simulateStrategy(w,plan){
 const spec=strategySpec(w),r=strategyRules(w),check=planCheck(spec,plan);
 if(!check.ok)throw Error(check.error);
 const initial=w.population??240;let alive=initial,stats=[...w.initial],completedActions=[],events=[],replay=[];
 const actions=plan.map((a,i)=>{const option=w.steps[i][2][a.choice],end=a.start+r.durations[i][a.choice];return {step:i,choice:a.choice,start:a.start,end,title:option[0],delta:[...option[1]],effect:option[2],bonus:false};});
 // A preparation completed before a dependent task begins can improve the
 // later task. The selected action name remains stable even when it benefits.
 for(const a of actions){const b=w.branchRules?.find(b=>b.step===a.step&&b.option===a.choice&&actions[b.after].choice===b.choice&&actions[b.after].end<=a.start);if(b){a.delta=[...b.replacement[1]];a.effect=b.replacement[2];a.bonus=true;}}
 for(let t=0;t<=spec.horizon;t++){
  const hourly=[],add=e=>{const x={time:t,...e};events.push(x);hourly.push(x);};
  // Simultaneous completions first, then starts, then the forecast hazard.
  // Work occupying [start,end) frees its crew at end. Costs are charged at
  // start; benefits arrive at end. Deficits carry forward instead of erasing debt.
  const finishes=actions.filter(a=>a.end===t),starts=actions.filter(a=>a.start===t);
  const finishDelta=stats.map((_,j)=>finishes.reduce((n,a)=>n+Math.max(0,a.delta[j]),0));
  stats=stats.map((v,j)=>Math.min(100,v+finishDelta[j]));
  for(const a of finishes){completedActions.push({step:a.step,choice:a.choice});add({type:'finish',step:a.step,choice:a.title,effect:a.effect+(a.bonus?' Earlier preparation improved this response.':''),gains:describe(w,a.delta,1),costs:[],lost:0,population:alive});}
  const startDelta=stats.map((_,j)=>starts.reduce((n,a)=>n+Math.min(0,a.delta[j]),0));
  stats=stats.map((v,j)=>v+startDelta[j]);
  for(const a of starts)add({type:'start',step:a.step,choice:a.title,effect:'Work begins; finishes at hour '+a.end+'.',gains:[],costs:describe(w,a.delta,-1),lost:0,population:alive});
  const i=r.deadlines.indexOf(t);
  if(i>=0){
   const hz=r.hazards[i],a=actions[i],factors=hz.threshold.map((v,j)=>({system:name(w,j),current:stats[j],minimum:v,risk:Math.max(0,v-stats[j])*WEIGHTS[j]})).filter(x=>x.risk>0);
   const direct=a.start<=t?hz.exposure[a.choice]:0;if(direct>0)factors.push({system:'Direct exposure from the selected action',risk:direct});
   const risk=factors.reduce((n,f)=>n+f.risk,0),lost=Math.min(alive,Math.round(alive*Math.min(100,risk)/100));alive-=lost;
   const why=factors.map(f=>f.minimum===undefined?f.system:f.system+' was '+f.current+'/100; the event needed '+f.minimum+'.').join(' ');
   add({type:'hazard',step:i,choice:hz.cause,effect:lost?lost+' lives lost. '+why:'No lives lost in this event.',why,unfinished:a.end>t?{title:a.title,end:a.end}:null,gains:[],costs:[],lost,population:alive});
  }
  replay.push({strategyTime:t,stats:stats.map(clamp),population:population(initial,alive),completedActions:completedActions.map(a=>({...a})),active:actions.filter(a=>a.start<=t&&a.end>t).map(a=>({step:a.step,title:a.title,end:a.end})),events:hourly});
 }
 const p=population(initial,alive);
 return {complete:true,plan:plan.map(a=>({choice:a.choice,start:a.start})),history:plan.map(a=>a.choice),stats:stats.map(clamp),completedActions,replay,events,population:p,ending:ending(p),score:p.percent,strategyTime:spec.horizon};
}
export function strategyView(w,day,plan=null){
 const spec=strategySpec(w),base={day,title:w.title,theme:w.theme,intro:w.intro,total:w.steps.length,labels:w.stats,strategy:spec};
 if(plan)return {...base,...simulateStrategy(w,plan),observations:[]};
 return {...base,complete:false,plan:null,history:[],completedActions:[],events:[],stats:[...w.initial],population:population(w.population??240,w.population??240),observations:observationsFor(w,[],{stats:w.initial,complete:false},true)};
}
export function solutionFor(w,plan){
 const run=simulateStrategy(w,plan);
 if(run.population.lost!==0)throw Error('Authored solution is not globally optimal');
 return {population:run.population,plan:run.plan,steps:run.plan.map((a,i)=>({step:i+1,location:strategySpec(w).tasks[i].location,choice:w.steps[i][2][a.choice][0],start:a.start,end:a.start+strategyRules(w).durations[i][a.choice]})).sort((a,b)=>a.start-b.start||a.step-b.step),tieNote:'This schedule saves everyone, the proven maximum. Other schedules may tie.'};
}
export const PRACTICE_SOLUTION=[{choice:1,start:0},{choice:1,start:0},{choice:0,start:2}];
