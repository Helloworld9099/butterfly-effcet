import {chromium} from 'playwright';
import {spawn} from 'node:child_process';import {mkdtemp,mkdir,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import assert from 'node:assert/strict';
import {DAILY_CATALOG} from '../daily-catalog.mjs';import {optimalStrategy} from '../strategy-solutions.mjs';
import {PRACTICE_SOLUTION,simulateStrategy,strategySpec} from '../public/strategy-engine.mjs';
import {worlds} from '../public/engine.mjs';import {EFFECTS} from '../public/world-state.mjs';
const scratch=await mkdtemp(join(tmpdir(),'butterfly-qa-')),output='qa-screenshots';await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
let server;const errors=[];
async function launch(day,port){server=spawn(process.execPath,['server.mjs'],{env:{...process.env,VERCEL:'',BLOB_READ_WRITE_TOKEN:'',NODE_ENV:'test',BUTTERFLY_TEST_DAY:day,DB_PATH:join(scratch,day+'.sqlite'),PORT:String(port)},stdio:'inherit'});const base='http://127.0.0.1:'+port;for(let i=0;i<80;i++){try{if((await fetch(base+'/')).ok)return base;}catch{}await new Promise(r=>setTimeout(r,150));}throw Error('Server did not start');}
async function stop(){if(server){const s=server;server=null;if(s.exitCode===null){const done=new Promise(r=>s.once('exit',r));s.kill('SIGTERM');await done;}}}
async function open(base,viewport,motion='reduce'){const ctx=await browser.newContext({viewport,reducedMotion:motion}),page=await ctx.newPage();page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.stack);});await page.goto(base);return {ctx,page};}
async function ready(page,theme){await page.waitForFunction(t=>{const d=window.__butterflyDiagnostics?.();return d?.theme===t&&d.triangles>1000;},theme,{timeout:40000});return page.evaluate(()=>window.__butterflyDiagnostics());}
async function setPlan(page,plan){for(let i=0;i<plan.length;i++){await page.getByRole('combobox',{name:'Jump to decision'}).selectOption(String(i));const card=page.locator('.taskCard:visible');await card.locator('.orderChoice').nth(plan[i].choice).click();await card.getByRole('combobox',{name:/ start day$/}).selectOption(String(plan[i].start));}}
async function strategy(base,w,index){
 const viewport=index%2?{width:390,height:844}:{width:1440,height:900};const {ctx,page}=await open(base,viewport,index===0?'no-preference':'reduce');
 try{
  const d=await ready(page,w.theme);assert.equal(d.observations,13);assert.equal(await page.locator('.taskCard').count(),10);assert.equal(await page.locator('.taskCard:visible').count(),1);assert.equal(await page.locator('.taskCard:visible .orderChoice').count(),3);assert.equal(await page.locator('.taskCard:visible .orderChoices + .decisionNavigation .decisionArrow').count(),2);assert.equal(await page.locator('.taskCard:visible .decisionNavigation').isVisible(),true);assert.equal(await page.locator('#strategyPanel > .bottomDetails').last().locator('summary').last().textContent(),'Investigate locations ↗');
  assert.equal(await page.locator('.choiceHint,#markers,.pin').count(),0);
  assert.equal(await page.locator('#commit').isDisabled(),true);
  assert.equal((await ctx.request.get(base+'/api/optimal')).status(),403);
  const before=await (await ctx.request.get(base+'/api/daily')).json();assert.equal(before.replay,undefined);assert.equal(before.plan,null);assert.ok(before.strategy.days>=7&&before.strategy.days<=30);assert.match(await page.locator('#strategyPanel h2').textContent(),/days/);
  for(const task of before.strategy.tasks){assert.equal(task.options.length,3);assert.ok(task.options.every(o=>o.duration>0));}
  await page.locator('.taskCard .smallAction').first().click();await page.waitForFunction(()=>!document.querySelector('#inspectCard').hidden);assert.ok((await page.locator('#inspectText').textContent()).length>20);await page.locator('#closeInspect').click();
  // A valid action selection can still violate the crew constraint.
  const best=optimalStrategy(w),bad=best.plan.map(a=>({...a,start:0}));
  assert.equal((await ctx.request.post(base+'/api/plan',{data:{day:w.day,plan:bad}})).status(),400);
  const plan=index%2?best.plan.map((a,i)=>({...a,start:before.strategy.horizon-a.start-before.strategy.tasks[i].options[a.choice].duration})):best.plan;
  await setPlan(page,plan);assert.equal(await page.locator('#commit').isEnabled(),true);await page.getByRole('button',{name:'Next decision',exact:true}).click();assert.equal(await page.getByRole('combobox',{name:'Jump to decision'}).inputValue(),'0');assert.equal(await page.locator('.taskCard:visible').getByRole('combobox',{name:/ start day$/}).inputValue(),String(plan[0].start));assert.equal(await page.locator('.taskCard:visible .orderChoice').nth(plan[0].choice).getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'Previous decision',exact:true}).click();assert.equal(await page.getByRole('combobox',{name:'Jump to decision'}).inputValue(),String(plan.length-1));await page.locator('.orderRow').first().click();const picked=Number(await page.getByRole('combobox',{name:'Jump to decision'}).inputValue());assert.equal(plan[picked].start,Math.min(...plan.map(a=>a.start)));assert.equal(await page.locator('.taskCard:visible').getByRole('combobox',{name:/ start day$/}).inputValue(),String(plan[picked].start));const shift=page.locator('.taskCard:visible .scheduleShift').nth(1);if(await shift.isEnabled()){await shift.click();assert.equal(await page.locator('.taskCard:visible').getByRole('combobox',{name:/ start day$/}).inputValue(),String(plan[picked].start+1));await page.locator('.taskCard:visible .scheduleShift').first().click();assert.equal(await page.locator('.taskCard:visible').getByRole('combobox',{name:/ start day$/}).inputValue(),String(plan[picked].start));}assert.equal(await page.locator('#commit').isEnabled(),true);
  if(index===0){await page.reload();await ready(page,w.theme);await page.waitForFunction(()=>!document.querySelector('#commit').disabled);assert.equal(await page.locator('.taskCard').first().getByRole('combobox',{name:/ start day$/}).inputValue(),String(plan[0].start));}
  await page.screenshot({path:output+'/'+w.id+'-plan.png'});
  const response=page.waitForResponse(r=>r.url().endsWith('/api/plan')&&r.request().method()==='POST');await page.locator('#commit').click();assert.equal((await response).status(),200);
  if(index===0){
   await page.waitForFunction(()=>document.querySelector('.replayClock')?.textContent.includes('Day 1 /'));
   await page.locator('.strategyActions button').first().click();const time=await page.locator('.replayClock').textContent();await page.waitForTimeout(250);assert.equal(await page.locator('.replayClock').textContent(),time);
   await page.screenshot({path:output+'/'+w.id+'-replay.png'});
   await page.getByRole('button',{name:'Skip to result',exact:true}).click();
  }
  await page.waitForFunction(()=>document.querySelector('#strategyPanel')?.textContent.includes('CRISIS RESOLVED'));
  const saved=await (await ctx.request.get(base+'/api/daily')).json(),expected=simulateStrategy(w,plan);assert.equal(saved.population.alive,expected.population.alive);assert.ok(saved.population.alive<saved.population.initial);assert.match(await page.locator('#strategyPanel').textContent(),/Damage assessment/);assert.equal(await page.locator('#strategyPanel > .bottomDetails .strategyHistory summary').textContent(),'Consequence timeline');assert.deepEqual(saved.plan,plan);assert.equal(await page.locator('#populationCount').textContent(),saved.population.alive.toLocaleString('en-US'));
  const final=await page.evaluate(()=>window.__butterflyDiagnostics());assert.equal(final.completedActions.length,10);for(const a of plan.map((p,i)=>({...p,step:i})))assert.equal(final.features[EFFECTS[w.theme][a.step][a.choice]],true);
  await page.getByRole('button',{name:'View optimal schedule',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.optimalSchedule')?.dataset.loaded==='true');
  assert.equal((await ctx.request.post(base+'/api/plan',{data:{day:w.day,plan:best.plan}})).status(),409);
  assert.equal((await ctx.request.post(base+'/api/choice',{data:{day:w.day,step:0,choice:1}})).status(),409);
  await page.reload();await ready(page,w.theme);await page.waitForFunction(()=>document.querySelector('#strategyPanel')?.textContent.includes('CRISIS RESOLVED'));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  await page.screenshot({path:output+'/'+w.id+'-result.png'});
  console.log(w.title+' strategy, renderer, reload, invalid plan, immutable attempt and optimal schedule passed');
 }finally{await ctx.close();}
}
try{
 let base=await launch('2026-12-14',3081);
 const {ctx,page}=await open(base,{width:390,height:844});await ready(page,'river');assert.equal(await page.locator('#choices .choice').count(),3);assert.equal(await page.locator('#decisionScroll > .bottomDetails > details').count(),2);for(const copy of ['Confirmed daily decisions cannot be undone.','One world / one chance','Save as many lives as possible.','Inspect the surroundings before you decide.'])assert.ok(!(await page.locator('body').innerText()).includes(copy));assert.equal(await page.locator('.choiceHint').count(),0);assert.equal(await page.evaluate(()=>window.__butterflyDiagnostics().observations),4);
 await page.locator('#fieldnotes summary').click();await page.locator('#places button').first().click();assert.match(await page.locator('#inspectText').textContent(),/Reeds hold pools/);await page.locator('#closeInspect').click();
 // Old edition is still an irreversible sequence and has no scheduling API.
 const r=await ctx.request.post(base+'/api/choice',{data:{day:'2026-12-14',step:0,choice:0}});assert.equal(r.status(),200);await page.reload();await ready(page,'river');assert.equal((await (await ctx.request.get(base+'/api/daily')).json()).history.length,1);
 await page.locator('#mode').click();await ready(page,'village');assert.equal(await page.locator('.taskCard').count(),3);await setPlan(page,PRACTICE_SOLUTION);await page.locator('#commit').click();await page.waitForFunction(()=>document.querySelector('#strategyPanel').textContent.includes('CRISIS RESOLVED'));assert.equal(await page.locator('#populationCount').textContent(),'235');await page.getByRole('button',{name:'View optimal schedule',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.optimalSchedule')?.dataset.loaded==='true');await page.getByRole('button',{name:'Plan again',exact:true}).click();assert.equal(await page.locator('.taskCard').count(),3);assert.equal(await page.locator('#commit').isDisabled(),true);await page.screenshot({path:output+'/practice-plan.png'});await ctx.close();await stop();
 // Run the post-calendar judge experience before the longer daily suite.
 base=await launch('2026-12-22',3100);
 const demoResponse=await fetch(base+'/api/daily');assert.equal(demoResponse.status,200);assert.equal(demoResponse.headers.get('set-cookie'),null);
 const demo=await demoResponse.json();assert.equal(demo.mode,'demo');assert.equal(demo.day,'Demo');assert.equal(demo.complete,false);assert.equal(demo.strategy.tasks.length,10);assert.equal(demo.demoSolution,undefined);
 assert.equal((await fetch(base+'/api/optimal')).status,404);
 const demoWorld=DAILY_CATALOG[0],demoBest=optimalStrategy(demoWorld);
 const d=await open(base,{width:1440,height:900});try{
  await ready(d.page,demoWorld.theme);assert.match(await d.page.locator('#strategyPanel').textContent(),/DEMO · REPLAY ANYTIME/);
  assert.equal((await d.ctx.request.post(base+'/api/plan',{data:{day:'Demo',plan:[]}})).status(),400);
  assert.equal((await d.ctx.request.post(base+'/api/plan',{data:{day:'2026-12-22',plan:demoBest.plan}})).status(),409);
  await setPlan(d.page,demoBest.plan);assert.equal(await d.page.locator('#commit').isEnabled(),true);
  await d.page.locator('#commit').click();await d.page.waitForFunction(()=>document.querySelector('#strategyPanel').textContent.includes('CRISIS RESOLVED'));
  assert.equal(await d.page.locator('#populationCount').textContent(),demoBest.population.alive.toLocaleString('en-US'));
  await d.page.getByRole('button',{name:'View optimal schedule',exact:true}).click();await d.page.waitForFunction(()=>document.querySelector('.optimalSchedule')?.dataset.loaded==='true');
  await d.page.screenshot({path:output+'/demo-result.png'});
  await d.page.getByRole('button',{name:'Plan again',exact:true}).click();await d.page.waitForFunction(()=>document.querySelectorAll('.taskCard').length===10);
  assert.equal(await d.page.locator('#commit').isDisabled(),true);
  const reverse=demoBest.plan.map((a,i)=>({...a,start:demo.strategy.horizon-a.start-demo.strategy.tasks[i].options[a.choice].duration}));
  await setPlan(d.page,reverse);await d.page.locator('#commit').click();await d.page.waitForFunction(()=>document.querySelector('#strategyPanel').textContent.includes('CRISIS RESOLVED'));
  assert.equal(await d.page.locator('#populationCount').textContent(),simulateStrategy(demoWorld,reverse).population.alive.toLocaleString('en-US'));
  await d.page.reload();await ready(d.page,demoWorld.theme);assert.equal(await d.page.locator('.taskCard').count(),10);
  assert.equal((await (await d.ctx.request.get(base+'/api/daily')).json()).plan,null);
  console.log('Post-calendar demo: default entry, full planning, optimal schedule, repeat play and reload passed');
 }finally{await d.ctx.close();await stop();}
 for(let i=0;i<DAILY_CATALOG.length;i++){const w=DAILY_CATALOG[i];base=await launch(w.day,3090+i);await strategy(base,w,i);await stop();}
 assert.deepEqual(errors,[]);console.log('Browser QA passed: seven strategy worlds, planning, playback, tutorial, legacy, demo fallback, optimal, duplicate rejection and mobile overflow.');
}finally{await browser.close();await stop();await rm(scratch,{recursive:true,force:true});}
