export const languages=['uk','ru','de','en'];
export const publicRoutes=['home','services','about','process','reviews','contact','privacy','terms','refunds','cookies'];
export const privateRoutes=['login','register','desk','owner-setup'];
export const pagePath=(lang,route='home')=>`/${lang}/${route==='home'?'':route+'/'}`;
export const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const routeFromPath=pathname=>{
 const parts=pathname.split('/').filter(Boolean);
 return {lang:languages.includes(parts[0])?parts[0]:'uk',route:parts[1]||'home'};
};

const reviewSamples={
 uk:[['Дякую за спокійне пояснення та порядок у документах.','Олена · 2025'],['Після консультації я зрозуміла, з чого почати звернення.','Марія · 2025'],['Усе було зрозуміло, уважно й без зайвих обіцянок.','Ірина · 2025'],['Дякую, що допомогли систематизувати мої матеріали.','Наталія · 2026'],['Зручно, що я бачила статус справи в кабінеті.','Тетяна · 2026']],
 ru:[['Спасибо за внимательное объяснение и порядок в документах.','Анна · 2025'],['После первой беседы стало понятно, какие сведения собрать.','Марина · 2025'],['Очень помогло, что все вопросы разобрали по шагам.','Ольга · 2025'],['Документы подготовлены аккуратно, а уточнения были понятными.','Ирина · 2026'],['Удобно видеть комментарии и этап работы в кабинете.','Светлана · 2026']],
 de:[['Vielen Dank für die klare Erklärung und die gute Struktur.','Anna · 2025'],['Nach dem Gespräch wusste ich, welche Unterlagen ich sammeln sollte.','Maria · 2025'],['Die Rückfragen waren verständlich und sehr hilfreich.','Julia · 2025'],['Meine Unterlagen wurden sorgfältig geordnet.','Sophie · 2026'],['Der Bearbeitungsstand im Kundenbereich ist sehr praktisch.','Nina · 2026']],
 en:[['Thank you for the clear explanation and careful structure.','Anna · 2025'],['After the first conversation I knew which information to gather.','Maria · 2025'],['The follow-up questions were clear and helpful.','Julia · 2025'],['My documents were organised carefully and transparently.','Sophie · 2026'],['The case status in the client area is very convenient.','Nina · 2026']]
};

export function siteLink(lang,route,label,cls='',fragment=''){
 return `<a class="${cls}" href="${pagePath(lang,route)}${fragment}">${label}</a>`;
}
export function siteNav(lang,t){
 return ['services','about','process','reviews'].map(route=>siteLink(lang,route,t(route))).join('')+siteLink(lang,'desk',t('desk'),'navdesk');
}
export function siteFooter(lang,t){
 return ['privacy','terms','refunds','cookies'].map(route=>siteLink(lang,route,t('legal_'+route))).join('');
}
function reviewCard(t,[body,name],demo=false){
 return `<blockquote class="review-shot">${demo?`<small>${t('reviewDemo')}</small>`:''}<p>«${escapeHtml(body)}»</p><cite>${escapeHtml(name)}</cite></blockquote>`;
}
function input(t,key,label,max=200){return `<label>${t(label)}<input name="${key}" maxlength="${max}" required></label>`}
function area(t,key,label,max){return `<label>${t(label)}<textarea required name="${key}" maxlength="${max}"></textarea></label>`}
function form(action,inner){return `<form data-action="${action}">${inner}<span class="feedback" role="status"></span></form>`}
function guestSection(lang,t,data,heading='h2',subheading='h3'){
 const start=data.guest?'':form('guest_start',input(t,'name','name',100)+`<button>${t('send')}</button>`);
 const messages=(data.guest?.messages||[]).map(message=>`<p class="bubble ${message.side==='guest'?'mine':''}">${escapeHtml(message.body)}</p>`).join('');
 const aiHistory=(data.turns||[]).map(turn=>`<p class="bubble mine">${escapeHtml(turn.question)}</p><p class="bubble">${escapeHtml(turn.answer)}</p>`).join('');
 const body=data.user?siteLink(lang,'desk',t('desk'),'btn'):start+(data.guest?`<div class="guest-grid"><aside id="ask-person"><${subheading}>${t('guestMessages')}</${subheading}><div class="history">${messages}</div>${form('guest_message',area(t,'message','message',2000)+`<button>${t('send')}</button>`)}<button type="button" class="soft refresh-messages">${t('refresh')}</button></aside><aside id="ask"><${subheading}>${t('ai')}</${subheading}><p>${t('aiPrivacy')}</p><div class="history">${aiHistory}</div>${form('chat',area(t,'question','question',2000)+`<button>${t('send')}</button>`)}</aside></div>`:'<div id="ask-person"></div><div id="ask"></div>');
 return `<section class="guest-section"><small>${t('personal')}</small><${heading}>${t('askKsenia')} / ${t('askAi')}</${heading}><p>${t('guestIntro')}</p>${body}</section>`;
}
export function publicSections(lang,t,data={reviews:[]},standalone=false){
 const h=standalone?'h1':'h2';
 const sub=standalone?'h2':'h3';
 const services=['ua','de','other'].map((region,index)=>`<article><small>${t(region)}</small><${sub}>${t('s'+(index+1))}</${sub}><p>${t('d'+(index+1))}</p></article>`).join('');
 const steps=[1,2,3].map(index=>`<article><span class="step-number">0${index}</span><${sub}>${t('step'+index)}</${sub}><p>${t('stepText'+index)}</p></article>`).join('');
 const reviews=data.reviews?.length?data.reviews.map(review=>reviewCard(t,[review.body,review.alias])).join(''):reviewSamples[lang].map(review=>reviewCard(t,review,true)).join('');
 const reviewCta=`<section id="write" class="review-cta"><small>${t('reviews')}</small><${sub}>${t('reviewPrompt')}</${sub}><p>${t('reviewCta')}</p>${siteLink(lang,'register',t('register'),'btn')} ${siteLink(lang,'login',t('login'),'soft')}</section>`;
 const hero=`<section class="hero"><div class="hero-copy"><small class="eyebrow">${t('practice')}</small><h1>${t('hero')}<br><i>${t('hero2')}</i></h1><p>${t('intro')}</p><div class="hero-actions">${siteLink(lang,'desk',t('open'),'btn')} ${siteLink(lang,'contact',t('askAi'),'soft','#ask')} ${siteLink(lang,'contact',t('askKsenia'),'soft','#ask-person')}</div></div><div class="art"><img src="/themis.png" alt="${t('themisAlt')}" loading="eager" decoding="async"><span class="art-caption">${t('artCaption')}</span></div></section>`;
 const serviceSection=`<section id="services"><small>${t('practice')}</small><${h}>${t('serviceTitle')}</${h}><div class="grid">${services}</div></section>`;
 const aboutSection=`<section id="about" class="about"><small>${t('about')}</small><${h}>${t('aboutName')}</${h}><p>${t('bio1')}</p><p>${t('bio2')}</p><p>${t('bio3')}</p></section>`;
 const processSection=`<section id="process" class="process"><div><small>${t('process')}</small><${h}>${t('processTitle')}</${h}><p>${t('processIntro')}</p></div><div class="steps">${steps}</div></section>`;
 const reviewsSection=`<section id="reviews"><div class="sectionhead"><div><small>${data.reviews?.length?t('publishedReviews'):t('reviewDemo')}</small><${h}>${t('reviews')}</${h}></div>${siteLink(lang,'reviews',t('write'),'soft','#write')}</div><div class="quotes">${reviews}</div>${reviewCta}</section>`;
 return {hero,services:serviceSection,about:aboutSection,process:processSection,contact:guestSection(lang,t,data,h,sub),reviews:reviewsSection};
}
export function publicPage(lang,route,t,data={reviews:[]}){
 if(route==='home'){
  const parts=publicSections(lang,t,data,false);
  return parts.hero+parts.services+parts.about+parts.process+parts.contact+parts.reviews;
 }
 return publicSections(lang,t,data,true)[route]||'';
}
