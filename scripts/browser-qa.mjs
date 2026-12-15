import {chromium} from 'playwright';
import {mkdir,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
const {dailyVisitors,replay}=new Function(html.split('<script>')[1].split('// UI BOOT')[0]+'\nreturn {dailyVisitors,replay};')();
const day='2026-12-15',next='2026-12-16',date=new Date(day+'T12:00:00Z'),path=new URL('../public/index.html',import.meta.url).href;
await mkdir('qa-screenshots',{recursive:true});
const browser=await chromium.launch({headless:true});
const errors=[];
async function open(width,height,blocked=false){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.clock.install({time:date});
 if(blocked)await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('Disabled storage')}}));
 await page.goto(path);await page.locator('.choice').first().waitFor();return {context,page};
}
async function values(page){return page.locator('.resource .number').allTextContents().then(v=>v.map(Number));}
function find(day,fall){let found;function search(h){if(found)return;const s=replay(day,h);if(s.finished){if(s.fallen===fall)found=h;return;}for(let i=0;i<3;i++)if(!s.next.options[i].locked)search([...h,i]);}search([]);return found;}
async function pick(page,day,h,index){
 const before=replay(day,h.slice(0,index));if(before.next.branch){assert.equal(await page.locator('.branch-note').count(),1);assert.equal(await page.locator('.choice.locked').count(),before.next.options.filter(o=>o.locked).length);}await page.locator('.choice').nth(h[index]).click();const s=replay(day,h.slice(0,index+1));assert.deepEqual(await values(page),s.values);
 if(s.finished)await page.locator('#endTitle').waitFor();else{assert.equal(await page.locator('.choice.chosen').count(),1);assert.match(await page.locator('.feedback').textContent(),/[+-]\d/);await page.locator('.next').click();await page.getByText('Visitor '+(index+2)+' of 10',{exact:true}).waitFor();}
}
try{
 const desktop=await open(1366,900);const {page,context}=desktop;assert.deepEqual(await values(page),[50,50,50,50]);assert.equal(await page.locator('.choice').count(),3);
 assert.equal(await page.locator('.current-person').count(),1);assert.equal(await page.locator('.waiting-person').count(),4);assert.equal(await page.locator('.court-scene svg > g').last().getAttribute('class'),'current-person');const profiles=await page.locator('.court-scene svg > g').evaluateAll(gs=>gs.map(g=>[g.dataset.gender,g.dataset.hair,g.dataset.outfit,g.dataset.pose,g.dataset.prop].join('|')));assert.equal(new Set(profiles).size,5);assert.equal(await page.locator('.speech').count(),1);
 assert.ok(await page.locator('.track').first().evaluate(el=>el.clientHeight>el.clientWidth));
 assert.equal(await page.locator('.brand').textContent(),'Butterfly Effect');assert.ok(!(await page.locator('body').innerText()).includes('Daily reset · UTC'));assert.ok(!(await page.locator('body').innerText()).includes('Keep all four resources above zero.'));
 const effect=page.locator('.choice').first().locator('.choice-effects');assert.equal(await effect.isVisible(),false);await page.locator('.choice').first().hover();assert.equal(await effect.isVisible(),true);
 assert.equal(await page.locator('.visitor-name').textContent(),dailyVisitors(day)[0].name);await page.screenshot({path:'qa-screenshots/kingdom-desktop.png'});const firstFigure=await page.locator('.current-person').innerHTML();
 const good=find(day,false);await page.locator('#tutorial-tab').click();assert.equal(await page.locator('.waiting-person').count(),2);assert.deepEqual(await values(page),[50,50,50,50]);await page.locator('.choice').nth(0).click();await page.locator('.next').click();assert.match(await page.locator('.branch-note').textContent(),/trading relationship/);await page.locator('.choice').nth(1).click();await page.locator('.next').click();assert.match(await page.locator('.branch-note').textContent(),/upset traders/);await page.locator('.choice').nth(2).click();assert.equal(await page.locator('#endTitle').textContent(),'Tutorial complete');await page.getByRole('button',{name:'Replay tutorial'}).click();assert.deepEqual(await values(page),[50,50,50,50]);await page.locator('#daily-tab').click();assert.deepEqual(await values(page),[50,50,50,50]);await pick(page,day,good,0);await page.reload();assert.equal(await page.locator('.visitor-name').textContent(),dailyVisitors(day)[1].name);assert.notEqual(await page.locator('.current-person').innerHTML(),firstFigure);assert.deepEqual(await values(page),replay(day,good.slice(0,1)).values);
 for(let i=1;i<good.length;i++)await pick(page,day,good,i);
 assert.equal(await page.locator('.choice').count(),0);assert.equal(await page.locator('.final-value').count(),4);await page.screenshot({path:'qa-screenshots/kingdom-ending.png'});await page.reload();await page.locator('#endTitle').waitFor();assert.deepEqual(await values(page),replay(day,good).values);
 await page.clock.setSystemTime(new Date(next+'T12:00:00Z'));await page.clock.runFor(15001);await page.locator('.choice').first().waitFor();assert.deepEqual(await values(page),[50,50,50,50]);assert.equal(await page.locator('.visitor-name').textContent(),dailyVisitors(next)[0].name);await context.close();
 const mobile=await open(390,844);assert.equal(await mobile.page.locator('.visitor-name').textContent(),dailyVisitors(day)[0].name);assert.equal(await mobile.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.equal(await mobile.page.locator('.choice-effects').first().isVisible(),true);assert.ok(await mobile.page.locator('.choices').evaluate(el=>[...el.children].every(c=>Math.abs(c.getBoundingClientRect().top-el.children[0].getBoundingClientRect().top)<2)));await mobile.page.screenshot({path:'qa-screenshots/kingdom-mobile.png'});
 const bad=find(day,true);for(let i=0;i<bad.length;i++)await pick(mobile.page,day,bad,i);assert.equal(await mobile.page.locator('#endTitle').textContent(),'Your kingdom fell');assert.ok((await values(mobile.page)).includes(0));await mobile.page.reload();assert.equal(await mobile.page.locator('#endTitle').textContent(),'Your kingdom fell');await mobile.context.close();
 const fallback=await open(320,700,true);assert.match(await fallback.page.locator('#storageStatus').textContent(),/Storage unavailable/);assert.equal(await fallback.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);for(let i=0;i<good.length;i++)await pick(fallback.page,day,good,i);assert.equal(await fallback.page.locator('.choice').count(),0);await fallback.context.close();
 assert.deepEqual(errors,[]);console.log('Browser QA passed: desktop, phone, 320px, exact deltas, reload, completion, early failure, UTC rollover, and blocked storage.');
}finally{await browser.close();}
