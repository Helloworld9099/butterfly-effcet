import {test} from 'node:test';import assert from 'node:assert/strict';
import {DAILY_CATALOG} from '../daily-catalog.mjs';import {worlds} from '../public/engine.mjs';
import {strategySpec,planCheck,simulateStrategy,strategyView,solutionFor,PRACTICE_SOLUTION} from '../public/strategy-engine.mjs';import {optimalStrategy} from '../strategy-solutions.mjs';
import {PLACES,visualState,EFFECTS} from '../public/world-state.mjs';
for(const w of DAILY_CATALOG)test(w.title+' has an exact full-survival schedule and a valid crisis forecast',()=>{
 const spec=strategySpec(w),s=optimalStrategy(w);assert.equal(spec.tasks.length,10);assert.equal(spec.horizon,24);assert.equal(spec.crews,2);for(let i=0;i<10;i++)for(let a=0;a<3;a++)for(let b=0;b<3;b++){if(a===b)continue;const A=w.steps[i][2][a][1],B=w.steps[i][2][b][1];assert.ok(!(spec.tasks[i].options[a].duration<=spec.tasks[i].options[b].duration&&A.every((v,j)=>v>=B[j])&&w.hazards[i].exposure[a]<=w.hazards[i].exposure[b]),'Strictly dominated option: '+w.steps[i][2][b][0]);}assert.equal(s.population.alive,w.population);
 const run=simulateStrategy(w,s.plan);assert.deepEqual(run,simulateStrategy(w,s.plan));assert.equal(run.replay.length,25);assert.equal(run.completedActions.length,10);for(const frame of run.replay){const v=visualState(w.theme,run.history,frame.stats,false,frame.completedActions,{hour:frame.strategyTime,horizon:spec.horizon});assert.deepEqual(v.ids,frame.completedActions.map(a=>EFFECTS[w.theme][a.step][a.choice]));}
 assert.equal(run.events.filter(e=>e.type==='hazard').length,10);assert.equal(run.events.reduce((n,e)=>n+e.lost,0),run.population.lost);
 for(let i=1;i<run.replay.length;i++)assert.ok(run.replay[i].population.alive<=run.replay[i-1].population.alive);
 const view=strategyView(w,w.day);assert.equal(view.observations.length,13);assert.equal(view.plan,null);assert.equal(view.replay,undefined);assert.ok(view.observations.every(o=>PLACES[w.theme].some(p=>p.id===o.site)));
 assert.ok(!planCheck(spec,s.plan.map(a=>({...a,start:0}))).ok);
 assert.ok(!planCheck(spec,s.plan.map(a=>({...a,start:24}))).ok);
 const late=s.plan.map((a,i)=>({...a,start:spec.horizon-a.start-spec.tasks[i].options[a.choice].duration}));assert.ok(planCheck(spec,late).ok);assert.ok(simulateStrategy(w,late).population.alive<w.population);
 console.log(w.title,'certified',s.population.alive,'late mirrored',simulateStrategy(w,late).population.alive);
});
test('time and order change survival without changing choices',()=>{
 const w=worlds[0],best=solutionFor(w,PRACTICE_SOLUTION),late=PRACTICE_SOLUTION.map((a,i)=>({...a,start:a.start+5}));
 assert.equal(best.population.alive,240);assert.ok(simulateStrategy(w,late).population.alive<240);
 const run=simulateStrategy(w,PRACTICE_SOLUTION);assert.equal(run.replay[0].completedActions.length,0);assert.equal(run.replay[2].completedActions.length,2);assert.equal(run.replay[3].population.alive,240);
 assert.equal(strategySpec(w).tasks.length,3);
});
