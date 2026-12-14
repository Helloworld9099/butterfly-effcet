import {test} from 'node:test';import assert from 'node:assert/strict';
import {worlds,play,legacyDailyWorld} from '../public/engine.mjs';
import {learningFor,optimalRoute,riskBreakdown} from '../public/learning.mjs';
import {DAILY_CATALOG} from '../daily-catalog.mjs';
test('tutorial observation and scoring agree',()=>{const w=worlds[0],b=learningFor(w,[]).briefing;assert.match(b.observations[0].text,/one quarter/);assert.match(b.observations.find(o=>o.id==='system-2').text,/around halfway/);assert.equal(b.options,undefined);const l=learningFor(w,[1]);assert.equal(l.last.lost,7);assert.match(l.last.why,/25 \/ 100.*40/);assert.match(l.briefing.observations[0].text,/power dial has dropped/);});
test('river market observations reveal conditions, not an option score',()=>{const w=legacyDailyWorld('2026-12-14'),l=learningFor(w,[0,0,1]);assert.match(l.briefing.observations[0].text,/crossing inspector/);assert.equal(l.briefing.options,undefined);assert.match(learningFor(w,[0,0,1,0]).last.why,/Flood protection/);});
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
