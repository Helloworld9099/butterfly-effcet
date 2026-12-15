import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {dayKey,play} from './public/engine.mjs';
import {dailyWorld,DEMO_WORLD} from './daily.mjs';
import {learningFor,optimalRoute} from './public/learning.mjs';
import {strategyView,strategySpec,planCheck} from './public/strategy-engine.mjs';
import {optimalStrategy} from './strategy-solutions.mjs';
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
function identify(req,res){
 let id=req.headers.cookie?.match(/(?:^|;\s*)be_player=([a-f0-9]{64})(?:;|$)/)?.[1];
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
function demoView(plan=null){
 const result={...strategyView(DEMO_WORLD,'Demo',plan),mode:'demo'};
 if(plan)result.demoSolution=optimalStrategy(DEMO_WORLD);
 return result;
}
export default async function handler(req,res){
 try{
  const path=new URL(req.url,'http://localhost').pathname;
  res.setHeader('X-Content-Type-Options','nosniff');
  if(path==='/api/daily'&&req.method==='GET'){
   const day=currentDay();
   const w=dailyWorld(day);
   // The fallback requires neither a player cookie nor a progress store.
   if(!w)return json(res,200,demoView());
   const id=identify(req,res),db=await store();
   return json(res,200,w.rulesVersion===3?strategyView(w,day,await db.loadPlan(id,day)):view(day,await db.load(id,day)));
  }
  if(path==='/api/optimal'&&req.method==='GET'){
   const day=currentDay(),w=dailyWorld(day);if(!w)return json(res,404,{error:'No daily edition.'});
   const id=identify(req,res),db=await store();
   if(w.rulesVersion===3){if(!await db.loadPlan(id,day))return json(res,403,{error:'Finish your daily plan before viewing a solution.'});return json(res,200,{day,...optimalStrategy(w)});}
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
    const check=planCheck(strategySpec(DEMO_WORLD),input.plan);if(!check.ok)return json(res,400,{error:check.error});
    const plan=input.plan.map(a=>({choice:a.choice,start:a.start}));
    return json(res,200,demoView(plan));
   }
   if(input?.day!==day||w?.rulesVersion!==3)return json(res,409,{error:'This edition is not accepting plans.'});
   const check=planCheck(strategySpec(w),input.plan);if(!check.ok)return json(res,400,{error:check.error});
   const plan=input.plan.map(a=>({choice:a.choice,start:a.start})),id=identify(req,res),db=await store();
   // Compute the complete deterministic result before the immutable write.
   const result=strategyView(w,day,plan);
   if(!await db.commitPlan(id,day,plan))return json(res,409,{error:'Your daily plan has already been submitted.'});
   return json(res,200,result);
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
