import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const page=new URL('./public/index.html',import.meta.url);
export default async function handler(req,res){
 const path=new URL(req.url,'http://localhost').pathname;
 if((req.method==='GET'||req.method==='HEAD')&&(path==='/'||path==='/index.html')){
  try{const html=await readFile(page);res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});return res.end(req.method==='HEAD'?undefined:html);}catch{res.writeHead(500);return res.end('Unable to load game');}
 }
 if(path==='/favicon.ico'){res.writeHead(204);return res.end();}
 res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('Not found');
}
if(!process.env.VERCEL)createServer(handler).listen(Number(process.env.PORT||3000));
