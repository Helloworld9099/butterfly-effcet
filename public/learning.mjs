import {play} from './engine.mjs';
// These describe the existing survival model. Scores and choice deltas are
// unchanged; the engine's actual risk remains authoritative.
const LEGACY={
 delta:[
  [[0,55,.18]],
  [[0,70,.16]],
  [[0,80,.25],[1,60,.15],[2,35,.15]],
  [[0,80,.23],[2,45,.12]],
  [[0,90,.40],[1,70,.20],[2,35,.24]],
  [[0,80,.15],[2,50,.20],[1,50,.10]]
 ],
 orbit:[
  [[0,70,.27]],
  [[0,70,.18],[1,60,.20]],
  [[0,65,.16],[1,50,.20],[2,45,.12]],
  [[0,75,.35],[1,60,.30]],
  [[0,70,.24],[1,45,.16],[2,60,.20]],
  [[0,75,.35],[1,55,.24],[2,60,.20]]
 ],
 harvest:[
  [[0,60,.20],[2,40,.20]],
  [[1,45,.18],[2,50,.25]],
  [[0,65,.18],[1,55,.32],[2,55,.30]]
 ]
};
function terms(w,i,c,h){
 if(w.hazards){const hz=w.hazards[i];return {thresholds:hz.threshold.map((t,j)=>[j,t,[.28,.19,.20][j]]),extra:hz.exposure[c],scale:1};}
 const thresholds=LEGACY[w.id][i].map(t=>[...t]);let extra=0,scale=1;
 if(w.id==='delta'){
  if(i===1&&c===0){thresholds.push([0,75,.12]);if(h[0]===1)extra=1.5;}
  if(i===2&&c===0)scale=.55;
  if(i===3&&c===0)thresholds.push([0,90,.20]);
 }
 return {thresholds,extra,scale};
}
function label(w,j){return w.id==='delta'?['Flood protection','Wetland health','Emergency resources'][j]:w.id==='harvest'?['Crop condition','Food & fuel reserves','Grid capacity'][j]:w.stats[j];}
export function riskBreakdown(w,i,c,h,stats){
 const {thresholds,extra,scale}=terms(w,i,c,h);
 const factors=thresholds.map(([j,t,weight])=>({system:label(w,j),current:stats[j],minimum:t,risk:Math.max(0,t-stats[j])*weight*scale})).filter(x=>x.risk>0);
 if(extra>0)factors.push({system:w.id==='delta'?'Downstream diversion from earlier levees':'Direct exposure from this action',risk:extra*scale});
 return factors.sort((a,b)=>b.risk-a.risk);
}
function condition(value,minimum){return value<minimum?'below the safe margin':value<minimum+12?'little headroom':'adequate for this threat';}
function changes(w,before,after){return before.map((value,j)=>({system:label(w,j),amount:after[j]-value})).filter(x=>x.amount!==0);}
const textChanges=(xs,sign)=>xs.filter(x=>sign*x.amount>0).map(x=>x.system+' '+(x.amount>0?'+':'')+x.amount);
function riskText(f){return f.minimum===undefined?f.system:f.system+' ended at '+f.current+' / 100; this event needed '+f.minimum+' or more.';}
function previousPayoff(w,h,i,event,initial){
 // Change ONE earlier decision, replay the same later option positions,
 // and compare this event using the same starting number of survivors.
 // This avoids attributing a smaller death count just to fewer people left.
 if(i===0)return null;
 let best=null;
 for(let j=0;j<i;j++)for(let alt=0;alt<3;alt++){
  if(alt===h[j])continue;
  const alternative=h.slice(0,i+1);alternative[j]=alt;
  const compared=play(w,alternative),e=compared.events[i];
  const losses=Math.round(initial*Math.max(0,Math.min(100,e.risk))/100);
  const prevented=losses-event.lost;if(prevented<=0||best&&prevented<=best.prevented)continue;
  const changed=compared.events[j];
  const original=play(w,h.slice(0,j+1)).events[j];
  const main=riskBreakdown(w,i,alternative[i],alternative,e.stats)[0];
  best={step:j+1,choice:original.choice,alternative:changed.choice,prevented,system:main?.system??e.cause,
   text:'Decision '+(j+1)+' ('+original.choice+') helped here: compared with '+changed.choice+', this event would have cost '+prevented+' more '+(prevented===1?'life':'lives')+' with the same later option positions and starting population.'};
 }
 return best;
}
export function explainEvent(w,h,run,i,withPayoff=true){
 const e=run.events[i],before=i?run.events[i-1].stats:w.initial,initial=i?run.events[i-1].population:run.population.initial;
 const delta=changes(w,before,e.stats),factors=riskBreakdown(w,i,h[i],h,e.stats);
 return {step:i+1,choice:e.choice,change:e.change,cascade:e.cascade,lost:e.lost,alive:e.population,
  gains:textChanges(delta,1),costs:textChanges(delta,-1),factors:factors.map(riskText),
  why:e.lost?(factors.length?factors.slice(0,3).map(riskText).join(' '):e.cause):'The population was protected during this event.',
  payoff:withPayoff?previousPayoff(w,h,i,e,initial):null};
}
function tutorialClue(h){
 if(h.length===0)return {question:'Millbrook is running out of water.',clue:'The fields are drying out, but the hospital depends on the same electrical grid. Power is at 50 / 100; at least 40 is needed during this emergency. Electric pumps use 25 power. Opening the reservoir threatens the food delivery road. Rationing buys time without either cost.'};
 if(h.length===1){const opening=['The reservoir watered the fields, but flooded the access road.','Pumping recovered the fields, but depleted the hospital grid.','Rationing preserved food and power while slowing crop recovery.'][h[0]];return {question:'A storm threatens the hospital and delivery route.',clue:opening+' Repairing the bridge restores access to food. A generator restores hospital power at a food-and-fuel cost. Drainage improves crops and access, but adds no power. The storm needs food reserves of 45 and grid capacity of 50.'};}
 return {question:'The food truck has arrived. How should it reach Millbrook?',clue:'The hospital still needs electricity, and food must reach the village. The main crossing uses a little power, the mountain route uses much more fuel, and ordering reserves restores power as well as food. If grid capacity falls below 35, fuel shortages delay delivery.'};
}
export function learningFor(w,h,run=play(w,h)){
 const last=h.length?explainEvent(w,h,run,h.length-1):null;
 if(run.complete){
  // At the ending, surface the biggest verified earlier-decision payoff.
  const lessons=run.events.map((_,i)=>explainEvent(w,h,run,i));
  const payoff=lessons.map(x=>x.payoff).filter(Boolean).sort((a,b)=>b.prevented-a.prevented)[0]??null;
  return {last,lessons,payoff,briefing:null};
 }
 const i=h.length,[question,clue]=run.next;
 const authored=w.id==='harvest'?tutorialClue(h):{question,clue};
 const limits=new Map();
 for(let c=0;c<3;c++)for(const [j,t] of terms(w,i,c,h).thresholds)limits.set(j,Math.max(limits.get(j)??0,t));
 const conditions=[...limits].map(([j,t])=>({system:label(w,j),value:run.stats[j],minimum:t,status:condition(run.stats[j],t)}));
 const options=run.next[2].map((o,c)=>{
  const projected=play(w,[...h,c]),e=projected.events.at(-1),delta=changes(w,run.stats,e.stats);
  const risks=riskBreakdown(w,i,c,h,e.stats);
  const warnings=[...new Set(risks.map(x=>x.system))];
  return {gains:textChanges(delta,1),costs:textChanges(delta,-1),warning:warnings.length?'At risk: '+warnings.join(', '):null,cascade:e.cascade||null};
 });
 const extra=w.id==='delta'&&i===3?'The market relies on usable streets. Reopening all roads demands stronger flood protection than opening controlled corridors. Check the crossing and protection conditions before committing.':w.id==='delta'&&i===2&&h[0]===0?'Your restored wetlands are now part of the flood defense. Preserving wetland health reduces the risk from rising groundwater.':'';
 return {last,briefing:{question:authored.question,clue:[authored.clue,extra].filter(Boolean).join(' '),conditions,options}};
}
// Exact maximum final population, not a greedy choice at each step. A full
// population is a proven upper bound, so a perfect path can end the search.
export function optimalRoute(w){
 const upper=play(w,[]).population.initial;let best=null;
 function visit(h){
  const s=play(w,h);
  if(best&&s.population.alive<=best.population.alive)return false;
  if(s.complete){best={history:[...h],population:s.population,run:s};return s.population.alive===upper;}
  for(let c=0;c<3;c++)if(visit([...h,c]))return true;
  return false;
 }
 visit([]);
 if(!best)throw Error('No complete route');
 const {history,population,run}=best;
 return {history,population,steps:history.map((c,i)=>{const before=play(w,history.slice(0,i));return {question:w.id==='harvest'?tutorialClue(history.slice(0,i)).question:before.next[0],letter:'ABC'[c],...explainEvent(w,history,run,i,false)};}),tieNote:'One population-maximizing route; other routes may achieve the same survival.'};
}
