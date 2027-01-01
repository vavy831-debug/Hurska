import {cp,mkdir,rm,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join,dirname} from 'node:path';
import {locales} from './public/lang.js';
import {legalPages,legalTitles,legalVersion} from './public/legal.js';
import {languages,publicRoutes,privateRoutes,pagePath,publicPage,siteNav,siteFooter,escapeHtml} from './public/site-pages.js';

const root=dirname(fileURLToPath(import.meta.url));
const output=join(root,'dist');
const origin='https://hurska.vercel.app';
const missing=new Set();
const t=lang=>key=>{
 if(locales[lang]?.[key])return locales[lang][key];
 missing.add(`${lang}:${key}`);
 return locales.uk[key]||key;
};
const xmlEscape=escapeHtml;
const url=(lang,route)=>origin+pagePath(lang,route);
const cleanText=html=>html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const descriptions={
 home:'intro',services:'d1',about:'bio1',process:'processIntro',reviews:'reviewCta',contact:'guestIntro',
 login:'practice',register:'practice',desk:'practice','owner-setup':'practice'
};
const titles={home:'practice',services:'serviceTitle',about:'about',process:'processTitle',reviews:'reviews',contact:'askKsenia',login:'login',register:'register',desk:'desk','owner-setup':'ownerSetup'};

function meta(lang,route){
 const translate=t(lang);
 const isLegal=Object.hasOwn(legalPages[lang],route);
 const title=isLegal?legalTitles[lang][route]:route==='home'?`${translate('brand')} · ${translate('practice')}`:`${translate(titles[route])} · ${translate('brand')}`;
 const rawDescription=isLegal?cleanText(legalPages[lang][route].match(/<p>(.*?)<\/p>/s)?.[1]||''):translate(descriptions[route]);
 return {title,description:rawDescription.slice(0,165)};
}
function legalPage(lang,route){
 const translate=t(lang);
 const body=legalPages[lang][route].replaceAll('href="#ask-person"',`href="${pagePath(lang,'contact')}#ask-person"`);
 return `<article class="legal-page">${`<a href="${pagePath(lang)}" class="under">← ${translate('backHome')}</a>`}<small>${translate('siteDocuments')}</small><h1>${legalTitles[lang][route]}</h1><p class="legal-version">${translate('legalEdition')} ${legalVersion}</p>${body}</article>`;
}
function accessPage(lang,route){
 const translate=t(lang);
 const heading=route==='owner-setup'?'ownerSetup':route==='desk'?'desk':route;
 if(route==='desk')return `<section class="narrow"><h1>${translate('desk')}</h1><p>${translate('wait')}</p></section>`;
 const signup=route==='register';
 const setup=route==='owner-setup';
 const formName=setup?'owner_setup':route;
 const name=signup?`<label>${translate('name')}<input name="name" required maxlength="100"></label>`:'';
 const email=`<label>Email<input type="email" name="email" required maxlength="254" autocomplete="email"></label>`;
 const password=`<label>${translate('password')}<input type="password" name="password" required minlength="${signup||setup?12:1}" maxlength="256" autocomplete="${signup||setup?'new-password':'current-password'}"></label>`;
 const code=setup?`<label>${translate('setupCode')}<input name="code" required maxlength="200"></label>`:'';
 const agreement=signup?`<p class="legal-intro">${translate('legalIntro')}</p><div class="legal-links">${['privacy','terms','refunds','cookies'].map(item=>`<a href="${pagePath(lang,item)}" target="_blank" rel="noopener">${translate('legal_'+item)}</a>`).join('')}</div><label class="legal-check"><input type="checkbox" name="acceptLegal" value="yes" required><span>${translate('legalAccept')}</span></label><input type="hidden" name="legalVersion" value="${legalVersion}">`:'';
 return `<section class="narrow"><small>${translate('desk')}</small><h1>${translate(heading)}</h1><form data-action="${formName}">${name}${email}${password}${code}${agreement}<button>${translate(setup?'ownerSetup':route)}</button><span class="feedback" role="status"></span></form>${setup?'':`<a class="under" href="${pagePath(lang,signup?'login':'register')}">${translate(signup?'login':'register')}</a>`}</section>`;
}
function documentPage(lang,route){
 const translate=t(lang);
 const {title,description}=meta(lang,route);
 const canonical=url(lang,route);
 const alternates=languages.map(other=>`<link rel="alternate" hreflang="${other}" href="${url(other,route)}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${url('uk',route)}">`;
 const isPrivate=privateRoutes.includes(route);
 const main=Object.hasOwn(legalPages[lang],route)?legalPage(lang,route):isPrivate?accessPage(lang,route):publicPage(lang,route,translate);
 return `<!doctype html>\n<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#173e38"><meta name="yandex-verification" content="b45bbc497c834a4e" /><link rel="icon" type="image/svg+xml" href="/favicon.svg"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}">${isPrivate?'<meta name="robots" content="noindex,follow">':''}<link rel="canonical" href="${canonical}">${alternates}<meta property="og:type" content="website"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${origin}/themis.png"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/reviews.css"><link rel="stylesheet" href="/enhancements.css"><script type="module" src="/app.js"></script></head><body><header><a href="${pagePath(lang)}" class="brand"><b>KG</b><span id="brand">${translate('brand')}</span></a><nav id="nav">${siteNav(lang,translate)}</nav><button id="theme" class="theme-switch" type="button" aria-label="Тема / Theme">☾ ${translate('themeDark')}</button><select id="language" aria-label="Мова / Language">${[['uk','Українська'],['ru','Русский'],['de','Deutsch'],['en','English']].map(([code,label])=>`<option value="${code}"${code===lang?' selected':''}>${label}</option>`).join('')}</select><nav class="language-links" aria-label="Languages">${languages.map(code=>`<a href="${pagePath(code,route)}" hreflang="${code}" lang="${code}"${code===lang?' aria-current="page"':''}>${code.toUpperCase()}</a>`).join('')}</nav></header><main id="main">${main}</main><footer><strong>KG</strong> <span id="foot">${translate('brand')} · ${translate('practice')}</span><nav id="legal-footer" aria-label="Site documents">${siteFooter(lang,translate)}</nav></footer><div id="notice" role="status"></div></body></html>\n`;
}
function rootPage(){
 const translate=t('uk');
 const title=`${translate('brand')} · ${translate('practice')}`;
 const description=translate('intro');
 const alternates=languages.map(lang=>`<link rel="alternate" hreflang="${lang}" href="${url(lang,'home')}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${url('uk','home')}">`;
 return `<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="yandex-verification" content="b45bbc497c834a4e" /><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><meta name="robots" content="noindex,follow"><link rel="canonical" href="${url('uk','home')}">${alternates}<meta property="og:type" content="website"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${url('uk','home')}"><meta property="og:image" content="${origin}/themis.png"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="stylesheet" href="/style.css"><script defer src="/legacy.js"></script></head><body><main class="narrow"><h1>${translate('brand')}</h1><p>${translate('intro')}</p><nav aria-label="Languages">${languages.map(lang=>`<p><a href="${pagePath(lang)}" hreflang="${lang}" lang="${lang}">${{uk:'Українська',ru:'Русский',de:'Deutsch',en:'English'}[lang]}</a></p>`).join('')}</nav></main></body></html>\n`;
}

function sitemap(){
 return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${publicRoutes.flatMap(route=>languages.map(lang=>`  <url><loc>${xmlEscape(url(lang,route))}</loc>${languages.map(other=>`<xhtml:link rel="alternate" hreflang="${other}" href="${xmlEscape(url(other,route))}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(url('uk',route))}"/></url>`)).join('\n')}\n</urlset>\n`;
}

await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
await cp(join(root,'public'),output,{recursive:true,filter:source=>!source.endsWith('index.html')});
for(const lang of languages){
 for(const route of [...publicRoutes,...privateRoutes]){
  const directory=join(output,lang,...(route==='home'?[]:[route]));
  await mkdir(directory,{recursive:true});
  await writeFile(join(directory,'index.html'),documentPage(lang,route));
 }
}
await writeFile(join(output,'index.html'),rootPage());
await writeFile(join(output,'robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
await writeFile(join(output,'sitemap.xml'),sitemap());
console.log(`Built ${languages.length*(publicRoutes.length+privateRoutes.length)} language pages; ${languages.length*publicRoutes.length} URLs in sitemap.`);
console.log(missing.size?`Missing translations (using uk): ${[...missing].join(', ')}`:'Missing translations: none.');
