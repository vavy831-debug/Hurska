import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import handle from './api/desk.js';

const root=join(fileURLToPath(new URL('.',import.meta.url)),'dist');
const port=Number(process.env.PORT||3760);
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain'};
http.createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/api/desk')return handle(req,res);
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return}
 let decoded;
 try{decoded=decodeURIComponent(pathname)}catch{res.writeHead(400).end();return}
 const file=join(root,decoded.endsWith('/')?decoded+'index.html':decoded);
 const rel=relative(root,file);
 if(rel.startsWith('..')||rel.startsWith(sep)||rel.includes('..'+sep)){res.writeHead(403).end();return}
 try{
  const bytes=await readFile(file);
  res.setHeader('Content-Type',(types[extname(file)]||'application/octet-stream')+'; charset=utf-8');
  res.end(req.method==='HEAD'?undefined:bytes);
 }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('Hurska · http://127.0.0.1:'+port));
