import {randomUUID,randomBytes,timingSafeEqual} from 'node:crypto';
import {init,sql} from '../db.js';
import {hash,matches,digest} from '../auth.js';
import rules from '../assistant-rules.js';
import {legalVersion} from '../public/legal.js';
function fail(status,code){throw Object.assign(Error(code),{status,code})}
function field(body,key,max=200){const v=body[key];if(typeof v!=='string'||!v.trim()||v.length>max)fail(400,'invalid');return v.trim()}
function choice(value,allowed){if(!allowed.includes(value))fail(400,'invalid');return value}
async function bodyOf(req){
  if(!req.headers['content-type']?.startsWith('application/json') || req.headers['sec-fetch-site']==='cross-site') fail(403,'denied');
  if(req.body!==undefined) return typeof req.body==='string'?JSON.parse(req.body):req.body;
  let bytes=0;const chunks=[];
  for await(const chunk of req){bytes+=chunk.length;if(bytes>20000)fail(413,'invalid');chunks.push(chunk)}
  return JSON.parse(Buffer.concat(chunks).toString());
}
async function limit(key,max,duration){
  const now=Date.now();
  const [row]=await sql('INSERT INTO attempts(key,count,until) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN until<=? THEN 1 ELSE count+1 END, until=CASE WHEN until<=? THEN excluded.until ELSE until END RETURNING count',digest(key),now+duration,now,now);
  if(row.count>max)fail(429,'limit');
}
const chatSchema='CREATE TABLE IF NOT EXISTS turns(id INTEGER PRIMARY KEY,uid TEXT,question TEXT,answer TEXT)';
const askTitle='Запитання до Ксенії';
function aiProvider(){
  const configured=process.env.AI_PROVIDER?.toLowerCase();
  return configured==='openai'?'openai':'gemini';
}
function aiReady(){return aiProvider()==='gemini'?!!process.env.GEMINI_API_KEY:!!process.env.OPENAI_API_KEY}
async function geminiAnswer(history,question,lang){
  const model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite';
  if(!/^[a-z0-9._-]+$/i.test(model))fail(503,'ai_unavailable');
  const contents=history.flatMap(turn=>[
    {role:'user',parts:[{text:turn.question}]},
    {role:'model',parts:[{text:turn.answer}]}
  ]);
  contents.push({role:'user',parts:[{text:question}]});
  let result;
  try{
    result=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{
      method:'POST',signal:AbortSignal.timeout(40000),
      headers:{'x-goog-api-key':process.env.GEMINI_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({systemInstruction:{parts:[{text:rules+' Selected language: '+lang}]},contents,generationConfig:{maxOutputTokens:1024}})
    });
  }catch(error){console.error('Gemini connection failed:',error?.name||'network_error');fail(502,'ai_network')}
  if(!result.ok){
    const error=(await result.json().catch(()=>({}))).error||{};
    console.error('Gemini request failed:',result.status,String(error.status||error.code||'unknown').slice(0,80));
    if(result.status===401||result.status===403)fail(502,'ai_auth');
    if(result.status===404||result.status===400)fail(502,'ai_access');
    if(result.status===429)fail(429,'ai_rate');
    fail(502,'ai_unavailable');
  }
  const response=await result.json();
  return (response.candidates?.[0]?.content?.parts||[]).filter(part=>!part.thought).map(part=>part.text||'').join('\n').trim();
}
async function openaiAnswer(history,question,lang){
  const input=history.flatMap(t=>[{role:'user',content:t.question},{role:'assistant',content:t.answer}]);
  input.push({role:'user',content:question});
  let result;
  try {
    result=await fetch('https://api.openai.com/v1/responses',{method:'POST',signal:AbortSignal.timeout(40000),headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',store:false,instructions:rules+' Selected language: '+lang,input,max_output_tokens:650})});
  } catch(error) {
    console.error('OpenAI connection failed:',error?.name||'network_error');
    fail(502,'ai_network');
  }
  if(!result.ok){
    const error=(await result.json().catch(()=>({}))).error||{};
    console.error('OpenAI request failed:',result.status,String(error.code||error.type||'unknown').slice(0,80));
    if(result.status===401)fail(502,'ai_auth');
    if(result.status===403)fail(502,'ai_access');
    if(result.status===429 && error.code==='insufficient_quota')fail(503,'ai_quota');
    if(result.status===429)fail(429,'ai_rate');
    fail(502,'ai_unavailable');
  }
  const output=(await result.json()).output||[];
  return output.flatMap(m=>(m.content||[]).map(c=>c.text||c.refusal||'')).join('\n').trim();
}
async function chat(user,b){
  if(!aiReady())fail(503,'offline');
  const question=field(b,'question',2000);
  const lang=choice(b.lang,['uk','ru','de','en']);
  await limit('ai:'+user.id,25,86400000);
  await limit('all-ai',250,86400000);
  const history=await sql('SELECT question,answer FROM turns WHERE uid=? ORDER BY id DESC LIMIT 8',user.id);
  const answer=aiProvider()==='gemini'?await geminiAnswer(history.reverse(),question,lang):await openaiAnswer(history.reverse(),question,lang);
  if(!answer)fail(502,'ai_unavailable');
  await sql('INSERT INTO turns(uid,question,answer) VALUES(?,?,?)',user.id,question,answer);
  return {answer};
}
async function run(req,res){
  await init();
  await sql(chatSchema);
  const raw=req.headers.cookie?.match(/(?:^|; *)sid=([a-f0-9]{64})(?:;|$)/)?.[1]||'';
  const [user]=await sql('SELECT u.id,u.name,u.email,u.role FROM users u JOIN sessions s ON s.uid=u.id WHERE token=? AND expires>?',digest(raw),Date.now());
  const owner=user?.role==='owner';
  const guestRaw=req.headers.cookie?.match(/(?:^|; *)guest_sid=([a-f0-9]{64})(?:;|$)/)?.[1]||'';
  const [guest]=guestRaw?await sql('SELECT id,name FROM guest_threads WHERE token_hash=? AND updated>?',digest(guestRaw),Date.now()-30*86400000):[];
  if(req.method==='GET'){
    const reviews=await sql("SELECT alias,body FROM reviews WHERE state='published' ORDER BY created DESC LIMIT 30");
    const guestMessages=guest?await sql('SELECT side,body,created FROM guest_messages WHERE tid=? ORDER BY created LIMIT 100',guest.id):[];
    if(!user)return {reviews,guest:guest?{name:guest.name,messages:guestMessages}:null,turns:guest?await sql('SELECT question,answer FROM (SELECT * FROM turns WHERE uid=? ORDER BY id DESC LIMIT 20) ORDER BY id','guest:'+guest.id):[],ai:aiReady()};
    const cases=owner?await sql('SELECT c.*,u.name FROM cases c JOIN users u ON c.uid=u.id ORDER BY created DESC'):await sql('SELECT * FROM cases WHERE uid=? ORDER BY created DESC',user.id);
    const guestThreads=owner?await sql('SELECT id,name,created,updated FROM guest_threads ORDER BY updated DESC LIMIT 100'):[];
    const guestInbox=owner?await sql('SELECT tid,side,body,created FROM guest_messages ORDER BY created DESC LIMIT 500'):[];
    return {user,reviews,cases,clients:owner?await sql("SELECT id,name,email FROM users WHERE role!='owner' ORDER BY name"):[],pending:owner?await sql("SELECT id,alias,body FROM reviews WHERE state='pending' ORDER BY created"):[],turns:await sql('SELECT question,answer FROM (SELECT * FROM turns WHERE uid=? ORDER BY id DESC LIMIT 20) ORDER BY id',user.id),guest:guest?{name:guest.name,messages:guestMessages}:null,guestThreads,guestInbox,ai:aiReady()};
  }
  if(req.method!=='POST')fail(405,'invalid');
  const b=await bodyOf(req);
  if(!b||typeof b!=='object'||JSON.stringify(b).length>18000)fail(400,'invalid');
  if(b.action==='guest_start'){
    if(guest)return {};
    const name=field(b,'name',100);
    const address=process.env.VERCEL?req.headers['x-vercel-forwarded-for']:req.socket.remoteAddress;
    await limit('guest-start:'+address,5,86400000);
    const token=randomBytes(32).toString('hex');
    const now=Date.now();
    await sql('INSERT INTO guest_threads(id,token_hash,name,created,updated) VALUES(?,?,?,?,?)',randomUUID(),digest(token),name,now,now);
    res.setHeader('Set-Cookie','guest_sid='+token+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000'+(process.env.VERCEL||process.env.NODE_ENV==='production'?'; Secure':''));
    return {};
  }
  if(b.action==='guest_message'){
    if(!guest)fail(401,'guest_missing');
    await limit('guest-message:'+guest.id,20,86400000);
    const now=Date.now();
    await sql('INSERT INTO guest_messages(id,tid,side,body,created) VALUES(?,?,?,?,?)',randomUUID(),guest.id,'guest',field(b,'message',2000),now);
    await sql('UPDATE guest_threads SET updated=? WHERE id=?',now,guest.id);
    return {};
  }
  if(b.action==='chat'&&!user){
    if(!guest)fail(401,'guest_missing');
    return chat({id:'guest:'+guest.id},b);
  }
  if(b.action==='owner_setup'){
    const address=process.env.VERCEL?req.headers['x-vercel-forwarded-for']:req.socket.remoteAddress;
    await limit('owner-setup:'+address,5,86400000);
    const email=field(b,'email',254).toLowerCase();
    const code=field(b,'code',200);
    const expected=process.env.OWNER_SETUP_TOKEN||'';
    if(!expected||!process.env.OWNER_EMAIL||email!==process.env.OWNER_EMAIL.toLowerCase()||code.length!==expected.length||!timingSafeEqual(Buffer.from(code),Buffer.from(expected)))fail(403,'denied');
    if(typeof b.password!=='string'||b.password.length<12||b.password.length>256)fail(400,'invalid');
    if((await sql("SELECT id FROM users WHERE role='owner' LIMIT 1")).length)fail(409,'taken');
    const uid=randomUUID();
    const created=await sql("INSERT INTO users(id,name,email,hash,role) VALUES(?,?,?,?,'owner') ON CONFLICT(email) DO NOTHING RETURNING id",uid,'Ксенія Гурська',email,await hash(b.password));
    if(!created.length)fail(409,'taken');
    const token=randomBytes(32).toString('hex');
    await sql('INSERT INTO sessions VALUES(?,?,?)',digest(token),uid,Date.now()+7*86400000);
    res.setHeader('Set-Cookie','sid='+token+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800'+(process.env.VERCEL||process.env.NODE_ENV==='production'?'; Secure':''));
    return {};
  }
  if(['login','register'].includes(b.action)){
    const email=field(b,'email',254).toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail(400,'invalid');
    if(typeof b.password!=='string'||!b.password||b.password.length>256)fail(400,'invalid');
    const address=process.env.VERCEL?req.headers['x-vercel-forwarded-for']:req.socket.remoteAddress;
    await limit('access:'+address,40,900000);
    let uid;
    if(b.action==='register'){
      if(b.password.length<12)fail(400,'invalid');
      if(b.acceptLegal!=='yes'||b.legalVersion!==legalVersion)fail(400,'legal_required');
      const rows=await sql('INSERT INTO users(id,name,email,hash) VALUES(?,?,?,?) ON CONFLICT(email) DO NOTHING RETURNING id',randomUUID(),field(b,'name',100),email,await hash(b.password));
      if(!rows.length)fail(409,'taken');
      uid=rows[0].id;
      await sql('INSERT INTO legal_acceptances(uid,version,accepted_at) VALUES(?,?,?)',uid,legalVersion,Date.now());
    }else{
      await limit('email:'+email,15,900000);
      const [record]=await sql('SELECT id,hash FROM users WHERE email=?',email);
      if(!record?.hash||!await matches(b.password,record.hash))fail(401,'credentials');
      uid=record.id;
    }
    const token=randomBytes(32).toString('hex');
    await sql('INSERT INTO sessions VALUES(?,?,?)',digest(token),uid,Date.now()+7*86400000);
    res.setHeader('Set-Cookie','sid='+token+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800'+(process.env.VERCEL||process.env.NODE_ENV==='production'?'; Secure':''));
    return {};
  }
  if(!user)fail(401,'credentials');
  if(b.action==='logout'){await sql('DELETE FROM sessions WHERE token=?',digest(raw));res.setHeader('Set-Cookie','sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');return {}}
  if(b.action==='ask'){
    if(owner)fail(403,'denied');
    const question=field(b,'question',2000);
    await limit('ask:'+user.id,10,86400000);
    await sql('INSERT INTO cases(id,uid,title,region,details,created) VALUES(?,?,?,?,?,?)',randomUUID(),user.id,askTitle,'other',question,Date.now());
    return {};
  }
  if(b.action==='chat')return chat(user,b);
  if(b.action==='case'){
    const uid=owner?field(b,'uid'):user.id;
    if(owner && !(await sql("SELECT id FROM users WHERE id=? AND role!='owner'",uid)).length)fail(400,'invalid');
    await sql('INSERT INTO cases(id,uid,title,region,details,created) VALUES(?,?,?,?,?,?)',randomUUID(),uid,field(b,'title'),choice(b.region,['ua','de','other']),field(b,'details',4000),Date.now());return {};
  }
  if(b.action==='review'){
    await limit('review:'+user.id,3,86400000);
    await sql('INSERT INTO reviews(id,uid,alias,body,created) VALUES(?,?,?,?,?)',randomUUID(),user.id,field(b,'alias',80),field(b,'body',1200),Date.now());return {};
  }
  if(!owner)fail(403,'denied');
  if(b.action==='owner_password'){
    await limit('owner-password:'+user.id,5,86400000);
    const code=field(b,'code',200);
    const expected=process.env.OWNER_RESET_TOKEN||'';
    if(!expected||code.length!==expected.length||!timingSafeEqual(Buffer.from(code),Buffer.from(expected)))fail(403,'denied');
    const password=field(b,'password',256);
    if(password.length<12)fail(400,'invalid');
    const tokenHash=digest('owner-reset:'+code);
    const used=await sql('INSERT INTO used_reset_tokens(token_hash,used) VALUES(?,?) ON CONFLICT(token_hash) DO NOTHING RETURNING token_hash',tokenHash,Date.now());
    if(!used.length)fail(403,'denied');
    await sql("UPDATE users SET hash=? WHERE id=? AND role='owner'",await hash(password),user.id);
    await sql('DELETE FROM sessions WHERE uid=? AND token<>?',user.id,digest(raw));
    return {};
  }
  if(b.action==='status'){await sql('UPDATE cases SET status=?,note=? WHERE id=?',choice(b.status,['new','working','waiting','done']),String(b.note||'').slice(0,2000),field(b,'id'));return {}}
  if(b.action==='moderate'){await sql('UPDATE reviews SET state=? WHERE id=?',choice(b.state,['published','hidden']),field(b,'id'));return {}}
  if(b.action==='guest_reply'){
    const tid=field(b,'tid');
    if(!(await sql('SELECT id FROM guest_threads WHERE id=?',tid)).length)fail(404,'invalid');
    const now=Date.now();
    await sql('INSERT INTO guest_messages(id,tid,side,body,created) VALUES(?,?,?,?,?)',randomUUID(),tid,'owner',field(b,'message',2000),now);
    await sql('UPDATE guest_threads SET updated=? WHERE id=?',now,tid);
    return {};
  }
  fail(400,'invalid');
}
export default async function handle(req,res){
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Content-Type','application/json; charset=utf-8');
  try{const data=await run(req,res);res.end(JSON.stringify(data))}
  catch(err){res.statusCode=err.status||(err instanceof SyntaxError?400:503);res.end(JSON.stringify({error:err.status?err.code:'unavailable'}))}
}
