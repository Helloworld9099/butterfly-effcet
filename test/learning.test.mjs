import {test} from 'node:test';import assert from 'node:assert/strict';
import {worlds,play,legacyDailyWorld} from '../public/engine.mjs';
import {learningFor,optimalRoute,riskBreakdown} from '../public/learning.mjs';
import {DAILY_CATALOG} from '../daily-catalog.mjs';
test('tutorial warns about power before pumping and explains the exact seven lost',()=>{
 const w=worlds[0],b=learningFor(w,[]).briefing;
 assert.match(b.clue,/at least 40/);assert.match(b.options[1].warning,/Grid capacity/);
 const run=play(w,[1]),l=learningFor(w,[1],run);
 assert.equal(run.events[0].lost,7);assert.equal(run.population.alive,233);assert.match(l.last.why,/25 \/ 100.*40/);assert.ok(l.last.gains.some(x=>x.includes('Crop')));assert.ok(l.last.costs.some(x=>x.includes('Grid')));
 assert.match(l.briefing.clue,/depleted the hospital grid/);
});
test('legacy river commerce exposes both benefit and protection risk',()=>{
 const w=legacyDailyWorld('2026-12-14'),h=[0,0,1];const l=learningFor(w,h);
 assert.match(l.briefing.clue,/stronger flood protection/);assert.ok(l.briefing.options[0].gains.some(x=>x.includes('resources')));assert.match(l.briefing.options[0].warning,/Flood protection/);
 const event=learningFor(w,[...h,0]).last;assert.ok(event.factors.length);assert.match(event.why,/Flood protection/);
});
for(const w of [...worlds,legacyDailyWorld('2026-12-14'),...DAILY_CATALOG])test(w.title+' explanations match risk and optimal route replays',()=>{
 for(let c=0;c<3;c++){
  const h=Array(w.steps.length).fill(c),r=play(w,h),l=learningFor(w,h,r);
  assert.equal(l.lessons.length,h.length);
  for(let i=0;i<h.length;i++){const event=r.events[i];const sum=riskBreakdown(w,i,h[i],h,event.stats).reduce((n,x)=>n+x.risk,0);assert.ok(Math.abs(sum-event.risk)<1e-9,'Risk breakdown differs from scoring');assert.equal(l.lessons[i].lost,event.lost);}
 }
 const optimal=optimalRoute(w),replayed=play(w,optimal.history);
 assert.deepEqual(optimal.population,replayed.population);assert.equal(optimal.steps.length,w.steps.length);
 assert.deepEqual(optimal.steps.map(s=>s.choice),replayed.events.map(e=>e.choice));
 // Existing exhaustive tests establish a 100% route for each ten-step edition.
 // For legacy/practice, independently enumerate every path to confirm the max.
 if(w.steps.length<=6){let best=0;function walk(h){const s=play(w,h);if(s.complete){best=Math.max(best,s.population.alive);return;}for(let i=0;i<3;i++)walk([...h,i]);}walk([]);assert.equal(optimal.population.alive,best);}
 else assert.equal(optimal.population.alive,optimal.population.initial);
});
