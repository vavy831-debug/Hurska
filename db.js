import { mkdirSync } from 'node:fs';
let local;
export async function sql(statement, ...values) {
  const endpoint = process.env.TURSO_DATABASE_URL;
  if (!endpoint) {
    if (process.env.VERCEL || process.env.NODE_ENV === 'production') throw Error('Persistent database required');
    if (!local) {
      const { DatabaseSync } = await import('node:sqlite');
      mkdirSync('.data', { recursive: true });
      local = new DatabaseSync(process.env.TEST_DB || '.data/practice.db');
      local.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=4000');
    }
    return local.prepare(statement).all(...values);
  }
  const url = new URL(endpoint.replace(/^(libsql|turso):/, 'https:'));
  if (url.protocol !== 'https:') throw Error('HTTPS required');
  const args = values.map(value => typeof value === 'number' ? {type:'integer',value:String(value)} : {type:'text',value});
  const response = await fetch(new URL('/v2/pipeline',url), {
    method:'POST',headers:{Authorization:'Bearer '+process.env.TURSO_AUTH_TOKEN,'Content-Type':'application/json'},
    body:JSON.stringify({requests:[{type:'execute',stmt:{sql:statement,args}},{type:'close'}]}),
    signal:AbortSignal.timeout(10000)
  });
  if (!response.ok) throw Error('Database unavailable');
  const [first] = (await response.json()).results;
  if (first.type !== 'ok') throw Error('Database operation failed');
  const {cols,rows} = first.response.result;
  return rows.map(row => Object.fromEntries(row.map((cell,i)=>[cols[i].name,cell.type==='integer'?Number(cell.value):cell.value])));
}
let ready;
export function init() {
  return ready ??= (async()=>{
    for (const schema of [
      "users(id TEXT PRIMARY KEY,email TEXT UNIQUE,name TEXT,hash TEXT,role TEXT DEFAULT 'client')",
      "legal_acceptances(uid TEXT PRIMARY KEY,version TEXT,accepted_at INTEGER)",
      "sessions(token TEXT PRIMARY KEY,uid TEXT,expires INTEGER)",
      "cases(id TEXT PRIMARY KEY,uid TEXT,title TEXT,region TEXT,details TEXT,status TEXT DEFAULT 'new',note TEXT DEFAULT '',created INTEGER)",
      "reviews(id TEXT PRIMARY KEY,uid TEXT,alias TEXT,body TEXT,state TEXT DEFAULT 'pending',created INTEGER)",
      "attempts(key TEXT PRIMARY KEY,count INTEGER,until INTEGER)"
      ,"guest_threads(id TEXT PRIMARY KEY,token_hash TEXT UNIQUE,name TEXT,created INTEGER,updated INTEGER)"
      ,"guest_messages(id TEXT PRIMARY KEY,tid TEXT,side TEXT,body TEXT,created INTEGER)"
      ,"used_reset_tokens(token_hash TEXT PRIMARY KEY,used INTEGER)"
    ]) await sql('CREATE TABLE IF NOT EXISTS '+schema);
  })().catch(error=>{ready=undefined;throw error});
}
