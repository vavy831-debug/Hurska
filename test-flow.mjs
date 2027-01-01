import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {unlinkSync} from 'node:fs';
import handle from './api/desk.js';
import {sql} from './db.js';
import {legalVersion} from './public/legal.js';

process.env.TEST_DB='.data/test-'+randomUUID()+'.db';
process.env.OWNER_EMAIL='owner@example.test';
process.env.OWNER_SETUP_TOKEN='local-test-setup-token';
process.env.GEMINI_API_KEY='local-test-key';
process.env.AI_PROVIDER='gemini';
const cookies={};
async function call(action,body={},cookie=''){
  const headers={cookie,'content-type':'application/json'};
  const req={method:action?'POST':'GET',headers,body:action?{action,...body}:undefined,socket:{remoteAddress:'127.0.0.1'}};
  const response={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},end(value){this.value=JSON.parse(value)}};
  await handle(req,response);
  return response;
}
try{
  const start=await call('guest_start',{name:'Test Guest'});
  assert.equal(start.statusCode,200);
  cookies.guest=start.headers['Set-Cookie'].split(';')[0];
  assert.equal((await call(null,{},cookies.guest)).value.guest.name,'Test Guest');
  assert.equal((await call('guest_message',{message:'Question for Ksenia'},cookies.guest)).statusCode,200);
  assert.equal((await call(null,{},cookies.guest)).value.guest.messages.length,1);
  assert.equal((await call(null)).value.guest,null);
  assert.equal((await call('guest_message',{message:'Intrusion'})).statusCode,401);
  const originalFetch=globalThis.fetch;
  globalThis.fetch=async(url,options)=>{
    assert.match(url,/generativelanguage\.googleapis\.com/);
    assert.equal(options.headers['x-goog-api-key'],'local-test-key');
    return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:'Test AI reply'}]}}]})};
  };
  assert.equal((await call('chat',{question:'General question',lang:'uk'},cookies.guest)).value.answer,'Test AI reply');
  globalThis.fetch=originalFetch;
  assert.equal((await call(null,{},cookies.guest)).value.turns.length,1);
  delete process.env.GEMINI_API_KEY;
  delete process.env.AI_PROVIDER;
  process.env.OPENAI_API_KEY='must-not-use-openai';
  assert.equal((await call(null)).value.ai,false);
  assert.equal((await call('chat',{question:'Should stay offline',lang:'uk'},cookies.guest)).statusCode,503);
  process.env.GEMINI_API_KEY='local-test-key';
  process.env.AI_PROVIDER='gemini';
  const setup=await call('owner_setup',{email:'owner@example.test',password:'safe-local-test-password',code:'local-test-setup-token'});
  assert.equal(setup.statusCode,200);
  cookies.owner=setup.headers['Set-Cookie'].split(';')[0];
  const owner=(await call(null,{},cookies.owner)).value;
  assert.equal(owner.user.role,'owner');
  const freshLogin=await call('login',{email:'owner@example.test',password:'safe-local-test-password'});
  assert.equal(freshLogin.statusCode,200);
  assert.equal((await call(null,{},freshLogin.headers['Set-Cookie'].split(';')[0])).value.user.role,'owner');
  assert.equal(owner.guestThreads.length,1);
  assert.equal(owner.guestInbox.length,1);
  const tid=owner.guestThreads[0].id;
  assert.equal((await call('guest_reply',{tid,message:'Hello from Ksenia'},cookies.owner)).statusCode,200);
  assert.equal((await call(null,{},cookies.guest)).value.guest.messages[1].body,'Hello from Ksenia');
  process.env.OWNER_RESET_TOKEN='test-reset-token';
  assert.equal((await call('owner_password',{password:'new-safe-owner-password',code:'wrong-reset-token'},cookies.owner)).statusCode,403);
  assert.equal((await call('owner_password',{password:'new-safe-owner-password',code:'test-reset-token'},cookies.owner)).statusCode,200);
  assert.equal((await call('owner_password',{password:'another-safe-owner-password',code:'test-reset-token'},cookies.owner)).statusCode,403);
  assert.equal((await call(null,{},freshLogin.headers['Set-Cookie'].split(';')[0])).value.user,undefined);
  assert.equal((await call('login',{email:'owner@example.test',password:'safe-local-test-password'})).statusCode,401);
  assert.equal((await call('login',{email:'owner@example.test',password:'new-safe-owner-password'})).statusCode,200);
  assert.equal((await call('register',{name:'Roman',email:'roman@example.test',password:'safe-client-password'})).value.error,'legal_required');
  const registration=await call('register',{name:'Roman',email:'roman@example.test',password:'safe-client-password',acceptLegal:'yes',legalVersion});
  assert.equal(registration.statusCode,200);
  cookies.client=registration.headers['Set-Cookie'].split(';')[0];
  assert.equal((await call('review',{alias:'Roman',body:'Thank you for your help'},cookies.client)).statusCode,200);
  assert.equal((await call(null)).value.reviews.length,0);
  const [pending]=(await call(null,{},cookies.owner)).value.pending;
  assert.equal(pending.alias,'Roman');
  assert.equal((await call('moderate',{id:pending.id,state:'published'},cookies.owner)).statusCode,200);
  assert.equal((await call(null)).value.reviews[0].alias,'Roman');
  assert.equal((await call('owner_setup',{email:'owner@example.test',password:'another-safe-password',code:'local-test-setup-token'})).statusCode,409);
  console.log('Guest, Gemini, owner and reply flow passed.');
}finally{
  for(const suffix of ['','-wal','-shm'])try{unlinkSync(process.env.TEST_DB+suffix)}catch{}
}

