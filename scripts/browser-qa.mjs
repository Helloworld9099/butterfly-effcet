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
function find(day,fall){let found;function search(h){if(found)return;const s=replay(day,h);if(s.finished){if(s.fallen===fall)found=h;return;}for(let i=0;i<3;i++)search([...h,i]);}search([]);return found;}
async function pick(page,day,h,index){
 await page.locator('.choice').nth(h[index]).click();const s=replay(day,h.slice(0,index+1));assert.deepEqual(await values(page),s.values);
 if(s.finished)await page.locator('#endTitle').waitFor();else{assert.equal(await page.locator('.choice.chosen').count(),1);assert.match(await page.locator('.feedback').textContent(),/[+-]\d/);await page.locator('.next').click();await page.getByText('Visitor '+(index+2)+' of 10',{exact:true}).waitFor();}
}
try{
 const desktop=await open(1366,900);const {page,context}=desktop;assert.deepEqual(await values(page),[50,50,50,50]);assert.equal(await page.locator('.choice').count(),3);
 assert.equal(await page.locator('.visitor-name').textContent(),dailyVisitors(day)[0].name);await page.screenshot({path:'qa-screenshots/kingdom-desktop.png'});
 const good=find(day,false);await pick(page,day,good,0);await page.reload();assert.equal(await page.locator('.visitor-name').textContent(),dailyVisitors(day)[1].name);assert.deepEqual(await values(page),replay(day,good.slice(0,1)).values);
 for(let i=1;i<good.length;i++)await pick(page,day,good,i);
 assert.equal(await page.locator('.choice').count(),0);assert.equal(await page.locator('.final-value').count(),4);await page.screenshot({path:'qa-screenshots/kingdom-ending.png'});await page.reload();await page.locator('#endTitle').waitFor();assert.deepEqual(await values(page),replay(day,good).values);
 await page.clock.setSystemTime(new Date(next+'T12:00:00Z'));await page.clock.runFor(15001);await page.locator('.choice').first().waitFor();assert.deepEqual(await values(page),[50,50,50,50]);assert.equal(await page.locator('.visitor-name').textContent(),dailyVisitors(next)[0].name);await context.close();
 const mobile=await open(390,844);assert.equal(await mobile.page.locator('.visitor-name').textContent(),dailyVisitors(day)[0].name);assert.equal(await mobile.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await mobile.page.screenshot({path:'qa-screenshots/kingdom-mobile.png'});
 const bad=find(day,true);for(let i=0;i<bad.length;i++)await pick(mobile.page,day,bad,i);assert.equal(await mobile.page.locator('#endTitle').textContent(),'Your kingdom fell');assert.ok((await values(mobile.page)).includes(0));await mobile.page.reload();assert.equal(await mobile.page.locator('#endTitle').textContent(),'Your kingdom fell');await mobile.context.close();
 const fallback=await open(320,700,true);assert.match(await fallback.page.locator('#storageStatus').textContent(),/Storage unavailable/);assert.equal(await fallback.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);for(let i=0;i<good.length;i++)await pick(fallback.page,day,good,i);assert.equal(await fallback.page.locator('.choice').count(),0);await fallback.context.close();
 assert.deepEqual(errors,[]);console.log('Browser QA passed: desktop, phone, 320px, exact deltas, reload, completion, early failure, UTC rollover, and blocked storage.');
}finally{await browser.close();}
