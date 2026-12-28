import {locales} from './lang.js';
let lang=localStorage.getItem('language')||'uk';
if(!Object.hasOwn(locales,lang))lang='uk';
const t=k=>locales[lang][k]||k;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=id=>document.getElementById(id);
let data={reviews:[]}, loading=false;
const link=(id,key,cls='')=>'<a class="'+cls+'" href="#'+id+'">'+t(key)+'</a>';
const option=(val,label,sel)=>'<option value="'+esc(val)+'" '+(val===sel?'selected':'')+'>'+esc(label)+'</option>';
function input(key,label,max=200,type='text',extra=''){return '<label>'+t(label)+'<input name="'+key+'" type="'+type+'" maxlength="'+max+'" required '+extra+'></label>'}
function area(key,label,max){return '<label>'+t(label)+'<textarea required name="'+key+'" maxlength="'+max+'"></textarea></label>'}
const button=key=>'<button>'+t(key)+'</button>';
function form(action,inner){return '<form data-action="'+action+'">'+inner+'<span class="feedback" role="status"></span></form>'}
function publicPage(){
 const services=['ua','de','other'].map((region,i)=>'<article><small>'+t(region)+'</small><h3>'+t('s'+(i+1))+'</h3><p>'+t('d'+(i+1))+'</p></article>').join('');
 const reviews=data.reviews.length?data.reviews.map(r=>[r.body,r.alias]):[[t('r1'),t('sample')],[t('r2'),t('sample')]];
 return '<section class="hero"><div><small>'+t('practice')+'</small><h1>'+t('hero')+'<br><i>'+t('hero2')+'</i></h1><p>'+t('intro')+'</p>'+link('case','open','btn')+' '+link('ask','ask','soft')+'</div><div class="art" aria-hidden="true"><div class="folio back"></div><div class="folio paper"><em>KG</em><hr><hr><hr></div><div class="folio front"><i>KG</i><span>HURSKA</span></div></div></section><section id="services"><small>'+t('practice')+'</small><h2>'+t('serviceTitle')+'</h2><div class="grid">'+services+'</div></section><section id="reviews"><div class="sectionhead"><h2>'+t('reviews')+'</h2>'+link('write','write','soft')+'</div><div class="quotes">'+reviews.map(([body,name])=>'<blockquote>«'+esc(body)+'»<cite>'+esc(name)+'</cite></blockquote>').join('')+'</div></section>';
}
function access(route){
 const signup=route==='register';
 return '<section class="narrow"><small>'+t('desk')+'</small><h2>'+t(signup?'register':'login')+'</h2>'+form(signup?'register':'login',(signup?input('name','name',100):'')+input('email','Email',254,'email','autocomplete="email"')+input('password','password',256,'password',signup?'minlength="12" autocomplete="new-password"':'autocomplete="current-password"')+(signup?'<small>'+t('length')+'</small>':'')+button(signup?'register':'login'))+link(signup?'login':'register',signup?'login':'register','under')+'</section>';
}
function aiPanel(){
 const history=(data.turns||[]).map(turn=>'<p class="bubble mine">'+esc(turn.question)+'</p><p class="bubble">'+esc(turn.answer)+'</p>').join('');
 return '<aside id="ask"><small>'+t('ai')+'</small><h2>'+t('ask')+'</h2><p>'+t('aiText')+'</p><div class="history">'+history+'</div>'+(data.ai?form('chat',area('question','question',2000)+button('send')):'<p class="alert">'+t('offline')+'</p>')+'</aside>';
}
function dashboard(){
 const own=data.user.role==='owner';
 const cases=data.cases.map(c=>'<details><summary><strong>'+esc(c.title)+'</strong><span>'+t(c.status)+'</span></summary><small>'+esc(c.name||data.user.name)+' · '+t(c.region)+' · '+new Intl.DateTimeFormat(lang).format(c.created)+'</small><p class="plain">'+esc(c.details)+'</p>'+(own?form('status','<input type="hidden" name="id" value="'+esc(c.id)+'"><label>'+t('status')+'<select name="status">'+['new','working','waiting','done'].map(k=>option(k,t(k),c.status)).join('')+'</select></label><label>'+t('note')+'<textarea name="note" maxlength="2000">'+esc(c.note)+'</textarea></label>'+button('save')):'<p class="plain">'+esc(c.note)+'</p>')+'</details>').join('');
 const choose=own?'<label>'+t('client')+'<select name="uid" required>'+data.clients.map(c=>option(c.id,c.name+' · '+c.email)).join('')+'</select></label>':'';
 const newCase=form('case',choose+input('title','title')+'<label>'+t('region')+'<select name="region">'+['ua','de','other'].map(k=>option(k,t(k))).join('')+'</select></label>'+area('details','details',4000)+button('send'));
 const roster=own?'<section><h3>'+t('clients')+'</h3>'+data.clients.map(c=>'<details><summary>'+esc(c.name)+'</summary><p>'+esc(c.email)+'</p>'+data.cases.filter(k=>k.uid===c.id).map(k=>'<p>'+esc(k.title)+' · '+t(k.status)+'</p>').join('')+'</details>').join('')+'</section>':'';
 const moderation=own?'<section><h3>'+t('pending')+'</h3>'+data.pending.map(r=>form('moderate','<p>'+esc(r.alias)+' · '+esc(r.body)+'</p><input type="hidden" name="id" value="'+esc(r.id)+'"><div><button name="state" value="published">'+t('publish')+'</button> <button class="soft" name="state" value="hidden">'+t('hide')+'</button></div>')).join('')+'</section>':'';
 return '<div class="sectionhead"><div><small>'+esc(data.user.name)+'</small><h1 class="deskTitle">'+t(own?'owner':'desk')+'</h1></div>'+form('logout',button('logout'))+'</div><div class="workspace"><div><section><h3>'+t('cases')+'</h3>'+(cases||'<p>'+t('empty')+'</p>')+'</section><section id="case"><h3>'+t('open')+'</h3>'+newCase+'</section>'+roster+moderation+'<section id="write"><h3>'+t('write')+'</h3>'+form('review',input('alias','alias',80)+area('body','review',1200)+button('send'))+'</section></div>'+aiPanel()+'</div>';
}
let intended='desk';
function render(){
 const route=location.hash.slice(1)||'home';
 document.documentElement.lang=lang;document.title=t('brand')+' · '+t('practice');
 el('language').value=lang;el('brand').textContent=t('brand');el('foot').textContent=t('brand')+' · '+t('practice');
 el('nav').innerHTML=link('services','services')+link('reviews','reviews')+link('desk','desk','navdesk');
 const home=['home','services','reviews'].includes(route);
 if(!home&&!data.user&&!['register','login'].includes(route))intended=route;
 el('main').innerHTML=home?publicPage():data.user?dashboard():access(route);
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
window.addEventListener('hashchange',render);
document.addEventListener('submit',async e=>{
 e.preventDefault();if(loading)return;
 const f=e.target;const action=f.dataset.action;
 const b=Object.fromEntries(new FormData(f,e.submitter));Object.assign(b,{action,lang});
 loading=true;f.querySelectorAll('button').forEach(btn=>btn.disabled=true);f.querySelector('.feedback').textContent=t('wait');
 try{
  await request(b);
  if(['login','register'].includes(action))history.replaceState(null,'','#'+intended);
  if(action==='logout'){intended='desk';history.replaceState(null,'','#home')}
  await refresh();
  if(action==='review')notify('submitted');else if(['status','case','moderate'].includes(action))notify('saved');
  if(action==='chat'){el('ask').scrollIntoView();const h=document.querySelector('.history');h.scrollTop=h.scrollHeight}
 }catch(error){const key=Object.hasOwn(locales[lang],error.message)?error.message:'unavailable';f.querySelector('.feedback').textContent=t(key)}
 finally{loading=false;f.querySelectorAll('button').forEach(btn=>btn.disabled=false)}
});
render();refresh().catch(()=>notify('unavailable'));
