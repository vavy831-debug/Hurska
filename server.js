import http from 'node:http';
import {readFile} from 'node:fs/promises';
import handle from './api/desk.js';
const assets={'/':'index.html','/app.js':'app.js','/lang.js':'lang.js','/style.css':'style.css','/reviews.css':'reviews.css','/enhancements.css':'enhancements.css','/themis.png':'themis.png'};
const port=Number(process.env.PORT||3760);
http.createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/api/desk') return handle(req,res);
  if(!Object.hasOwn(assets,path)) {res.writeHead(404).end();return}
  const file=assets[path];
  const mime=file.endsWith('js')?'text/javascript':file.endsWith('css')?'text/css':file.endsWith('png')?'image/png':'text/html';
  res.setHeader('Content-Type',mime+'; charset=utf-8');
  try {res.end(await readFile(new URL('./public/'+file,import.meta.url)))} catch {res.writeHead(500).end()}
}).listen(port,'127.0.0.1',()=>console.log('Hurska · http://127.0.0.1:'+port));
