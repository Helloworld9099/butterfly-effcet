// The deployed filesystem is read-only and ephemeral. Store each confirmed
// decision as an immutable snapshot; a duplicate step cannot overwrite it.
import {get, list, put} from '@vercel/blob';

export function blobStore(){
 const prefix=(id,day)=>'runs/v1/'+id+'/'+day+'/';
 const path=(id,day,n)=>prefix(id,day)+'step-'+String(n).padStart(3,'0')+'.json';
 async function read(id,day,n){
  const result=await get(path(id,day,n),{access:'private'});
  if(!result) return null;
  if(result.statusCode!==200||!result.stream) throw Error('Progress read failed');
  const h=await new Response(result.stream).json();
  if(!Array.isArray(h)||h.length!==n||h.some(x=>!Number.isInteger(x)||x<0||x>2)) throw Error('Invalid saved progress');
  return h;
 }
 return {
  async load(id,day){
   const {blobs}=await list({prefix:prefix(id,day),limit:100});
   const latest=Math.max(0,...blobs.map(b=>Number(b.pathname.match(/step-(\d+)\.json$/)?.[1]||0)));
   if(!latest) return [];
   const h=await read(id,day,latest);
   if(!h) throw Error('Progress unavailable');
   return h;
  },
  async commit(id,day,step,choice){
   const h=step===0?[]:await read(id,day,step);
   if(!h) return null;
   const next=[...h,choice];
   try{
    await put(path(id,day,next.length),JSON.stringify(next),{access:'private',addRandomSuffix:false,allowOverwrite:false,contentType:'application/json'});
    return next;
   }catch(error){
    // If another request already saved this step, reject the duplicate.
    const existing=await read(id,day,next.length);
    if(existing) return null;
    throw error;
   }
  }
 };
}
export async function sqliteStore(){
 const {DatabaseSync}=await import('node:sqlite');
 const db=new DatabaseSync(process.env.DB_PATH||'game.sqlite');
 db.exec('CREATE TABLE IF NOT EXISTS runs (player TEXT, day TEXT, history TEXT NOT NULL, PRIMARY KEY(player,day));');
 const get=db.prepare('SELECT history FROM runs WHERE player=? AND day=?'),start=db.prepare('INSERT OR IGNORE INTO runs VALUES (?,?,?)'),update=db.prepare('UPDATE runs SET history=? WHERE player=? AND day=? AND history=?');
 return {
  async load(id,day){return JSON.parse(get.get(id,day)?.history||'[]');},
  async commit(id,day,step,choice){
   start.run(id,day,'[]');
   const raw=get.get(id,day).history,h=JSON.parse(raw);
   if(h.length!==step)return null;
   const next=[...h,choice];
   return update.run(JSON.stringify(next),id,day,raw).changes?next:null;
  }
 };
}
