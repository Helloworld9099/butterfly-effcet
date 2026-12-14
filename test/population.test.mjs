import {test} from 'node:test';
import assert from 'node:assert/strict';
import {worlds,legacyDailyWorld,play} from '../public/engine.mjs';
for(const w of [...worlds,legacyDailyWorld('2026-12-14'),legacyDailyWorld('2026-12-15')]){
 test(w.title+' population survival rules '+(w.rulesVersion??2),()=>{
  const initial=play(w,[]).population.initial;
  assert.ok(initial>0);
  assert.deepEqual(play(w,[]).population,{initial,alive:initial,lost:0,percent:100});
  let paths=0,min=initial,max=0;const totals=new Set();
  function visit(h,parent){
   const s=play(w,h),p=s.population;
   assert.ok(Number.isInteger(p.alive)&&p.alive>=0&&p.alive<=parent);
   assert.equal(p.lost,p.initial-p.alive);assert.equal(p.initial,initial);
   assert.equal(s.score,Math.round(p.alive/initial*1000)/10);
   assert.deepEqual(s,play(w,h));
   if(h.length){const event=s.events.at(-1);assert.equal(event.population,p.alive);assert.equal(event.lost,parent-p.alive);}
   if(s.complete){paths++;min=Math.min(min,p.alive);max=Math.max(max,p.alive);totals.add(p.alive);return;}
   assert.equal(s.next[2].length,3);for(let i=0;i<3;i++)visit([...h,i],p.alive);
  }
  visit([],initial);assert.equal(paths,3**w.steps.length);assert.ok(totals.size>1);assert.ok(max>min);console.log(w.title,'population',initial,'range',min,max,'distinct counts',totals.size,'paths',paths);
 });
}
