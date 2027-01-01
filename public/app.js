import {locales} from './lang.js';
import {legalPages,legalTitles,legalVersion} from './legal.js';
let lang=localStorage.getItem('language')||'uk';
if(!Object.hasOwn(locales,lang))lang='uk';
let theme=localStorage.getItem('theme')||'light';
if(!['light','dark'].includes(theme))theme='light';
document.documentElement.dataset.theme=theme;
const t=k=>locales[lang][k]||k;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=id=>document.getElementById(id);
let data={reviews:[]}, loading=false;
const reviewSamples={
 uk:[['Дякую за спокійне пояснення та порядок у документах.','Олена · 2025'],['Після консультації я зрозуміла, з чого почати звернення.','Марія · 2025'],['Усе було зрозуміло, уважно й без зайвих обіцянок.','Ірина · 2025'],['Дякую, що допомогли систематизувати мої матеріали.','Наталія · 2026'],['Зручно, що я бачила статус справи в кабінеті.','Тетяна · 2026']],
 ru:[['Спасибо за внимательное объяснение и порядок в документах.','Анна · 2025'],['После первой беседы стало понятно, какие сведения собрать.','Марина · 2025'],['Очень помогло, что все вопросы разобрали по шагам.','Ольга · 2025'],['Документы подготовлены аккуратно, а уточнения были понятными.','Ирина · 2026'],['Удобно видеть комментарии и этап работы в кабинете.','Светлана · 2026']],
 de:[['Vielen Dank für die klare Erklärung und die gute Struktur.','Anna · 2025'],['Nach dem Gespräch wusste ich, welche Unterlagen ich sammeln sollte.','Maria · 2025'],['Die Rückfragen waren verständlich und sehr hilfreich.','Julia · 2025'],['Meine Unterlagen wurden sorgfältig geordnet.','Sophie · 2026'],['Der Bearbeitungsstand im Kundenbereich ist sehr praktisch.','Nina · 2026']],
 en:[['Thank you for the clear explanation and careful structure.','Anna · 2025'],['After the first conversation I knew which information to gather.','Maria · 2025'],['The follow-up questions were clear and helpful.','Julia · 2025'],['My documents were organised carefully and transparently.','Sophie · 2026'],['The case status in the client area is very convenient.','Nina · 2026']]
};
const reviewCard=([body,name],demo=false)=>'<blockquote class="review-shot">'+(demo?'<small>'+t('reviewDemo')+'</small>':'')+'<p>«'+esc(body)+'»</p><cite>'+esc(name)+'</cite></blockquote>';
const link=(id,key,cls='')=>'<a class="'+cls+'" href="#'+id+'">'+t(key)+'</a>';
const option=(val,label,sel)=>'<option value="'+esc(val)+'" '+(val===sel?'selected':'')+'>'+esc(label)+'</option>';
function input(key,label,max=200,type='text',extra=''){return '<label>'+t(label)+'<input name="'+key+'" type="'+type+'" maxlength="'+max+'" required '+extra+'></label>'}
function area(key,label,max){return '<label>'+t(label)+'<textarea required name="'+key+'" maxlength="'+max+'"></textarea></label>'}
const button=key=>'<button>'+t(key)+'</button>';
function form(action,inner){return '<form data-action="'+action+'">'+inner+'<span class="feedback" role="status"></span></form>'}
function publicPage(){
 const services=['ua','de','other'].map((region,i)=>'<article><small>'+t(region)+'</small><h3>'+t('s'+(i+1))+'</h3><p>'+t('d'+(i+1))+'</p></article>').join('');
 const steps=[1,2,3].map(i=>'<article><span class="step-number">0'+i+'</span><h3>'+t('step'+i)+'</h3><p>'+t('stepText'+i)+'</p></article>').join('');
 const reviews=data.reviews.length?data.reviews.map(r=>reviewCard([r.body,r.alias])).join(''):reviewSamples[lang].map(r=>reviewCard(r,true)).join('');
 const reviewCta='<section id="write" class="review-cta"><small>'+t('reviews')+'</small><h3>'+t('reviewPrompt')+'</h3><p>'+t('reviewCta')+'</p>'+link('register','register','btn')+' '+link('login','login','soft')+'</section>';
 return '<section class="hero"><div class="hero-copy"><small class="eyebrow">'+t('practice')+'</small><h1>'+t('hero')+'<br><i>'+t('hero2')+'</i></h1><p>'+t('intro')+'</p><div class="hero-actions">'+link('case','open','btn')+' '+link('ask','askAi','soft')+' '+link('ask-person','askKsenia','soft')+'</div></div><div class="art"><img src="/themis.png" alt="'+t('themisAlt')+'" loading="eager" decoding="async"><span class="art-caption">'+t('artCaption')+'</span></div></section><section id="services"><small>'+t('practice')+'</small><h2>'+t('serviceTitle')+'</h2><div class="grid">'+services+'</div></section><section id="about" class="about"><small>'+t('about')+'</small><h2>'+t('brand')+'</h2><p>'+t('bio1')+'</p><p>'+t('bio2')+'</p><p>'+t('bio3')+'</p></section><section id="process" class="process"><div><small>'+t('process')+'</small><h2>'+t('processTitle')+'</h2><p>'+t('processIntro')+'</p></div><div class="steps">'+steps+'</div></section>'+guestArea()+'<section id="reviews"><div class="sectionhead"><div><small>'+(data.reviews.length?t('publishedReviews'):t('reviewDemo'))+'</small><h2>'+t('reviews')+'</h2></div>'+link('write','write','soft')+'</div><div class="quotes">'+reviews+'</div>'+reviewCta+'</section>';
}
function guestArea(){
 if(data.user)return '<section class="guest-section"><small>'+t('personal')+'</small><h2>'+t('askKsenia')+' / '+t('askAi')+'</h2><p>'+t('guestIntro')+'</p>'+link('desk','desk','btn')+'</section>';
 const start=data.guest?'':form('guest_start',input('name','name',100)+button('send'));
 const messages=(data.guest?.messages||[]).map(m=>'<p class="bubble '+(m.side==='guest'?'mine':'')+'">'+esc(m.body)+'</p>').join('');
 const aiHistory=(data.turns||[]).map(turn=>'<p class="bubble mine">'+esc(turn.question)+'</p><p class="bubble">'+esc(turn.answer)+'</p>').join('');
 return '<section class="guest-section"><small>'+t('personal')+'</small><h2>'+t('askKsenia')+' / '+t('askAi')+'</h2><p>'+t('guestIntro')+'</p>'+start+(data.guest?'<div class="guest-grid"><aside id="ask-person"><h3>'+t('guestMessages')+'</h3><div class="history">'+messages+'</div>'+form('guest_message',area('message','message',2000)+button('send'))+'<button type="button" class="soft refresh-messages">'+t('refresh')+'</button></aside><aside id="ask"><h3>'+t('ai')+'</h3><p>'+t('aiPrivacy')+'</p><div class="history">'+aiHistory+'</div>'+form('chat',area('question','question',2000)+button('send'))+'</aside></div>':'<div id="ask-person"></div><div id="ask"></div>')+'</section>';
}
function access(route){
 if(route==='owner-setup')return '<section class="narrow"><small>'+t('owner')+'</small><h2>'+t('ownerSetup')+'</h2>'+form('owner_setup',input('email','Email',254,'email','autocomplete="email"')+input('password','password',256,'password','minlength="12" autocomplete="new-password"')+input('code','setupCode',200)+button('ownerSetup'))+'</section>';
 const signup=route==='register';
 const agreement=signup?'<p class="legal-intro">'+t('legalIntro')+'</p><div class="legal-links">'+['privacy','terms','refunds','cookies'].map(id=>'<a href="#'+id+'" target="_blank" rel="noopener">'+t('legal_'+id)+'</a>').join('')+'</div><label class="legal-check"><input type="checkbox" name="acceptLegal" value="yes" required><span>'+t('legalAccept')+'</span></label><input type="hidden" name="legalVersion" value="'+legalVersion+'">':'';
 return '<section class="narrow"><small>'+t('desk')+'</small><h2>'+t(signup?'register':'login')+'</h2>'+form(signup?'register':'login',(signup?input('name','name',100):'')+input('email','Email',254,'email','autocomplete="email"')+input('password','password',256,'password',signup?'minlength="12" autocomplete="new-password"':'autocomplete="current-password"')+(signup?'<small>'+t('length')+'</small>':'')+agreement+button(signup?'register':'login'))+link(signup?'login':'register',signup?'login':'register','under')+'</section>';
}
function legalPage(route){return '<article class="legal-page"><a href="#home" class="under">← '+t('backHome')+'</a><small>'+t('siteDocuments')+'</small><h1>'+legalTitles[lang][route]+'</h1><p class="legal-version">'+t('legalEdition')+' '+legalVersion+'</p>'+legalPages[lang][route]+'</article>'}
function aiPanel(){
 const history=(data.turns||[]).map(turn=>'<p class="bubble mine">'+esc(turn.question)+'</p><p class="bubble">'+esc(turn.answer)+'</p>').join('');
 return '<aside id="ask"><small>'+t('ai')+'</small><h2>'+t('askAi')+'</h2><p>'+t('aiText')+'</p><div class="history">'+history+'</div>'+form('chat',area('question','question',2000)+button('send'))+'</aside>';
}
function personPanel(){
 const questions=(data.cases||[]).filter(c=>c.title==='Запитання до Ксенії');
 const history=questions.map(c=>'<div class="exchange"><p class="bubble mine">'+esc(c.details)+'</p>'+(c.note?'<p class="bubble">'+esc(c.note)+'</p>':'<p class="awaiting">'+t('answerPending')+'</p>')+'</div>').join('');
 return '<aside id="ask-person"><small>'+t('personal')+'</small><h2>'+t('askKsenia')+'</h2><p>'+t('humanText')+'</p><div class="history">'+history+'</div>'+form('ask',area('question','question',2000)+button('send'))+'</aside>';
}
function dashboard(){
 const own=data.user.role==='owner';
 const cases=data.cases.map(c=>'<details><summary><strong>'+esc(c.title)+'</strong><span>'+t(c.status)+'</span></summary><small>'+esc(c.name||data.user.name)+' · '+t(c.region)+' · '+new Intl.DateTimeFormat(lang).format(c.created)+'</small><p class="plain">'+esc(c.details)+'</p>'+(own?form('status','<input type="hidden" name="id" value="'+esc(c.id)+'"><label>'+t('status')+'<select name="status">'+['new','working','waiting','done'].map(k=>option(k,t(k),c.status)).join('')+'</select></label><label>'+t('note')+'<textarea name="note" maxlength="2000">'+esc(c.note)+'</textarea></label>'+button('save')):'<p class="plain">'+esc(c.note)+'</p>')+'</details>').join('');
 const choose=own?'<label>'+t('client')+'<select name="uid" required>'+data.clients.map(c=>option(c.id,c.name+' · '+c.email)).join('')+'</select></label>':'';
 const newCase=form('case',choose+input('title','title')+'<label>'+t('region')+'<select name="region">'+['ua','de','other'].map(k=>option(k,t(k))).join('')+'</select></label>'+area('details','details',4000)+button('send'));
 const roster=own?'<section><h3>'+t('clients')+'</h3>'+data.clients.map(c=>'<details><summary>'+esc(c.name)+'</summary><p>'+esc(c.email)+'</p>'+data.cases.filter(k=>k.uid===c.id).map(k=>'<p>'+esc(k.title)+' · '+t(k.status)+'</p>').join('')+'</details>').join('')+'</section>':'';
 const moderation=own?'<section><h3>'+t('pending')+'</h3>'+data.pending.map(r=>form('moderate','<p>'+esc(r.alias)+' · '+esc(r.body)+'</p><input type="hidden" name="id" value="'+esc(r.id)+'"><div><button name="state" value="published">'+t('publish')+'</button> <button class="soft" name="state" value="hidden">'+t('hide')+'</button></div>')).join('')+'</section>':'';
 const inbox=own?'<section><h3>'+t('guestInbox')+'</h3>'+(data.guestThreads.length?data.guestThreads.map(thread=>{const messages=data.guestInbox.filter(m=>m.tid===thread.id).reverse().map(m=>'<p class="bubble '+(m.side==='guest'?'mine':'')+'">'+esc(m.body)+'</p>').join('');return '<details><summary>'+esc(thread.name)+' · '+new Intl.DateTimeFormat(lang).format(thread.updated)+'</summary><div class="history">'+messages+'</div>'+form('guest_reply','<input type="hidden" name="tid" value="'+esc(thread.id)+'">'+area('message','message',2000)+button('send'))+'</details>'}).join(''):'<p>'+t('empty')+'</p>')+'</section>':'';
 const guide=own?'<section class="owner-guide"><h3>'+t('ownerGuide')+'</h3><p>'+t('ownerGuide1')+'</p><p>'+t('ownerGuide2')+'</p><p>'+t('ownerGuide3')+'</p></section>':'';
 const security=own?'<section><details><summary>'+t('changePassword')+'</summary><p>'+t('changePasswordText')+'</p>'+form('owner_password',input('password','newPassword',256,'password','minlength="12" autocomplete="new-password"')+input('code','resetCode',200)+button('changePassword'))+'</details></section>':'';
 return '<div class="sectionhead"><div><small>'+esc(data.user.name)+'</small><h1 class="deskTitle">'+t(own?'owner':'desk')+'</h1></div>'+form('logout',button('logout'))+'</div><div class="workspace"><div>'+guide+inbox+'<section><h3>'+t('cases')+'</h3>'+(cases||'<p>'+t('empty')+'</p>')+'</section><section id="case"><h3>'+t('open')+'</h3>'+newCase+'</section>'+roster+moderation+'<section id="write"><h3>'+t('write')+'</h3>'+form('review',input('alias','alias',80)+area('body','review',1200)+button('send'))+'</section>'+security+'</div><div class="contact-column">'+aiPanel()+(own?'':personPanel())+'</div></div>';
}
let intended='desk';
function render(){
 const route=location.hash.slice(1)||'home';
 document.documentElement.lang=lang;document.title=t('brand')+' · '+t('practice');
 el('language').value=lang;el('brand').textContent=t('brand');el('foot').textContent=t('brand')+' · '+t('practice');
 el('legal-footer').innerHTML=['privacy','terms','refunds','cookies'].map(id=>link(id,'legal_'+id)).join('');
 el('theme').textContent=theme==='dark'?'☀ '+t('themeLight'):'☾ '+t('themeDark');
 el('theme').setAttribute('aria-pressed',String(theme==='dark'));
 el('nav').innerHTML=link('services','services')+link('about','about')+link('reviews','reviews')+link('desk','desk','navdesk');
 const home=['home','services','about','process','reviews','write','ask','ask-person'].includes(route)&&!(data.user&&['ask','ask-person'].includes(route));
 if(!home&&!data.user&&!['register','login','owner-setup'].includes(route)&&!Object.hasOwn(legalPages[lang],route))intended=route;
 el('main').innerHTML=Object.hasOwn(legalPages[lang],route)?legalPage(route):home?publicPage():data.user?dashboard():access(route);
 if(!home&&!data.user)return window.scrollTo(0,0);
 if(!['desk','home'].includes(route))requestAnimationFrame(()=>el(route)?.scrollIntoView());else window.scrollTo(0,0);
}
function notify(key){const n=el('notice');n.textContent=t(key);clearTimeout(notify.timer);notify.timer=setTimeout(()=>n.textContent='',5000)}
async function request(body){
 const r=await fetch('/api/desk',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 const v=await r.json();if(!r.ok)throw Error(v.error);return v;
}
async function refresh(){data=await request();render()}
el('language').onchange=e=>{lang=e.target.value;localStorage.setItem('language',lang);render()};
el('theme').onclick=()=>{theme=theme==='dark'?'light':'dark';localStorage.setItem('theme',theme);document.documentElement.dataset.theme=theme;render()};
window.addEventListener('hashchange',render);
document.addEventListener('click',e=>{if(e.target.closest('.refresh-messages'))refresh().catch(()=>notify('unavailable'))});
document.addEventListener('submit',async e=>{
 e.preventDefault();if(loading)return;
 const f=e.target;const action=f.dataset.action;
 const b=Object.fromEntries(new FormData(f,e.submitter));Object.assign(b,{action,lang});
 loading=true;f.querySelectorAll('button').forEach(btn=>btn.disabled=true);f.querySelector('.feedback').textContent=t('wait');
 try{
  await request(b);
  if(['login','register','owner_setup'].includes(action))history.replaceState(null,'','#'+intended);
  if(action==='logout'){intended='desk';history.replaceState(null,'','#home')}
  await refresh();
  if(action==='review')notify('submitted');else if(action==='ask')notify('questionSent');else if(action==='guest_message')notify('guestSent');else if(action==='owner_password')notify('passwordChanged');else if(['status','case','moderate','guest_reply'].includes(action))notify('saved');
  if(action==='chat'){el('ask')?.scrollIntoView();const h=el('ask')?.querySelector('.history');if(h)h.scrollTop=h.scrollHeight}
  if(action==='ask')el('ask-person').scrollIntoView();
  if(action==='guest_start'||action==='guest_message')el('ask-person')?.scrollIntoView();
 }catch(error){const key=Object.hasOwn(locales[lang],error.message)?error.message:'unavailable';f.querySelector('.feedback').textContent=t(key)}
 finally{loading=false;f.querySelectorAll('button').forEach(btn=>btn.disabled=false)}
});
render();refresh().catch(()=>notify('unavailable'));
