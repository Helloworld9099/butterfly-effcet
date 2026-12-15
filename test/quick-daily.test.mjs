import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DAILY_CATALOG} from '../daily-catalog.mjs';
import {quickPlan,quickView,quickOptimal,savedResult,sealedView} from '../quick-daily.mjs';
import {strategySpec,planCheck,simulateStrategy} from '../public/strategy-engine.mjs';
import {optimalStrategy} from '../strategy-solutions.mjs';
for(const w of DAILY_CATALOG)test(w.title+' quick dispatch is playable and sealed',()=>{
 const initial=quickView(w,w.day),sealed=sealedView(w,w.day),best=quickOptimal(w);
 assert.equal(initial.strategy.tasks.length,10);assert.equal(initial.complete,false);
 assert.equal(sealed.locked,true);assert.equal(sealed.revealAt,new Date(Date.parse(w.day+'T00:00:00Z')+86400000).toISOString());
 for(const v of [initial,sealed]){assert.equal(v.replay,undefined);assert.equal(v.solution,undefined);assert.equal(v.plan,null);assert.equal(v.population.alive,w.population);}
 assert.equal(best.population.alive,w.population-best.damage.minimumLoss);
 assert.ok(best.population.alive<w.population);
 let worst=w.population;
 for(const choices of [Array(10).fill(0),Array(10).fill(1),Array(10).fill(2),best.plan.map(a=>a.choice)]){
  const r=quickView(w,w.day,choices);assert.ok(planCheck(r.strategy,r.plan).ok);assert.equal(r.completedActions.length,10);
  assert.deepEqual(savedResult(w,w.day,{version:3,choices}).population,r.population);worst=Math.min(worst,r.population.alive);
 }
 assert.ok(worst<best.population.alive);
 const old=optimalStrategy(w).plan;assert.deepEqual(savedResult(w,w.day,old).population,simulateStrategy(w,old).population);
 for(const bad of [null,[],Array(10).fill(3),Array(10).fill('0')])assert.throws(()=>quickPlan(w,bad));
});
