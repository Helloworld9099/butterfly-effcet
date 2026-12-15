import {decisionLocation} from './world-state.mjs';
import {observationsFor} from './observations.mjs';
export const CREWS=2;
// Each tick is half a simulated day. All calendars are authored fictional
// scenarios, not forecasts of real disaster mortality.
const CALENDARS={
  "ember": {
    "days": 14,
    "deadlines": [
      3,
      6,
      8,
      11,
      13,
      15,
      19,
      22,
      25,
      28
    ],
    "durations": [
      [
        1,
        6,
        4
      ],
      [
        5,
        4,
        1
      ],
      [
        4,
        6,
        5
      ],
      [
        4,
        5,
        2
      ],
      [
        4,
        6,
        1
      ],
      [
        2,
        5,
        4
      ],
      [
        5,
        6,
        1
      ],
      [
        2,
        5,
        4
      ],
      [
        5,
        4,
        6
      ],
      [
        4,
        6,
        4
      ]
    ],
    "impact": {
      "0": [
        9,
        "The first summit rockfall struck people beyond the marked rescue perimeter."
      ],
      "3": [
        16,
        "The fissure opened beneath isolated hillside buildings before response crews could reach them."
      ],
      "8": [
        22,
        "The eruption struck an isolated part of the island outside the reachable refuge network."
      ]
    }
  },
  "white": {
    "days": 7,
    "deadlines": [
      1,
      2,
      3,
      4,
      5,
      6,
      8,
      10,
      12,
      14
    ],
    "durations": [
      [
        2,
        1,
        2
      ],
      [
        2,
        2,
        3
      ],
      [
        2,
        2,
        1
      ],
      [
        2,
        2,
        1
      ],
      [
        3,
        2,
        1
      ],
      [
        1,
        3,
        1
      ],
      [
        1,
        2,
        2
      ],
      [
        2,
        2,
        3
      ],
      [
        2,
        1,
        2
      ],
      [
        2,
        2,
        2
      ]
    ],
    "impact": {
      "0": [
        3,
        "Field teams already beyond the rescue perimeter were overtaken by the whiteout."
      ],
      "2": [
        2,
        "The initial ice fracture trapped people outside the reachable crossing."
      ],
      "9": [
        3,
        "Previously sustained cold injuries proved fatal despite the available care."
      ]
    }
  },
  "aquifer": {
    "days": 30,
    "deadlines": [
      5,
      10,
      15,
      20,
      25,
      32,
      40,
      47,
      53,
      60
    ],
    "durations": [
      [
        2,
        13,
        8
      ],
      [
        10,
        8,
        1
      ],
      [
        13,
        10,
        10
      ],
      [
        8,
        13,
        10
      ],
      [
        5,
        13,
        8
      ],
      [
        8,
        13,
        1
      ],
      [
        10,
        13,
        8
      ],
      [
        5,
        10,
        8
      ],
      [
        7,
        10,
        8
      ],
      [
        10,
        13,
        8
      ]
    ],
    "impact": {
      "1": [
        18,
        "The heat wave reached isolated households beyond the available response network."
      ],
      "4": [
        21,
        "Several critically ill patients had irreversible heat-related complications before additional care arrived."
      ],
      "8": [
        11,
        "The dust storm struck travelers outside the protected delivery corridor."
      ]
    }
  },
  "alpine": {
    "days": 10,
    "deadlines": [
      2,
      4,
      6,
      8,
      10,
      11,
      13,
      15,
      18,
      20
    ],
    "durations": [
      [
        2,
        1,
        3
      ],
      [
        3,
        4,
        3
      ],
      [
        3,
        3,
        1
      ],
      [
        3,
        3,
        3
      ],
      [
        2,
        4,
        3
      ],
      [
        4,
        3,
        3
      ],
      [
        3,
        3,
        3
      ],
      [
        2,
        4,
        3
      ],
      [
        1,
        3,
        3
      ],
      [
        3,
        4,
        3
      ]
    ],
    "impact": {
      "0": [
        4,
        "The initial slab released above people already beyond the closure line."
      ],
      "3": [
        12,
        "The avalanche struck isolated structures outside the reachable evacuation area."
      ],
      "7": [
        5,
        "The second slab struck an inaccessible section of the valley."
      ]
    }
  },
  "tide": {
    "days": 7,
    "deadlines": [
      1,
      2,
      3,
      4,
      5,
      7,
      9,
      10,
      12,
      14
    ],
    "durations": [
      [
        1,
        2,
        3
      ],
      [
        2,
        3,
        2
      ],
      [
        1,
        2,
        2
      ],
      [
        1,
        3,
        2
      ],
      [
        1,
        2,
        2
      ],
      [
        2,
        3,
        1
      ],
      [
        2,
        2,
        2
      ],
      [
        1,
        2,
        2
      ],
      [
        2,
        3,
        2
      ],
      [
        2,
        3,
        2
      ]
    ],
    "impact": {
      "0": [
        5,
        "The first storm surge struck offshore crews outside the island rescue network."
      ],
      "6": [
        23,
        "The peak surge struck isolated shoreline structures that the response crews could not reach."
      ],
      "9": [
        9,
        "The final surge struck an isolated coastal section outside the accessible high-ground routes."
      ]
    }
  },
  "divide": {
    "days": 21,
    "deadlines": [
      3,
      7,
      11,
      15,
      19,
      23,
      28,
      33,
      37,
      42
    ],
    "durations": [
      [
        1,
        9,
        5
      ],
      [
        5,
        7,
        7
      ],
      [
        4,
        7,
        5
      ],
      [
        5,
        7,
        7
      ],
      [
        5,
        7,
        9
      ],
      [
        4,
        5,
        5
      ],
      [
        5,
        9,
        1
      ],
      [
        7,
        5,
        5
      ],
      [
        5,
        7,
        7
      ],
      [
        4,
        9,
        5
      ]
    ],
    "impact": {
      "1": [
        6,
        "The wind shift trapped people in an isolated forest section outside the response perimeter."
      ],
      "3": [
        15,
        "The fire front reached remote homes before rescue access was possible."
      ],
      "8": [
        17,
        "The last wind shift overtook a group beyond the protected evacuation network."
      ]
    }
  },
  "below": {
    "days": 14,
    "deadlines": [
      3,
      6,
      8,
      11,
      13,
      15,
      19,
      22,
      25,
      28
    ],
    "durations": [
      [
        4,
        6,
        4
      ],
      [
        4,
        4,
        6
      ],
      [
        5,
        5,
        1
      ],
      [
        4,
        6,
        5
      ],
      [
        2,
        4,
        4
      ],
      [
        2,
        5,
        4
      ],
      [
        4,
        6,
        5
      ],
      [
        1,
        5,
        4
      ],
      [
        4,
        6,
        5
      ],
      [
        4,
        4,
        4
      ]
    ],
    "impact": {
      "0": [
        15,
        "The initial earthquake collapsed an isolated chamber before rescue access was possible."
      ],
      "6": [
        9,
        "An aftershock collapsed a disconnected chamber outside the accessible support network."
      ]
    }
  },
  "harvest": {
    "days": 7,
    "deadlines": [
      3,
      8,
      14
    ],
    "durations": [
      [
        5,
        2,
        1
      ],
      [
        4,
        2,
        3
      ],
      [
        2,
        4,
        3
      ]
    ],
    "impact": {
      "0": [
        2,
        "The first drought emergency reached isolated residents outside the village's response area."
      ],
      "1": [
        3,
        "The storm struck an isolated outlying farm before rescue access was possible."
      ]
    }
  }
};
const WEIGHTS=[.28,.19,.20];
export const dayLabel=t=>'Day '+(t/2);
export const dayDuration=t=>(t/2)+' '+(t===2?'day':'days');
export function strategyRules(w){
 const c=CALENDARS[w.id];if(!c||c.deadlines.length!==w.steps.length)throw Error('Unsupported strategy world');
 const hazards=w.id==='harvest'?[{threshold:[60,0,40],cause:'water and power shortages',exposure:[0,0,0]},{threshold:[0,45,50],cause:'storm disruption',exposure:[0,0,0]},{threshold:[65,55,55],cause:'food shortages and hospital outages',exposure:[1.5,0,0]}]:w.hazards;
 return {days:c.days,horizon:c.days*2,deadlines:c.deadlines,durations:c.durations,hazards:hazards.map((h,i)=>({...h,impact:c.impact[i]??[0,'']}))};
}
export function minimumLoss(w){return strategyRules(w).hazards.reduce((n,h)=>n+h.impact[0],0);}
export function strategySpec(w){
 const r=strategyRules(w);
 return {version:2,days:r.days,timeUnit:'half-day',horizon:r.horizon,crews:w.dispatch?w.steps.length:CREWS,tasks:w.steps.map(([question,,options],i)=>({id:i,site:decisionLocation(w.theme,i).id,location:decisionLocation(w.theme,i).name,question,deadline:r.deadlines[i],options:options.map((o,c)=>({title:o[0],duration:r.durations[i][c]}))}))};
}
export function planCheck(spec,plan,partial=false){
 const occupancy=Array(spec.horizon).fill(0);
 if(!Array.isArray(plan)||plan.length!==spec.tasks.length)return {ok:false,error:'Choose one action for every site.',occupancy};
 let count=0;for(let i=0;i<plan.length;i++){
  const a=plan[i],task=spec.tasks[i];
  if(a==null){if(partial)continue;return {ok:false,error:'Schedule every action.',occupancy};}
  if(!Number.isInteger(a.choice)||a.choice<0||a.choice>2||!Number.isInteger(a.start)||a.start<0)return {ok:false,error:'Choose an action and a valid start day.',occupancy};
  const d=task.options[a.choice].duration;if(a.start+d>spec.horizon)return {ok:false,error:task.location+' would finish after the crisis ends.',occupancy};
  count++;for(let t=a.start;t<a.start+d;t++)occupancy[t]++;
 }
 const conflict=occupancy.findIndex(n=>n>spec.crews);
 return {ok:conflict<0&&count===plan.length,count,occupancy,error:conflict>=0?'Too many crews assigned at '+dayLabel(conflict)+'. Move or shorten an action.':count<plan.length?'Schedule all '+plan.length+' actions.':''};
}
const clamp=v=>Math.max(0,Math.min(100,v));
const population=(initial,alive)=>({initial,alive,lost:initial-alive,percent:Math.round(alive/initial*1000)/10});
const ending=(p,best)=>p.alive===best?'Minimum damage achieved':p.alive===0?'No survivors':p.percent>=90?'Most survived':p.percent>=70?'A difficult survival':'Devastating losses';
const name=(w,j)=>w.id==='harvest'?['Crop condition','Food and fuel reserves','Grid capacity'][j]:w.stats[j];
function describe(w,delta,sign){return delta.map((v,j)=>sign*v>0?name(w,j)+' '+(v>0?'+':'')+v:null).filter(Boolean);}
export function simulateStrategy(w,plan){
 const spec=strategySpec(w),r=strategyRules(w),check=planCheck(spec,plan);
 if(!check.ok)throw Error(check.error);
 const initial=w.population??240;let alive=initial,unavoidable=0,preventable=0,stats=[...w.initial],completedActions=[],events=[],replay=[];
 const actions=plan.map((a,i)=>{const option=w.steps[i][2][a.choice],end=a.start+r.durations[i][a.choice];return {step:i,choice:a.choice,start:a.start,end,title:option[0],delta:[...option[1]],effect:option[2],bonus:false};});
 // A preparation completed before a dependent task begins can improve the
 // later task. The selected action name remains stable even when it benefits.
 for(const a of actions){const b=w.branchRules?.find(b=>b.step===a.step&&b.option===a.choice&&actions[b.after].choice===b.choice&&actions[b.after].end<=a.start);if(b){a.delta=[...b.replacement[1]];a.effect=b.replacement[2];a.bonus=true;}}
 for(let t=0;t<=spec.horizon;t++){
  const daily=[],add=e=>{const x={time:t,...e};events.push(x);daily.push(x);};
  // Simultaneous completions first, then starts, then the forecast hazard.
  // Work occupying [start,end) frees its crew at end. Costs are charged at
  // start; benefits arrive at end. Deficits carry forward instead of erasing debt.
  const finishes=actions.filter(a=>a.end===t),starts=actions.filter(a=>a.start===t);
  const finishDelta=stats.map((_,j)=>finishes.reduce((n,a)=>n+Math.max(0,a.delta[j]),0));
  stats=stats.map((v,j)=>Math.min(100,v+finishDelta[j]));
  for(const a of finishes){completedActions.push({step:a.step,choice:a.choice});add({type:'finish',step:a.step,choice:a.title,effect:a.effect+(a.bonus?' Earlier preparation improved this response.':''),gains:describe(w,a.delta,1),costs:[],lost:0,population:alive});}
  const startDelta=stats.map((_,j)=>starts.reduce((n,a)=>n+Math.min(0,a.delta[j]),0));
  stats=stats.map((v,j)=>v+startDelta[j]);
  for(const a of starts)add({type:'start',step:a.step,choice:a.title,effect:'Work begins; finishes on '+dayLabel(a.end)+'.',gains:[],costs:describe(w,a.delta,-1),lost:0,population:alive});
  const i=r.deadlines.indexOf(t);
  if(i>=0){
   const hz=r.hazards[i],a=actions[i],factors=hz.threshold.map((v,j)=>({system:name(w,j),current:stats[j],minimum:v,risk:Math.max(0,v-stats[j])*WEIGHTS[j]})).filter(x=>x.risk>0);
   const direct=a.start<=t?hz.exposure[a.choice]:0;if(direct>0)factors.push({system:'Direct exposure from the selected action',risk:direct});
   // The fixed impact represents losses beyond the player's intervention
   // network. Further losses depend on the state at the forecast deadline.
   const fixed=Math.min(alive,hz.impact[0]);alive-=fixed;unavoidable+=fixed;
   const risk=factors.reduce((n,f)=>n+f.risk,0),extra=Math.min(alive,Math.round(alive*Math.min(100,risk)/100));alive-=extra;preventable+=extra;
   const lost=fixed+extra,why=factors.map(f=>f.minimum===undefined?f.system:f.system+' was '+f.current+'/100; the event needed '+f.minimum+'.').join(' ');
   const explanation=[fixed?fixed+' unavoidable '+(fixed===1?'loss':'losses')+'. '+hz.impact[1]:'',extra?extra+' additional '+(extra===1?'loss':'losses')+'. '+why:'No additional losses from the response.'].filter(Boolean).join(' ');
   add({type:'hazard',step:i,choice:hz.cause,effect:lost?lost+' lives lost. '+explanation:'No lives lost in this event.',why,unavoidableLost:fixed,preventableLost:extra,unfinished:a.end>t?{title:a.title,end:a.end}:null,gains:[],costs:[],lost,population:alive});
  }
  replay.push({strategyTime:t,stats:stats.map(clamp),population:population(initial,alive),completedActions:completedActions.map(a=>({...a})),active:actions.filter(a=>a.start<=t&&a.end>t).map(a=>({step:a.step,title:a.title,end:a.end})),events:daily});
 }
 const p=population(initial,alive),minimum=minimumLoss(w),bestPossible=initial-minimum;
 const damage={unavoidable,preventable,minimumLoss:minimum,bestPossible};
 return {complete:true,damage,plan:plan.map(a=>({choice:a.choice,start:a.start})),history:plan.map(a=>a.choice),stats:stats.map(clamp),completedActions,replay,events,population:p,ending:ending(p,bestPossible),score:p.percent,strategyTime:spec.horizon};
}
export function strategyView(w,day,plan=null){
 const spec=strategySpec(w),base={day,title:w.title,theme:w.theme,intro:w.id==='harvest'?'Over the next week, drought and a storm threaten Millbrook’s crops, deliveries and hospital.':w.intro,total:w.steps.length,labels:w.stats,strategy:spec};
 if(plan)return {...base,...simulateStrategy(w,plan),observations:[]};
 return {...base,complete:false,plan:null,history:[],completedActions:[],events:[],stats:[...w.initial],population:population(w.population??240,w.population??240),observations:observationsFor(w,[],{stats:w.initial,complete:false},true).map(o=>{if(!o.id.startsWith('report-'))return o;const i=Number(o.id.slice(7)),impact=strategyRules(w).hazards[i].impact;return impact[0]?{...o,text:o.text+' The survey also marks isolated areas outside the reachable response network.'}:o;})};
}
export function solutionFor(w,plan){
 const run=simulateStrategy(w,plan);
 if(run.population.alive!==run.damage.bestPossible)throw Error('Authored schedule does not reach the proven minimum loss');
 return {population:run.population,damage:run.damage,plan:run.plan,steps:run.plan.map((a,i)=>({step:i+1,location:strategySpec(w).tasks[i].location,choice:w.steps[i][2][a.choice][0],start:a.start,end:a.start+strategyRules(w).durations[i][a.choice]})).sort((a,b)=>a.start-b.start||a.step-b.step),tieNote:'This schedule reaches the minimum possible loss. Some damage is unavoidable in this fictional crisis. Other schedules may tie.'};
}
export const PRACTICE_SOLUTION=[{choice:2,start:3},{choice:2,start:0},{choice:2,start:0}];
