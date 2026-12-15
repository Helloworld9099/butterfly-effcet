import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DAILY_CATALOG} from '../daily-catalog.mjs';
import {dailyWorld,FIRST_NEW_DAY,LAST_AUTHORED_DAY,DEMO_WORLD} from '../daily.mjs';
import {legacyDailyWorld,play} from '../public/engine.mjs';
import {EXPEDITIONS,terrainHeight} from '../public/expedition-scenes.mjs';
import {EFFECTS,PLACES,decisionLocation,visualState} from '../public/world-state.mjs';
test('calendar is consecutive, unique, and never recycles a new edition',()=>{
 assert.equal(DAILY_CATALOG.length,7);assert.equal(FIRST_NEW_DAY,'2026-12-15');
 const seenThemes=new Set(),seenTitles=new Set(),seenPrompts=new Set(),shapes=new Set();
 DAILY_CATALOG.forEach((w,i)=>{
  assert.equal(w.day,new Date(Date.parse(FIRST_NEW_DAY+'T00:00:00Z')+i*86400000).toISOString().slice(0,10));
  assert.equal(dailyWorld(w.day),w);assert.ok(!seenThemes.has(w.theme)&&!seenTitles.has(w.title));
  seenThemes.add(w.theme);seenTitles.add(w.title);shapes.add(EXPEDITIONS[w.theme].shape);
  for(const [q] of w.steps){assert.ok(!seenPrompts.has(q),q);seenPrompts.add(q);}
 });
 assert.equal(shapes.size,DAILY_CATALOG.length);
 assert.equal(dailyWorld('2026-12-22'),null);assert.equal(dailyWorld('2027-01-01'),null);
 assert.deepEqual(dailyWorld('2026-12-14'),legacyDailyWorld('2026-12-14'));
 assert.equal(LAST_AUTHORED_DAY,'2026-12-21');assert.equal(DEMO_WORLD,DAILY_CATALOG[0]);assert.equal(DEMO_WORLD.rulesVersion,3);
});
for(const w of DAILY_CATALOG)test(w.title+' has 59,049 deterministic survival paths and a complete scene',()=>{
 const theme=w.theme,s=EXPEDITIONS[theme];assert.equal(w.steps.length,10);assert.equal(w.hazards.length,10);assert.equal(s.sites.length,10);assert.equal(EFFECTS[theme].flat().length,30);assert.equal(new Set(EFFECTS[theme].flat()).size,30);
 for(let i=0;i<10;i++){
  const p=decisionLocation(theme,i);assert.ok(p&&PLACES[theme].includes(p));assert.ok(p.pos.every(Number.isFinite));
  assert.ok(Number.isFinite(terrainHeight(theme,p.pos[0],p.pos[2])));
  assert.equal(new Set(w.steps[i][2].map(o=>o[0])).size,3);
 }
 const rule=w.branchRules[0],base=Array(rule.step).fill(0);base[rule.after]=rule.choice;const other=base.slice();other[rule.after]=(rule.choice+1)%3;assert.notEqual(play(w,base).next[0],play(w,other).next[0]);
 let leaves=0,best=0,worst=w.population;
 function visit(h,parent){
  const r=play(w,h),p=r.population;
  if(!Number.isSafeInteger(p.alive)||p.alive<0||p.alive>parent||p.lost!==w.population-p.alive||r.score!==Math.round(p.alive/w.population*1000)/10)throw Error('Invalid survival accounting '+h.join(''));
  if(h.length&&r.events.at(-1).lost!==parent-p.alive)throw Error('Inconsistent event losses');
  if(r.complete){leaves++;best=Math.max(best,p.alive);worst=Math.min(worst,p.alive);return;}
  if(r.next[2].length!==3)throw Error('Decision must have three choices');
  for(let c=0;c<3;c++)visit([...h,c],p.alive);
 }
 visit([],w.population);
 assert.equal(leaves,59049);assert.equal(best,w.population);assert.ok(worst<best);
 for(let c=0;c<3;c++){const h=Array(10).fill(c),r=play(w,h),v=visualState(theme,h,r.stats,true);assert.deepEqual(r,play(w,h));assert.deepEqual(v.ids,EFFECTS[theme].map(row=>row[c]));assert.ok(PLACES[theme].some(p=>p.id===v.focus));}
 console.log(w.day,w.title,leaves,'paths; survivors',worst,'to',best);
});
