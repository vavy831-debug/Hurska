import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const port=3761;
const child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});
try{
 await new Promise((resolve,reject)=>{
  child.once('exit',code=>reject(Error(`Server exited: ${code}`)));
  child.stdout.once('data',resolve);
  child.stderr.once('data',chunk=>reject(Error(chunk.toString())));
 });
 for(const [path,expected] of [
  ['/ru/privacy/','Оператор данных'],
  ['/de/about/','Ksenia Hurska'],
  ['/robots.txt','Sitemap: https://hurska.vercel.app/sitemap.xml'],
  ['/sitemap.xml','https://hurska.vercel.app/uk/privacy/']
 ]){
  const response=await fetch(`http://127.0.0.1:${port}${path}`);
  assert.equal(response.status,200,path);
  assert.ok((await response.text()).includes(expected),path);
 }
 console.log('HTTP pages, robots.txt and sitemap.xml served from root.');
}finally{child.kill()}
