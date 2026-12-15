import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {dayKey,play} from './public/engine.mjs';
import {dailyWorld,DEMO_WORLD} from './daily.mjs';
import {DAILY_CATALOG} from './daily-catalog.mjs';
import {quickView,quickPlan,quickOptimal,savedResult,sealedView} from './quick-daily.mjs';
import {learningFor,optimalRoute} from './public/learning.mjs';
import {blobStore,sqliteStore} from './storage.mjs';
let storage;
function store(){
 if(!storage){
  if(process.env.VERCEL&&!process.env.BLOB_READ_WRITE_TOKEN)throw Error('Progress storage is not configured');
  storage=process.env.VERCEL||process.env.BLOB_READ_WRITE_TOKEN?Promise.resolve(blobStore()):sqliteStore();
 }
 return storage;
}
const files={
 '/':[new URL('./public/index.html',import.meta.url),'text/html'],
 '/app.mjs':[new URL('./public/app.mjs',import.meta.url),'text/javascript'],
 '/engine.mjs':[new URL('./public/engine.mjs',import.meta.url),'text/javascript'],
 '/learning.mjs':[new URL('./public/learning.mjs',import.meta.url),'text/javascript'],
 '/observations.mjs':[new URL('./public/observations.mjs',import.meta.url),'text/javascript'],
 '/strategy-engine.mjs':[new URL('./public/strategy-engine.mjs',import.meta.url),'text/javascript'],
 '/strategy-ui.mjs':[new URL('./public/strategy-ui.mjs',import.meta.url),'text/javascript'],
 '/style.css':[new URL('./public/style.css',import.meta.url),'text/css'],
 '/branches.mjs':[new URL('./public/branches.mjs',import.meta.url),'text/javascript'],
 '/world-state.mjs':[new URL('./public/world-state.mjs',import.meta.url),'text/javascript'],
 '/expedition-scenes.mjs':[new URL('./public/expedition-scenes.mjs',import.meta.url),'text/javascript'],
 '/world.bundle.js':[new URL('./public/world.bundle.js',import.meta.url),'text/javascript']
};
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'private, no-store'});res.end(JSON.stringify(data));}
function playerId(req){return req.headers.cookie?.match(/(?:^|;\s*)be_player=([a-f0-9]{64})(?:;|$)/)?.[1];}
function identify(req,res){
 let id=playerId(req);
 if(!id){
  id=randomBytes(32).toString('hex');
  res.setHeader('Set-Cookie','be_player='+id+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000'+(process.env.VERCEL||process.env.NODE_ENV==='production'?'; Secure':''));
 }
 return id;
}
async function body(req){
 let value='';
 for await(const chunk of req){value+=chunk;if(value.length>2048)throw Error('Too large');}
 return JSON.parse(value);
}
// Only local test processes may select a deterministic fixture date.
function currentDay(){const fixture=process.env.BUTTERFLY_TEST_DAY;return !process.env.VERCEL&&process.env.NODE_ENV==='test'&&/^\d{4}-\d{2}-\d{2}$/.test(fixture||'')?fixture:dayKey();}
function view(day,history){
 const w=dailyWorld(day);
 if(!w)throw Error('No edition scheduled');
 const run=play(w,history);
 return {day,title:w.title,theme:w.theme,intro:w.intro,labels:w.stats,total:w.steps.length,history,...run,next:run.next?[run.next[0],null,run.next[2].map(o=>[o[0]])]:null,learning:learningFor(w,history,run)};
}
function demoView(choices=null){
 const result={...quickView(DEMO_WORLD,'Demo',choices),mode:'demo'};
 if(choices)result.solution=quickOptimal(DEMO_WORLD);
 return result;
}
export default async function handler(req,res){
 try{
  const url=new URL(req.url,'http://localhost'),path=url.pathname;
  res.setHeader('X-Content-Type-Options','nosniff');
  if(path==='/api/daily'&&req.method==='GET'){
   const day=currentDay();
   const w=dailyWorld(day);
   // The fallback requires neither a player cookie nor a progress store.
   if(!w)return json(res,200,demoView());
   const id=identify(req,res),db=await store();
   if(w.rulesVersion===3){const saved=await db.loadPlan(id,day);return json(res,200,saved?sealedView(w,day):quickView(w,day));}
   return json(res,200,view(day,await db.load(id,day)));
  }
  if(path==='/api/reveal'&&req.method==='GET'){
   const today=currentDay(),id=playerId(req),after=url.searchParams.get('after')||'';
   if(!id)return json(res,200,{result:null});
   // Only completed past editions are eligible, even if the client asks for today.
   const eligible=DAILY_CATALOG.filter(w=>w.day<today&&w.day>after).reverse();
   if(!eligible.length)return json(res,200,{result:null});
   const db=await store();for(const w of eligible){const saved=await db.loadPlan(id,w.day);if(saved)return json(res,200,{result:{...savedResult(w,w.day,saved),mode:'reveal'}});}
   return json(res,200,{result:null});
  }
  if(path==='/api/optimal'&&req.method==='GET'){
   const day=currentDay(),w=dailyWorld(day);if(!w)return json(res,404,{error:'No daily edition.'});
   const id=identify(req,res),db=await store();
   if(w.rulesVersion===3)return json(res,403,{error:'Today’s results and optimal choices unlock with the next daily edition.'});
   const history=await db.load(id,day);
   if(history.length!==w.steps.length)return json(res,403,{error:'Finish your daily attempt to reveal an optimal route.'});
   const solution=optimalRoute(w);
   return json(res,200,{day,...solution});
  }
  if(path==='/api/plan'&&req.method==='POST'){
   if(!req.headers['content-type']?.startsWith('application/json'))return json(res,415,{error:'JSON required'});
   let input;try{input=await body(req);}catch{return json(res,400,{error:'Invalid request'});}
   const day=currentDay(),w=dailyWorld(day);
   if(!w&&input?.day==='Demo'){
    try{quickPlan(DEMO_WORLD,input.choices);return json(res,200,demoView(input.choices));}catch{return json(res,400,{error:'Choose one action at every location.'});}
   }
   if(input?.day!==day||w?.rulesVersion!==3)return json(res,409,{error:'This edition is not accepting choices.'});
   try{quickPlan(w,input.choices);}catch{return json(res,400,{error:'Choose one action at every location.'});}
   const id=identify(req,res),db=await store(),saved={version:3,choices:[...input.choices]};
   if(!await db.commitPlan(id,day,saved))return json(res,409,{error:'Your daily choices are already sealed.'});
   return json(res,200,sealedView(w,day));
  }
  if(path==='/api/choice'&&req.method==='POST'){
   if(!req.headers['content-type']?.startsWith('application/json'))return json(res,415,{error:'JSON required'});
   let input;try{input=await body(req);}catch{return json(res,400,{error:'Invalid request'});}
   if(!input||typeof input!=='object')return json(res,400,{error:'Invalid request'});
   const id=identify(req,res),day=currentDay(),w=dailyWorld(day);
   if(input.day!==day)return json(res,409,{error:'The daily date has changed. Reload.'});
   if(!w)return json(res,404,{error:'Today’s new world has not been published yet.'});
   if(w.rulesVersion===3)return json(res,409,{error:'Schedule all actions and submit a complete plan.'});
   if(!Number.isInteger(input.choice)||input.choice<0||input.choice>2||!Number.isInteger(input.step)||input.step<0||input.step>=w.steps.length)return json(res,409,{error:'Decision already committed or invalid.'});
   const next=await (await store()).commit(id,day,input.step,input.choice);
   if(!next)return json(res,409,{error:'Decision already committed or invalid.'});
   return json(res,200,view(day,next));
  }
  if(req.method==='GET'&&files[path]){
   const [file,type]=files[path],content=await readFile(file);
   res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});return res.end(content);
  }
  if(path==='/favicon.ico'){res.writeHead(204);return res.end();}
  return json(res,404,{error:'Not found'});
 }catch(e){
  console.error('Request failed:',e?.name,e?.message);
  if(!res.headersSent)return json(res,503,{error:'Unable to load or save progress. Please try again.'});
  res.end();
 }
}
if(!process.env.VERCEL) createServer(handler).listen(Number(process.env.PORT||3000));
