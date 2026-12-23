import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync, type SQLInputValue} from 'node:sqlite';
import {articles} from '../lib/articles';
import {assistantLimits,assistantModel,containsContact,validatedAnswer,isAssistantReply} from '../lib/assistant-policy';
import {handleArchiveAssistant,retrieveSources,inferencePayload,type AssistantEnv} from '../server/archive-assistant';
const now=Date.parse('2026-12-20T18:00:00Z');
function fixture(t:TestContext){
  const sql=new DatabaseSync(':memory:');for(const file of fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())sql.exec(fs.readFileSync('drizzle/'+file,'utf8'));
  const env={MEMORY_PRIVACY_KEY:'synthetic-receipt-key',CLOUDFLARE_AI_ACCOUNT_ID:'a'.repeat(32),CLOUDFLARE_AI_TOKEN:'synthetic-provider-key',ASSISTANT_AI_FREE_CONFIRMED:'1',ASSISTANT_AI_ENABLED:'1',DB:{prepare(query:string){return {bind(...values:SQLInputValue[]){return {async first(){return sql.prepare(query).get(...values)??null;},async run(){sql.prepare(query).run(...values);return {};}};}};}}} as unknown as AssistantEnv;
  t.after(()=>sql.close());return {env,sql};
}
function request(question='ব্যাংকিং নিয়ে লেখা খুঁজুন',ip='192.0.2.1'){return new Request('https://zeauddinahmed.com/api/archive-assistant',{method:'POST',headers:{Origin:'https://zeauddinahmed.com','Content-Type':'application/json','CF-Connecting-IP':ip},body:JSON.stringify({question})});}
const success=async()=>Response.json({choices:[{message:{content:JSON.stringify({selections:[{source:1,passage:1}]})}}]});

test('retrieval handles natural Bengali questions, years and synonyms; citations are only eligible catalog entries',()=>{
  for(const q of ['ব্যাংকিং নিয়ে কী লিখেছেন?','inflation','টাঁকশাল','টাকশাল','২০২৩ ব্যাংকিং','মুক্তিযুদ্ধ নিয়ে লেখা খুঁজুন']){
    const found=retrieveSources(q);assert(found.sources.length>0,q);for(const s of found.sources){const a=articles.find(a=>a.slug===s.slug)!;assert(a);assert.equal(a.rightsStatus,'full_text_permitted');assert.notEqual(a.publicationStatus,'unpublished');assert(s.excerpt.length<=700);if(q.startsWith('২০২৩'))assert(a.publishedAt.startsWith('2023'));}
  }
  assert.deepEqual(retrieveSources('অস্তিত্বহীনশব্দপরীক্ষা').sources,[]);assert.deepEqual(retrieveSources('কোন লেখা আছে').sources,[]);
  assert.deepEqual(retrieveSources('টাঁকশাল').sources.map(s=>s.slug),retrieveSources('টাকশাল').sources.map(s=>s.slug));
});
test('unconfigured/disabled AI uses honest search with abuse admission and no private story reads or provider calls',async t=>{
  const {env}=fixture(t);env.ASSISTANT_AI_ENABLED='0';const call=async()=>{assert.fail('No provider call allowed');return new Response();};
  const response=await handleArchiveAssistant(request(),env,call,now),body=await response.json();assert(isAssistantReply(body));assert.equal(body.mode,'search');assert.equal(body.reason,'not_connected');assert(body.sources.length>0);
  const missing=await (await handleArchiveAssistant(request('অস্তিত্বহীনশব্দপরীক্ষা'),env,call,now)).json() as {mode?: string; reason?: string; searchUrl: string; aiAvailable?: boolean; error?: string};assert.equal(missing.reason,'no_match');
  const dated=await (await handleArchiveAssistant(request('২০২৩ ব্যাংকিং'),env,call,now)).json() as {mode?: string; reason?: string; searchUrl: string; aiAvailable?: boolean; error?: string};const params=new URL(dated.searchUrl,'https://example.org').searchParams;assert.equal(params.get('year'),'2023');assert.equal(params.get('q'),'ব্যাংকিং');
  const state=await (await handleArchiveAssistant(new Request('https://zeauddinahmed.com/api/archive-assistant'),env,call,now)).json() as {mode?: string; reason?: string; searchUrl: string; aiAvailable?: boolean; error?: string};assert.equal(state.aiAvailable,false);
});
test('AI request stays bounded and server-only; generated links and invalid citations are refused',async t=>{
  const {env}=fixture(t);let calls=0;
  const provider:typeof fetch=async(input,options)=>{calls++;assert(options);assert(typeof options.body==='string');assert.equal(String(input),`https://api.cloudflare.com/client/v4/accounts/${'a'.repeat(32)}/ai/v1/chat/completions`);assert.equal(options.redirect,'manual');assert.equal(new Headers(options.headers).get('Authorization'),'Bearer synthetic-provider-key');
    assert(!options.body.includes(env.MEMORY_PRIVACY_KEY!));assert(new TextEncoder().encode(options.body).length<=assistantLimits.inputBytes);const payload=JSON.parse(options.body);assert.equal(payload.model,assistantModel);assert.equal(payload.max_completion_tokens,384);assert.deepEqual(payload.chat_template_kwargs,{enable_thinking:false});assert.equal(payload.store,false);assert(!payload.tools);return success();};
  const r=await handleArchiveAssistant(request(),env,provider,now),body=await r.json();assert(isAssistantReply(body));assert.equal(body.mode,'ai');assert.equal(calls,1);assert.equal(r.headers.get('Cache-Control'),'private, no-store');
  const sources=retrieveSources('ব্যাংকিং').sources;
  for(const answer of ['লেখায় এটি বলা হয়েছে। [99]','এটি বলা হয়েছে https://evil.example [1]','<script>alert(1)</script> এই লেখা [1]','কোনো উদ্ধৃতি ছাড়া উত্তর।'])assert.equal(validatedAnswer({answer},sources),null);
  assert(containsContact('আমার ইমেইল test@example.org'));assert(containsContact('ফোন +৮৮০১৭১২৩৪৫৬৭৮'));assert(!containsContact('২০২৩ সালের লেখা'));
  let redirects=0;const redirected=await (await handleArchiveAssistant(request('ব্যাংকিং','192.0.2.99'),env,async()=>{redirects++;return new Response(null,{status:302,headers:{Location:'https://example.invalid/collect'}});},now)).json() as {mode?: string; reason?: string; searchUrl: string; aiAvailable?: boolean; error?: string};
  assert.equal(redirected.mode,'search');assert.equal(redirects,1,'A provider redirect must never cause a second dispatch');
});
test('atomic daily reservations cap simultaneous provider attempts at 50 and store no questions or IPs',async t=>{
  const {env,sql}=fixture(t);let calls=0;const provider:typeof fetch=async()=>{calls++;return success();};
  const responses=await Promise.all(Array.from({length:80},(_,i)=>handleArchiveAssistant(request('ব্যাংকিং নিয়ে লেখা','192.0.2.'+(i+1)),env,provider,now)));
  assert.equal(calls,50);const bodies=await Promise.all(responses.map(r=>r.json())) as Record<string, unknown>[];assert.equal(bodies.filter(b=>b.mode==='ai').length,50);assert.equal(bodies.filter(b=>b.reason==='limit').length,30);
  const rows=sql.prepare('SELECT * FROM memory_rate_limits').all();assert(rows.length<=322);const dump=JSON.stringify(rows);assert(!dump.includes('ব্যাংকিং'));assert(!dump.includes('192.0.2.'));
});
test('per-network hourly/day limits, UTC reset and failed providers never bypass the global budget',async t=>{
  const {env,sql}=fixture(t);let calls=0;const provider:typeof fetch=async()=>{calls++;return success();};
  for(let i=0;i<6;i++)await handleArchiveAssistant(request(),env,provider,now);assert.equal(calls,5);
  await handleArchiveAssistant(request(),env,provider,now+3600000);assert.equal(calls,6);
  await handleArchiveAssistant(request(),env,provider,now+86400000);assert.equal(calls,7);
  const failed=await (await handleArchiveAssistant(request('ব্যাংকিং','192.0.2.42'),env,async()=>new Response('private error',{status:429}),now)).json() as {mode?: string; reason?: string; searchUrl: string; aiAvailable?: boolean; error?: string};assert.equal(failed.reason,'unavailable');assert.equal(failed.mode,'search');
  assert(sql.prepare("SELECT count FROM memory_rate_limits WHERE key=?").get('assistant:ai:'+Math.floor(now/86400000)));
  const bad=await (await handleArchiveAssistant(request('ব্যাংকিং','192.0.2.43'),env,async()=>Response.json({choices:[{message:{content:'{"answer":"ভুল সূত্র [99]"}'}}]}),now)).json() as {mode?: string; reason?: string; searchUrl: string; aiAvailable?: boolean; error?: string};assert.equal(bad.mode,'search');assert.equal(bad.reason,'insufficient_evidence');
  for(let i=0;i<25;i++)await handleArchiveAssistant(request('ব্যাংকিং','192.0.2.44'),env,provider,now+Math.floor(i/5)*3600000);
  assert.equal(calls,27,'A network receives at most 20 AI answers in the same UTC day, even across hours');
});
test('origin, body limits, contact details and unavailable quota storage fail closed before inference',async t=>{
  const {env}=fixture(t);let calls=0;const provider:typeof fetch=async()=>{calls++;return success();};
  const cross=request();cross.headers.set('Origin','https://evil.example');assert.equal((await handleArchiveAssistant(cross,env,provider,now)).status,403);
  for(const q of ['a','x'.repeat(241),'আমি test@example.org'])assert.equal((await handleArchiveAssistant(request(q),env,provider,now)).status,400);
  const giant=new Request(request(),{body:'x'.repeat(2000)});assert.equal((await handleArchiveAssistant(giant,env,provider,now)).status,413);
  const unavailable={...env,DB:{prepare(){throw Error('private connection data');}}} as unknown as AssistantEnv;
  const body=await (await handleArchiveAssistant(request(),unavailable,provider,now)).json() as {mode?: string; reason?: string; searchUrl: string; aiAvailable?: boolean; error?: string};assert.equal(body.error,'সেবা সাময়িকভাবে পাওয়া যাচ্ছে না। আপনার লেখা রেখে পরে চেষ্টা করুন।');assert.equal(calls,0);assert(!JSON.stringify(body).includes('private connection data'));
  const payload=inferencePayload('ব্যাংকিং',retrieveSources('ব্যাংকিং').sources);assert(new TextEncoder().encode(JSON.stringify(payload)).length<=assistantLimits.inputBytes);
});

test('denied inference clients never consume the remaining shared AI budget',async t=>{
 const {env,sql}=fixture(t);let calls=0;const provider:typeof fetch=async()=>{calls++;return success();};
 for(let i=0;i<12;i++)await handleArchiveAssistant(request(),env,provider,now);
 assert.equal(calls,5);const key='assistant:ai:'+Math.floor(now/86400000);assert.equal(sql.prepare('SELECT count FROM memory_rate_limits WHERE key=?').get(key)?.count,5);
});
test('no-match and disabled AI traffic are admitted before retrieval and return usable Bengali limits',async t=>{
 const {env}=fixture(t);env.ASSISTANT_AI_ENABLED='0';let calls=0;
 const provider:typeof fetch=async()=>{calls++;return success();};
 for(let i=0;i<30;i++)assert.equal((await handleArchiveAssistant(request('অস্তিত্বহীনপরীক্ষা'),env,provider,now)).status,200);
 const limited=await handleArchiveAssistant(request('ব্যাংকিং'),env,provider,now);assert.equal(limited.status,429);assert.equal(limited.headers.get('Cache-Control'),'private, no-store');assert(Number(limited.headers.get('Retry-After'))>0);assert.equal(calls,0);
 const missing=await handleArchiveAssistant(request(),{} as AssistantEnv,provider,now);assert.equal(missing.status,503);
});
test('invalid JSON shapes fail without provider calls or leaked error details',async t=>{
 const {env}=fixture(t);let calls=0;const provider:typeof fetch=async()=>{calls++;return success();};
 for(const body of ['null','[]','{"question":{},"extra":true}','bad JSON']){
 const r=new Request(request(),{body});assert.equal((await handleArchiveAssistant(r,env,provider,now)).status,400);
 }assert.equal(calls,0);
});
