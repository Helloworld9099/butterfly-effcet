import {chromium} from 'playwright';
import {spawn} from 'node:child_process';import {mkdtemp,mkdir,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import assert from 'node:assert/strict';
import {DAILY_CATALOG} from '../daily-catalog.mjs';import {quickView,quickOptimal} from '../quick-daily.mjs';
const scratch=await mkdtemp(join(tmpdir(),'butterfly-qa-')),output='qa-screenshots';await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
let server;const errors=[],base='http://127.0.0.1:3081';
async function launch(day){server=spawn(process.execPath,['server.mjs'],{env:{...process.env,VERCEL:'',BLOB_READ_WRITE_TOKEN:'',NODE_ENV:'test',BUTTERFLY_TEST_DAY:day,DB_PATH:join(scratch,'rotation.sqlite'),PORT:'3081'},stdio:'inherit'});for(let i=0;i<80;i++){try{if((await fetch(base+'/')).ok)return;}catch{}await new Promise(r=>setTimeout(r,150));}throw Error('Server did not start');}
async function stop(){if(server){const s=server;server=null;if(s.exitCode===null){const done=new Promise(r=>s.once('exit',r));s.kill('SIGTERM');await done;}}}
async function open(viewport){const ctx=await browser.newContext({viewport,reducedMotion:'reduce'}),page=await ctx.newPage();page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.stack);});await page.goto(base);return {ctx,page};}
async function ready(page,theme){await page.waitForFunction(t=>{const d=window.__butterflyDiagnostics?.();return d?.theme===t&&d.triangles>1000;},theme,{timeout:40000});}
async function pickLocation(page,i,marker=false){
 if(marker){await page.locator('.landmarkButton[data-task="'+i+'"]').click();}
 else{await page.locator('#locationMenu summary').click();await page.locator('#locationList button[data-task="'+i+'"]').click();}
 await page.locator('.quickChoice').first().waitFor();assert.equal(await page.locator('.quickChoice').count(),3);
}
async function choose(page,choices){
 for(let i=choices.length-1;i>=0;i--){await pickLocation(page,i);await page.locator('.quickChoice').nth(choices[i]).click();assert.equal(await page.locator('.decision').isVisible(),false);}
 await page.locator('#reviewOrders').click();await page.getByRole('heading',{name:'Ready to send your orders?'}).waitFor();
}
async function inspect(page){await page.getByRole('button',{name:'Inspect this location ↗'}).click();await page.locator('#inspectCard').waitFor();assert.ok((await page.locator('#inspectText').textContent()).length>20);await page.locator('#closeInspect').click();}
async function acknowledge(page,expected){
 await page.getByRole('button',{name:'Enter today’s world →'}).waitFor();assert.match(await page.locator('#strategyPanel h2').textContent(),new RegExp(expected.toLocaleString('en-US')+' survived'));await page.locator('.quickDetails summary').first().click();assert.match(await page.locator('.quickDetails').first().textContent(),/best achievable population/);await page.getByRole('button',{name:'Enter today’s world →'}).click();
}
try{
 await launch('2026-12-14');
 const legacy=await open({width:390,height:844});await ready(legacy.page,'river');assert.equal(await legacy.page.locator('#choices .choice').count(),3);
 const old=await legacy.ctx.request.post(base+'/api/choice',{data:{day:'2026-12-14',step:0,choice:0}});assert.equal(old.status(),200);await legacy.page.reload();await ready(legacy.page,'river');assert.equal((await (await legacy.ctx.request.get(base+'/api/daily')).json()).history.length,1);
 await legacy.page.locator('#mode').click();await ready(legacy.page,'village');await choose(legacy.page,[2,2,2]);await legacy.page.getByRole('button',{name:'Watch the result →'}).click();await legacy.page.getByRole('button',{name:'Play again'}).waitFor();assert.equal(await legacy.page.locator('#populationCount').textContent(),'235');await legacy.page.getByRole('button',{name:'Play again'}).click();await legacy.page.locator('#mapDispatch').waitFor();assert.equal(await legacy.page.locator('.decision').isVisible(),false);await legacy.ctx.close();await stop();
 let session,previous=null;
 for(let i=0;i<DAILY_CATALOG.length;i++){
  const w=DAILY_CATALOG[i];await launch(w.day);
  if(!session)session=await open({width:1440,height:900});else await session.page.reload();
  const {page,ctx}=session;
  if(previous){await acknowledge(page,previous.population.alive);}
  await ready(page,w.theme);await page.locator('#mapDispatch').waitFor();assert.equal(await page.locator('.decision').isVisible(),false);assert.equal(await page.locator('.landmarkButton').count(),10);assert.equal(await page.locator('.landmarkButton:visible').count(),10);
  assert.equal(await page.locator('.quickChoice').count(),0);assert.equal(await page.locator('.planningTimeline,.taskCard,.decisionNavigation').count(),0);assert.equal((await ctx.request.get(base+'/api/optimal')).status(),403);
  const initial=await (await ctx.request.get(base+'/api/daily')).json();assert.equal(initial.quick,true);assert.equal(initial.replay,undefined);assert.equal(initial.solution,undefined);
  if(i===0){await pickLocation(page,0,true);await inspect(page);await page.locator('.quickChoice').first().click();assert.equal(await page.locator('.decision').isVisible(),false);await pickLocation(page,0);assert.equal(await page.locator('.quickChoice').first().getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'Close decision'}).click();assert.equal(await page.locator('.decision').isVisible(),false);await page.screenshot({path:output+'/map-overview.png'});}
  if(i===1)await page.setViewportSize({width:390,height:844});
  if(i===2)await page.setViewportSize({width:1440,height:900});
  const choices=i%2?Array(10).fill(0):quickOptimal(w).plan.map(a=>a.choice);previous=quickView(w,w.day,choices);
  await choose(page,choices);await page.screenshot({path:output+'/'+w.id+'-choices.png'});
  const response=page.waitForResponse(r=>r.url().endsWith('/api/plan')&&r.request().method()==='POST');await page.getByRole('button',{name:'Submit today’s choices →'}).click();const sealed=await (await response).json();assert.equal(sealed.locked,true);assert.equal(sealed.replay,undefined);assert.equal(sealed.solution,undefined);assert.equal(sealed.population.alive,w.population);
  await page.getByRole('heading',{name:'Your world is in motion.'}).waitFor();assert.equal(await page.locator('.quickChoice').count(),0);
  assert.equal((await ctx.request.post(base+'/api/plan',{data:{day:w.day,choices}})).status(),409);assert.equal((await ctx.request.get(base+'/api/optimal')).status(),403);
  const reveal=await (await ctx.request.get(base+'/api/reveal?after='+(i?DAILY_CATALOG[i-1].day:''))).json();assert.equal(reveal.result,null);
  await page.reload();await page.getByRole('heading',{name:'Your world is in motion.'}).waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  console.log(w.title+' choice flow, immutable sealed result, rollover handoff and reload passed');await stop();
 }
 await launch('2026-12-22');await session.page.reload();await acknowledge(session.page,previous.population.alive);await ready(session.page,'ember');await session.page.locator('#mapDispatch').waitFor();
 assert.equal((await (await session.ctx.request.get(base+'/api/daily')).json()).mode,'demo');await session.ctx.close();
 const demo=await open({width:390,height:844});await ready(demo.page,'ember');await choose(demo.page,Array(10).fill(2));await demo.page.getByRole('button',{name:'Watch the result →'}).click();await demo.page.getByRole('button',{name:'Play again'}).waitFor();assert.match(await demo.page.locator('#strategyPanel h2').textContent(),/survived/);await demo.page.getByRole('button',{name:'Play again'}).click();await demo.page.locator('#mapDispatch').waitFor();assert.equal(await demo.page.locator('.decision').isVisible(),false);await demo.ctx.close();
 assert.deepEqual(errors,[]);console.log('Browser QA passed: legacy, practice, seven daily rollovers, sealed results, prior-day optimal, demo fallback and mobile.');
}finally{await browser.close();await stop();await rm(scratch,{recursive:true,force:true});}
