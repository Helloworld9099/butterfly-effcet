import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const source=html.split('<script>')[1].split('// UI BOOT')[0];
const {VISITORS,dailyVisitors,replay,ending,characterProfile,character,queueLayout,courtMarkup,replayTutorial,BALANCED,nondominated}=new Function(source+'\nreturn {VISITORS,dailyVisitors,replay,ending,characterProfile,character,queueLayout,courtMarkup,replayTutorial,BALANCED,nondominated};')();
test('single self-contained HTML, 320 different visitors and non-dominated tradeoffs',()=>{
 assert.equal(VISITORS.length,320);assert.equal(new Set(VISITORS.map(v=>v.name)).size,320);assert.equal(new Set(VISITORS.map(v=>v.request)).size,320);
 assert.doesNotMatch(html,/<script[^>]*\bsrc=|<link[^>]*stylesheet|<img\b/);
 for(const v of VISITORS){assert.equal(v.options.length,3);assert.equal(new Set(v.options.map(o=>o.text)).size,3);for(let i=0;i<3;i++){const a=v.options[i].delta;assert.equal(a.length,4);assert.ok(a.every(Number.isInteger)&&a.some(n=>n<0)&&a.some(n=>n>0));for(let j=0;j<3;j++)if(i!==j)assert.ok(!a.every((n,k)=>n>=v.options[j].delta[k]),v.name+' dominated');}}
});
test('32-day cycles contain all visitors with no next-day repeats for a year',()=>{
 const epoch=Math.floor(Date.UTC(2026,11,15)/86400000/32)*32,seen=new Set();
 for(let i=0;i<32;i++){const d=new Date((epoch+i)*86400000).toISOString().slice(0,10);for(const v of dailyVisitors(d)){assert.ok(!seen.has(v.id));seen.add(v.id);}}assert.equal(seen.size,320);
 for(let i=0;i<366;i++){const day=new Date(Date.UTC(2026,11,15+i)).toISOString().slice(0,10),next=new Date(Date.UTC(2026,11,16+i)).toISOString().slice(0,10),deck=dailyVisitors(day);assert.deepEqual(deck,dailyVisitors(day));assert.equal(deck.length,10);assert.equal(new Set(deck.map(v=>v.id)).size,10);assert.ok(deck.every(v=>!dailyVisitors(next).some(n=>n.id===v.id)));}
});
test('all reachable daily paths clamp resources and terminate on failure or visitor ten',()=>{
 const day='2026-12-15';assert.deepEqual(replay(day,[]).values,[50,50,50,50]);let fallen=0,survived=0;
 function walk(h){const s=replay(day,h);assert.ok(s.values.every(n=>Number.isInteger(n)&&n>=0&&n<=100));
  if(s.finished){if(s.fallen){fallen++;assert.ok(s.values.includes(0));assert.deepEqual(replay(day,[...h,0,1]),s);}else{survived++;assert.equal(s.step,10);assert.ok(ending(s.values));}return;}
  for(let c=0;c<3;c++)if(!s.next.options[c].locked)walk([...h,c]);
 }walk([]);assert.ok(fallen>0&&survived>0);console.log({fallen,survived});
});
test('reload reconstructs exact values and completed attempts cannot advance',()=>{
 const day='2026-12-15',a=replay(day,[0,1,2]);assert.deepEqual(replay(day,JSON.parse(JSON.stringify(a.history))),a);let s=replay(day,[]);while(!s.finished)s=replay(day,[...s.history,s.next.options.findIndex(o=>!o.locked)]);assert.equal(s.finished,true);assert.deepEqual(replay(day,[...s.history,2]),s);assert.equal(ending([80,40,20,60]),'Rich but Hated');
});

test('earlier actions produce different later requests, restrictions and discounts',()=>{
 const day='2026-12-15',states=[];
 for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++){const s=replay(day,[a,b,c],2);if(!s.finished)states.push(s);}
 const locked=states.find(s=>s.next.branch?.kind==='lock');assert.ok(locked);assert.ok(locked.next.context);assert.equal(locked.next.options.filter(o=>o.locked).length,1);
 const forbidden=locked.next.options.findIndex(o=>o.locked);assert.deepEqual(replay(day,[...locked.history,forbidden],2),locked);
 assert.ok(new Set(states.map(s=>JSON.stringify(s.next.branch))).size>1);
 let found=null;function search(h){if(found)return;const s=replay(day,h,2);if(s.finished)return;if(s.next.branch?.kind==='discount'){found=s;return;}for(let c=0;c<3;c++)if(!s.next.options[c].locked)search([...h,c]);}search([]);assert.ok(found);
 const b=found.next.branch,original=dailyVisitors(day)[found.step].options[b.option];assert.equal(found.next.options[b.option].delta.find((v,i)=>v!==original.delta[i])-original.delta.find((v,i)=>v!==found.next.options[b.option].delta[i]),3);
 const legacy=replay(day,locked.history,1);assert.equal(legacy.next.branch,undefined);assert.ok(legacy.next.options.every(o=>!o.locked));
});

test('all 320 characters have distinct visual profiles and 32 occupational props',()=>{
 const profiles=VISITORS.map(characterProfile);
 assert.equal(new Set(profiles.map(p=>JSON.stringify(p))).size,320);
 for(const [key,min] of [['gender',2],['hair',8],['outfit',6],['pose',5],['prop',32],['body',5]])assert.ok(new Set(profiles.map(p=>p[key])).size>=min,key);
 for(const v of VISITORS){assert.equal(character(v,290,322,1,true),character(v,290,322,1,true));assert.match(character(v,290,322,1,true),/class="held-prop"/);}
});
test('single-file line recedes behind one foreground visitor',()=>{
 const {lead,positions}=queueLayout(4);let previous=lead;
 for(const p of positions){assert.ok(p.x>previous.x&&p.feet<previous.feet&&p.scale<previous.scale);assert.ok(p.x-previous.x<35);previous=p;}
 const deck=dailyVisitors('2026-12-15'),svg=courtMarkup(deck,0);
 assert.equal((svg.match(/class="current-person"/g)||[]).length,1);assert.equal((svg.match(/class="waiting-person"/g)||[]).length,4);
 assert.ok(svg.lastIndexOf('class="current-person"')>svg.lastIndexOf('class="waiting-person"'));
 assert.equal((courtMarkup(deck,9).match(/class="waiting-person"/g)||[]).length,0);
});

test('100 scheduled days have unique audiences and fresh resources',()=>{const decks=new Set();for(let i=0;i<100;i++){const d=new Date(Date.UTC(2026,11,16+i)).toISOString().slice(0,10);const deck=dailyVisitors(d);assert.equal(deck.length,10);decks.add(deck.map(v=>v.id).sort((a,b)=>a-b).join(','));assert.deepEqual(replay(d,[]).values,[50,50,50,50]);}assert.equal(decks.size,100);assert.doesNotMatch(html,/DAILY COMPLETE/);});

test('new daily choices are equally weighted but not dominated',()=>{for(const options of BALANCED.values()){assert.ok(nondominated(options));assert.equal(new Set(options.map(o=>o.delta.reduce((a,b)=>a+b,0))).size,1);}});
test('all 27 tutorial paths teach two consequential followups',()=>{const outcomes=new Set();for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++){const first=replayTutorial([a]),second=replayTutorial([a,b]),end=replayTutorial([a,b,c]);assert.equal(first.next.options.length,3);assert.equal(second.next.options.length,3);assert.ok(first.next.context&&second.next.context);assert.equal(end.step,3);assert.ok(end.finished&&end.values.every(n=>n>0));outcomes.add(end.values.join(','));}assert.ok(outcomes.size>10);assert.deepEqual(replayTutorial([]).values,[50,50,50,50]);});
