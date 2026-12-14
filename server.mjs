import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {worlds,dayKey,dailyWorld,play} from './public/engine.mjs';
const db=new DatabaseSync(process.env.DB_PATH||'game.sqlite');
db.exec('CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS runs (player TEXT, day TEXT, history TEXT NOT NULL, PRIMARY KEY(player,day));');
const find=db.prepare('SELECT id FROM players WHERE id=?'), create=db.prepare('INSERT INTO players VALUES (?)'), get=db.prepare('SELECT history FROM runs WHERE player=? AND day=?'), start=db.prepare('INSERT OR IGNORE INTO runs VALUES (?,?,?)'), update=db.prepare('UPDATE runs SET history=? WHERE player=? AND day=? AND history=?');
const files={'/':['index.html','text/html'], '/app.mjs':['app.mjs','text/javascript'], '/engine.mjs':['engine.mjs','text/javascript'], '/style.css':['style.css','text/css']};
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
function identify(req,res){let id=req.headers.cookie?.match(/(?:^|;\s*)be_player=([a-f0-9]{64})(?:;|$)/)?.[1];if(!id||!find.get(id)){id=randomBytes(32).toString('hex');create.run(id);res.setHeader('Set-Cookie','be_player='+id+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000'+(process.env.NODE_ENV==='production'?'; Secure':''));}return id;}
async function body(req){let value='';for await(const chunk of req){value+=chunk;if(value.length>2048)throw Error('Too large');}return JSON.parse(value);}
function view(day,history){const w=dailyWorld(day);return {day,title:w.title,theme:w.theme,intro:w.intro,labels:w.stats,total:w.steps.length,history,...play(w,history)};}
createServer(async(req,res)=>{try{
 const path=new URL(req.url,'http://localhost').pathname;
 res.setHeader('X-Content-Type-Options','nosniff');
 if(path==='/api/daily'&&req.method==='GET'){const id=identify(req,res),day=dayKey();start.run(id,day,'[]');return json(res,200,view(day,JSON.parse(get.get(id,day).history)));}
 if(path==='/api/choice'&&req.method==='POST'){
  if(!req.headers['content-type']?.startsWith('application/json'))return json(res,415,{error:'JSON required'});
  const input=await body(req),id=identify(req,res),day=dayKey();
  if(input.day!==day)return json(res,409,{error:'A new daily world is available. Reload.'});
  start.run(id,day,'[]');const raw=get.get(id,day).history,h=JSON.parse(raw),w=dailyWorld(day);
  if(!Number.isInteger(input.choice)||input.choice<0||input.choice>2||input.step!==h.length||h.length>=w.steps.length)return json(res,409,{error:'Decision already committed or invalid.'});
  const next=[...h,input.choice];if(!update.run(JSON.stringify(next),id,day,raw).changes)return json(res,409,{error:'Decision already committed.'});
  return json(res,200,view(day,next));
 }
 if(req.method==='GET'&&files[path]){const [name,type]=files[path];res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});return res.end(await readFile(new URL('./public/'+name,import.meta.url)));}
 json(res,404,{error:'Not found'});
}catch(e){if(!res.headersSent)json(res,400,{error:'Unable to process request'});else res.end();}}).listen(Number(process.env.PORT||3000));
