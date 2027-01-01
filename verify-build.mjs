import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {languages,publicRoutes,privateRoutes,pagePath} from './public/site-pages.js';

const origin='https://hurska.vercel.app';
const root=new URL('./dist/',import.meta.url);
const read=async path=>readFile(new URL(path,root),'utf8');
const all=[...publicRoutes,...privateRoutes];
for(const lang of languages){
 for(const route of all){
  const path=pagePath(lang,route);
  const html=await read(path.slice(1)+'index.html');
  assert.match(html,new RegExp(`<html lang="${lang}"`),path);
  assert.match(html,/<main id="main">\S[\s\S]*?<\/main>/,path);
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path);
  assert.match(html,/<title>[^<]+<\/title>/,path);
  assert.match(html,/<meta name="description" content="[^"]+">/,path);
  assert.ok(html.includes(`<link rel="canonical" href="${origin}${path}">`),path);
  for(const other of languages)assert.ok(html.includes(`hreflang="${other}" href="${origin}${pagePath(other,route)}"`),path);
  assert.ok(html.includes(`hreflang="x-default" href="${origin}${pagePath('uk',route)}"`),path);
  for(const name of ['og:title','og:description','og:url','og:image'])assert.ok(html.includes(`property="${name}"`),path);
  assert.equal(html.includes('name="robots" content="noindex,follow"'),privateRoutes.includes(route),path);
  for(const href of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)){
   const [target,fragment]=href[1].split('#');
   if(!target.startsWith('/'))continue;
   const file=join(fileURLToPath(root),decodeURIComponent(target.slice(1)),target.endsWith('/')?'index.html':'');
   try{await stat(file)}catch{throw Error(`Broken link on ${path}: ${href[1]}`)}
   if(fragment){
    const targetHtml=target===path?html:await read(target.slice(1)+'index.html');
    assert.ok(targetHtml.includes(`id="${fragment}"`),`Missing anchor ${href[1]} on ${path}`);
   }
  }
 }
}
const robots=await read('robots.txt');
assert.match(robots,/User-agent: \*\nAllow: \/\n/);
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
const sitemap=await read('sitemap.xml');
assert.equal((sitemap.match(/<url>/g)||[]).length,languages.length*publicRoutes.length);
assert.equal((sitemap.match(/hreflang="x-default"/g)||[]).length,languages.length*publicRoutes.length);
const home=await read('index.html');
for(const lang of languages)assert.ok(home.includes(`href="${pagePath(lang)}"`));
assert.match(home,/<meta name="description" content="[^"]+">/);
assert.ok(home.includes(`hreflang="x-default" href="${origin}/uk/"`));
assert.ok(home.includes(`property="og:image" content="${origin}/themis.png"`));
console.log(`Verified ${languages.length*all.length} HTML files, ${languages.length*publicRoutes.length} sitemap URLs and internal links.`);
