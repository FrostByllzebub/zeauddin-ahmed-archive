import type {MemoryEnv} from '../server/memories';
import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync, type SQLInputValue} from 'node:sqlite';
import {admit, reserve, boundedBytes, reservePhotoStorage, abuseLimits, AdmissionError, privateActor} from '../server/abuse-policy';
function fixture(t:TestContext) {
 const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE memory_rate_limits(key TEXT PRIMARY KEY,count INTEGER NOT NULL,expires_at INTEGER NOT NULL);CREATE TABLE memory_submissions(photo_bytes INTEGER);');t.after(()=>sql.close());
 const env={MEMORY_PRIVACY_KEY:'synthetic-secret',DB:{prepare(query:string){return {bind(...args:SQLInputValue[]){return {async first(){return sql.prepare(query).get(...args)||null;},async run(){return sql.prepare(query).run(...args);}};}};}}} as unknown as MemoryEnv;
 return {sql,env};
}
const now=Date.parse('2026-12-23T10:30:00Z');
const request=(ip='192.0.2.4')=>new Request('https://zeauddinahmed.com/api/memories',{headers:{'CF-Connecting-IP':ip}});
test('atomic reservations never exceed their cap under simultaneous requests',async t=>{
 const {env,sql}=fixture(t);const results=await Promise.all(Array.from({length:80},()=>reserve(env.DB,'synthetic',25,1)));
 assert.equal(results.filter(Boolean).length,25);assert.equal(sql.prepare('SELECT count FROM memory_rate_limits').get()?.count,25);
});
test('ingress limits protect no-match requests and rotating IPs; expiry resets without raw identifiers',async t=>{
 const {env,sql}=fixture(t),logs:string[]=[];t.mock.method(console,'warn',(v:string)=>logs.push(v));
 for(let i=0;i<30;i++)await admit(request(),env,'memory',now);
 await assert.rejects(admit(request(),env,'memory',now),(e:unknown)=>e instanceof AdmissionError && e.status===429&&e.retryAfter===1800);
 await admit(request(),env,'memory',now+3600000);
 const day=Math.floor(now/86400000);sql.prepare('UPDATE memory_rate_limits SET count=? WHERE key=?').run(abuseLimits.memory.global,`abuse:ingress:memory:${day}`);
 const count=sql.prepare('SELECT COUNT(*) n FROM memory_rate_limits').get()!.n;
 for(let i=0;i<10;i++)await assert.rejects(admit(request('198.51.100.'+i),env,'memory',now),AdmissionError);
 assert.equal(sql.prepare('SELECT COUNT(*) n FROM memory_rate_limits').get()!.n,count);
 assert.equal(sql.prepare('SELECT count FROM memory_rate_limits WHERE key=?').get(`abuse:ingress:memory:${day}`)?.count,1000);
 await admit(request(),env,'memory',now+86400000);
 assert(!JSON.stringify(sql.prepare('SELECT * FROM memory_rate_limits').all()).includes('192.0.2.4'));
 assert(logs.length<=3);assert(logs.every(s=>Object.keys(JSON.parse(s)).sort().join(',')==='count,event,route'));
});
test('identities rotate daily and scopes do not share client identifiers',async t=>{
 const {env}=fixture(t);const a=await privateActor(env,'memory','192.0.2.4',1);
 assert.notEqual(a,await privateActor(env,'memory','192.0.2.4',2));assert.notEqual(a,await privateActor(env,'assistant','192.0.2.4',1));
});
test('byte limit handles lying/missing lengths and cancels oversized and stalled streams',async()=>{
 let cancelled=false;const stream=new ReadableStream({start(c){c.enqueue(new Uint8Array(11));},cancel(){cancelled=true;}});
 await assert.rejects(boundedBytes(new Request('https://example.org',{method:'POST',body:stream,duplex:'half'} as RequestInit & {duplex: 'half'}),10),(e:unknown)=>e instanceof AdmissionError && e.status===413);assert(cancelled);
 const stalled=new Request('https://example.org',{method:'POST',body:new ReadableStream({}),duplex:'half'} as RequestInit & {duplex: 'half'});
 await assert.rejects(boundedBytes(stalled,10,10),(e:unknown)=>e instanceof AdmissionError && e.status===408);
 const lying=new Request('https://example.org',{method:'POST',headers:{'Content-Length':'1'},body:'01234567890'});
 await assert.rejects(boundedBytes(lying,10),(e:unknown)=>e instanceof AdmissionError && e.status===413);
 const encoded=new Request('https://example.org',{headers:{'Content-Encoding':'gzip'}});await assert.rejects(boundedBytes(encoded,10),(e:unknown)=>e instanceof AdmissionError && e.status===415);
 const provider=new Response('decoded',{headers:{'Content-Encoding':'gzip'}});assert.equal(new TextDecoder().decode(await boundedBytes(provider,10)),'decoded');
});
test('photo high-water budget is atomic, includes existing bytes and never deletes evidence',async t=>{
 const {env,sql}=fixture(t);sql.prepare('INSERT INTO memory_submissions VALUES (?)').run(abuseLimits.storageBytes-2*abuseLimits.photoBytes);
 const results=await Promise.allSettled(Array.from({length:10},()=>reservePhotoStorage(env)));
 assert.equal(results.filter(r=>r.status==='fulfilled').length,2);
 assert.equal(sql.prepare("SELECT count FROM memory_rate_limits WHERE key='abuse:memory:storage:v1'").get()?.count,abuseLimits.storageBytes);
 assert.equal(sql.prepare('SELECT COUNT(*) n FROM memory_submissions').get()?.n,1);
});
