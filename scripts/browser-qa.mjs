import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdtemp,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {EFFECTS,decisionLocation} from '../public/world-state.mjs';
import {DAILY_CATALOG} from '../daily-catalog.mjs';
import {EXPEDITIONS} from '../public/expedition-scenes.mjs';
const scratch=await mkdtemp(join(tmpdir(),'butterfly-qa-'));const output='qa-screenshots';await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const errors=[];let server;
function assertPosition(actual,expected){assert.equal(actual.length,3);assert.ok(actual.every((n,i)=>Number.isFinite(n)&&Math.abs(n-expected[i])<1e-6),`Unexpected camera target ${actual}; expected ${expected}`);}
async function launch(day,port){
 server=spawn(process.execPath,['server.mjs'],{env:{...process.env,VERCEL:'',BLOB_READ_WRITE_TOKEN:'',NODE_ENV:'test',BUTTERFLY_TEST_DAY:day,DB_PATH:join(scratch,day+'.sqlite'),PORT:String(port)},stdio:'inherit'});
 const base='http://127.0.0.1:'+port;
 for(let i=0;i<50;i++){try{const r=await fetch(base+'/');if(r.ok)return base;}catch{}await new Promise(r=>setTimeout(r,150));}
 throw Error('Local server did not start');
}
async function stop(){if(server){const s=server;server=null;if(s.exitCode===null){const exit=new Promise(resolve=>s.once('exit',resolve));s.kill('SIGTERM');await exit;}}}
async function ready(page,theme){
 await page.waitForFunction(t=>{const d=window.__butterflyDiagnostics?.();return d?.theme===t&&d.triangles>1000;},theme,{timeout:40000});
 const d=await page.evaluate(()=>window.__butterflyDiagnostics());assert.ok(d.triangles>1000);assert.equal(d.near,.1);assert.equal(d.far,700);assert.equal(await page.locator('.pin,#markers,#steps').count(),0);return d;
}
async function run(base,theme,variant,viewport){
 const total=EFFECTS[theme].length;
 const context=await browser.newContext({viewport,reducedMotion:'reduce'});const page=await context.newPage();
 page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.stack);});page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log('BROWSER',m.text());});await page.goto(base);
 let first;try{first=await ready(page,theme);}catch(e){console.error(await page.evaluate(()=>({diagnostics:window.__butterflyDiagnostics?.(),scene:document.querySelector('#scene').innerText})));await page.screenshot({path:output+'/failure-'+theme+'.png'});throw e;}assert.equal(await page.locator('#edition,#stage,.worldinfo,#stats,progress').count(),0);assert.ok((await page.locator('#populationCount').textContent()).match(/^[\d,]+$/));assert.equal(await page.locator('#choices .choice').count(),3);assertPosition(first.target,decisionLocation(theme,0).pos);assert.equal(await page.locator('#briefing').isVisible(),true);assert.equal((await context.request.get(base+'/api/optimal')).status(),403);if(EXPEDITIONS[theme]){assert.equal(first.terrainShape,EXPEDITIONS[theme].shape);assert.equal(first.siteCount,10);assert.ok(first.detailCount>=200);}
 if(variant===0){
  await page.screenshot({path:output+'/'+theme+'-'+viewport.width+'-before.png'});
  await page.locator('#fieldnotes summary').click();await page.locator('#places button').first().click();assert.equal(await page.locator('#inspectCard').isVisible(),true);assert.equal(await page.locator('#places button').first().getAttribute('aria-pressed'),'true');await page.locator('#closeInspect').click();
  const beforeZoom=await page.evaluate(()=>window.__butterflyDiagnostics().camera);await page.locator('#zoomIn').click();const next=await page.evaluate(()=>window.__butterflyDiagnostics().camera);assert.notDeepEqual(next,beforeZoom);await page.locator('#home').click();await page.locator('#fieldnotes summary').click();await page.locator('#settingsToggle').click();await page.keyboard.press('Escape');assert.equal(await page.locator('#settings').isVisible(),false);if(viewport.width>760){await page.locator('#full').click();await page.waitForFunction(()=>document.fullscreenElement===document.querySelector('#viewport'));await page.waitForFunction(()=>document.querySelector('#full').getAttribute('aria-label')==='Exit fullscreen');await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.fullscreenElement);await page.waitForFunction(()=>document.querySelector('#full').getAttribute('aria-label')==='Fullscreen world');}
 }
 for(let step=0;step<total;step++){
  assert.equal(await page.locator('#choices .choice').count(),3);if(step===0){await page.locator('#fieldnotes summary').click();await page.locator('#decisionScroll').evaluate(el=>el.scrollTop=el.scrollHeight);}await page.locator('#choices .choice').nth(variant).click();
  const response=page.waitForResponse(r=>r.url().endsWith('/api/choice')&&r.request().method()==='POST');
  await page.locator('#commit').click();assert.equal((await response).status(),200);
  await page.waitForFunction(({id,n})=>{const d=window.__butterflyDiagnostics?.();return d?.history.length===n&&d.features?.[id]===true;},{id:EFFECTS[theme][step][variant],n:step+1});
  await page.waitForFunction(()=>window.__butterflyDiagnostics?.().phase==='idle'&&!document.querySelector('#fieldnotes').open);assert.equal(await page.locator('#decisionScroll').evaluate(el=>el.scrollTop),0);if(theme==='river')assert.equal(await page.evaluate(()=>window.__butterflyDiagnostics().unsafeAgents),0);
  if(step<total-1){const at=await page.evaluate(()=>window.__butterflyDiagnostics().target);assertPosition(at,decisionLocation(theme,step+1).pos);}
  if(step===1){const before=await page.evaluate(()=>window.__butterflyDiagnostics().history);await page.reload();await ready(page,theme);assert.deepEqual(await page.evaluate(()=>window.__butterflyDiagnostics().history),before);}
 }
 await page.waitForFunction(()=>document.querySelector('#progress').textContent.includes('RESOLVED'));
 assert.equal(await page.locator('#commit').isVisible(),false);assert.equal(await page.locator('#history').evaluate(el=>el.open),true);assert.equal(await page.locator('#lossSummary').isVisible(),true);
 const persisted=await context.request.get(base+'/api/daily');const data=await persisted.json();assert.equal(data.complete,true);assert.equal(data.history.length,total);assert.equal(await page.locator('#populationCount').textContent(),data.population.alive.toLocaleString('en-US'));assert.ok(data.population.alive<=data.population.initial);
 assert.equal(await page.locator('#solutionSection').isVisible(),true);assert.equal(await page.locator('#optimalContent').isVisible(),false);if(variant===0){await page.locator('#revealOptimal').click();await page.waitForFunction(n=>document.querySelector('#optimalSteps').children.length===n,total);assert.match(await page.locator('#optimalStatus').textContent(),/survive optimally/);assert.equal((await context.request.get(base+'/api/optimal')).status(),200);}
 const duplicate=await context.request.post(base+'/api/choice',{data:{day:data.day,step:0,choice:1}});assert.equal(duplicate.status(),409);
 const d=await page.evaluate(()=>window.__butterflyDiagnostics());for(let i=0;i<total;i++)assert.equal(d.features[EFFECTS[theme][i][variant]],true);
 if(variant===0){await page.screenshot({path:output+'/'+theme+'-'+viewport.width+'-after.png'});}
 if(variant===1){await page.screenshot({path:output+'/'+theme+'-mobile-after.png'});}
 console.log(theme+' variant '+variant+' complete: '+d.triangles+' triangles, '+d.calls+' draw calls; reload and daily lock passed');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'horizontal overflow');await context.close();
}
async function cinematic(base,theme,viewport){
 const ctx=await browser.newContext({viewport,reducedMotion:'no-preference'}),page=await ctx.newPage();
 page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.stack);});await page.goto(base);const first=await ready(page,theme);
 assertPosition(first.target,decisionLocation(theme,0).pos);
 await page.screenshot({path:output+'/'+theme+'-journey-start.png'});
 await page.locator('#choices .choice').first().click();await page.locator('#commit').click();
 await page.waitForFunction(()=>window.__butterflyDiagnostics?.().phase==='detail');assert.equal(await page.locator('#commit').isDisabled(),true);assert.equal(await page.locator('#briefing').isVisible(),false);assert.match(await page.locator('#question').textContent(),/Your decision:/);assert.equal(await page.locator('#lastEffect').isVisible(),true);assert.equal(await page.locator('.gesture').isVisible(),false);await page.waitForFunction(id=>window.__butterflyDiagnostics?.().features?.[id]===true,EFFECTS[theme][0][0]);if(theme==='river')await page.waitForFunction(()=>window.__butterflyDiagnostics?.().marshSpread>.1);await page.screenshot({path:output+'/'+theme+'-journey-detail.png'});
 await page.waitForFunction(()=>window.__butterflyDiagnostics?.().phase==='observe');
 await page.waitForFunction(id=>window.__butterflyDiagnostics?.().features?.[id]===true,EFFECTS[theme][0][0]);
 const high=await page.evaluate(()=>window.__butterflyDiagnostics());assert.ok(high.camera[1]>first.camera[1]+25);assert.equal(high.history.length,1);assert.ok(high.triangles>1000);
 await page.screenshot({path:output+'/'+theme+'-journey-overview.png'});
 await page.waitForFunction(()=>window.__butterflyDiagnostics?.().phase==='descend');
 await page.waitForFunction(()=>window.__butterflyDiagnostics?.().phase==='idle'&&document.querySelector('#progress').textContent.includes('2 /'));
 assertPosition(await page.evaluate(()=>window.__butterflyDiagnostics().target),decisionLocation(theme,1).pos);
 await page.screenshot({path:output+'/'+theme+'-journey-arrival.png'});
 await page.locator('#choices .choice').nth(1).click();await page.locator('#commit').click();await page.waitForFunction(()=>['approach','detail','rise'].includes(window.__butterflyDiagnostics?.().phase));
 await page.locator('#skip').click();
 await page.waitForFunction(()=>window.__butterflyDiagnostics?.().phase==='idle'&&document.querySelector('#progress').textContent.includes('3 /'));
 assertPosition(await page.evaluate(()=>window.__butterflyDiagnostics().target),decisionLocation(theme,2).pos);
 await page.reload();await ready(page,theme);assertPosition(await page.evaluate(()=>window.__butterflyDiagnostics().target),decisionLocation(theme,2).pos);
 assert.equal(await page.locator('.pin,#markers,#steps').count(),0);
 console.log(theme+' cinematic lift, overview, descent, skip and resume passed');await ctx.close();
}
try{
 let base=await launch('2026-12-14',3081);
 await cinematic(base,'river',{width:1440,height:900});
 for(let c=0;c<3;c++)await run(base,'river',c,c===0?{width:1440,height:900}:{width:390,height:844});
 const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),page=await ctx.newPage();
 page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await ready(page,'river');await page.locator('#mode').click();await ready(page,'village');assert.equal(await page.evaluate(()=>window.__butterflyDiagnostics().terrainShape),'millbrook');assert.equal(await page.locator('#decisionScroll').evaluate(el=>el.scrollTop),0);assert.equal(await page.locator('#fieldnotes').evaluate(el=>el.open),false);
 assert.match(await page.locator('#modeNote').textContent(),/Practice/);assert.match(await page.locator('#primaryClue').textContent(),/25 power/);await page.locator('#choices .choice').nth(1).click();await page.locator('#commit').click();await page.waitForFunction(()=>document.querySelector('#progress').textContent.includes('2 /'));assert.match(await page.locator('#outcomeChoice').textContent(),/7 lost/);await page.locator('#retryFirst').click();await page.waitForFunction(()=>document.querySelector('#progress').textContent.includes('1 /'));assert.equal(await page.locator('#populationCount').textContent(),'240');
 for(let i=0;i<3;i++){await page.locator('#choices .choice').first().click();await page.locator('#commit').click();await page.waitForFunction(n=>window.__butterflyDiagnostics?.().history.length===n,i+1);}
 await page.getByText('Restart tutorial',{exact:true}).click();assert.equal(await page.locator('#choices .choice').count(),3);await page.screenshot({path:output+'/tutorial-mobile.png'});await ctx.close();await stop();
 base=await launch('2026-12-13',3082);
 await cinematic(base,'space',{width:390,height:844});
 for(let c=0;c<3;c++)await run(base,'space',c,c===0?{width:1440,height:900}:{width:390,height:844});
 await stop();
 for(let i=0;i<DAILY_CATALOG.length;i++){
  const w=DAILY_CATALOG[i];base=await launch(w.day,3090+i);
  if(i===0||i===4)await cinematic(base,w.theme,i===0?{width:1440,height:900}:{width:390,height:844});
  for(let c=0;c<3;c++)await run(base,w.theme,c,c===0?{width:1440,height:900}:{width:390,height:844});
  await stop();
 }
 base=await launch('2026-12-22',3100);const response=await fetch(base+'/api/daily');assert.equal(response.status,404);await stop();
 assert.deepEqual(errors,[],'browser errors');console.log('Browser QA: all seven new worlds and their 210 action variants, legacy worlds, tutorial, reload, daily lock, cinematic and mobile overflow passed.');
}finally{await browser.close();await stop();await rm(scratch,{recursive:true,force:true});}
