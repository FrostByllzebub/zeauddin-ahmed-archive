import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {inflateSync} from 'node:zlib';
import {PhotonImage} from '@cf-wasm/photon';
import {handleMemoryRequest,type MemoryEnv} from '../server/memories';
import {photoSHA,repairQAPNG,QA_ORIGINAL_SHA,QA_EVIDENCE_KEY} from '../server/qa-photo-recovery';
import {validPNG} from '../lib/png-integrity';
import {validPhotoBytes} from '../lib/memory-policy';

const damaged=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQAAAABJRU5ErkJggg==','base64');
const title='[QA — WITHDRAWN] Deployment validation';
const story='This is a clearly labeled private deployment validation, not a real memory. It must remain unpublished and will be immediately withdrawn after storage checks.';
const id='11111111-1111-4111-8111-111111111111',key='synthetic/qa.png';
function fixture() {
  const sql=new DatabaseSync(':memory:');
  sql.exec(fs.readFileSync('drizzle/0000_loose_human_cannonball.sql','utf8'));
  sql.prepare("INSERT INTO memory_submissions(id,name,public_name,email,relationship,title,story,status,photo_key,photo_type,photo_bytes,consent_story,consent_photo,token_hash,submission_key) VALUES(?,'QA','QA','qa@example.org','পাঠক',?,?,'withdrawn',?,'image/png',67,1,1,'test','test')").run(id,title,story,key);
  const objects=new Map<string,{bytes:Uint8Array;etag:string;httpMetadata?:object;customMetadata?:object}>([[key,{bytes:damaged,etag:'before'}]]);
  let conflict=false,dbFail=false,puts=0;
  const prepare=(query:string)=>{let values:unknown[]=[];const stmt={bind(...v:unknown[]){values=v;return stmt;},async first(){return sql.prepare(query).get(...values as never[])||null;},async all(){return {results:sql.prepare(query).all(...values as never[])};},async run(){return sql.prepare(query).run(...values as never[]);}};return stmt;};
  const env={MEMORY_EDITOR_EMAIL:'editor@example.org',DB:{prepare,async batch(statements:Array<{run:()=>Promise<unknown>}>){if(dbFail)throw Error('synthetic interruption');for(const s of statements)await s.run();}},BUCKET:{async get(k:string){const o=objects.get(k);return o?{...o,size:o.bytes.length,arrayBuffer:async()=>Uint8Array.from(o.bytes).buffer}:null;},async put(k:string,b:Uint8Array,options:{onlyIf?:{etagDoesNotMatch?:string;etagMatches?:string};httpMetadata?:object;customMetadata?:object}){puts++;const o=objects.get(k);if(options.onlyIf?.etagDoesNotMatch==='*'&&o)return null;if(options.onlyIf?.etagMatches&&(conflict||options.onlyIf.etagMatches!==o?.etag))return null;objects.set(k,{bytes:Uint8Array.from(b),etag:'after',httpMetadata:options.httpMetadata,customMetadata:options.customMetadata});return {etag:'after'};}}} as unknown as MemoryEnv;
  const request=(action='recover_qa_photo',owner=true,origin='https://zeauddinahmed.com')=>new Request(`https://zeauddinahmed.com/api/memories/admin/${id}`,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...(owner?{'oai-authenticated-user-id':'owner','oai-authenticated-user-email':'editor@example.org'}:{})},body:JSON.stringify({action})});
  return {env,sql,objects,request,close:()=>sql.close(),conflict:()=>{conflict=true;},failDB:(value:boolean)=>{dbFail=value;},puts:()=>puts};
}

test('QA container repair preserves original IHDR, complete compressed pixels and decoded white RGBA',async()=>{
  assert.equal(await photoSHA(damaged),QA_ORIGINAL_SHA);assert(!validPNG(damaged));assert(!validPhotoBytes(damaged,'image/png'));
  const repaired=await repairQAPNG(damaged);assert(validPNG(repaired));assert(validPhotoBytes(repaired,'image/png'));assert.equal(repaired.length,68);
  assert.deepEqual(repaired.subarray(0,52),new Uint8Array(damaged.subarray(0,52)));
  assert.deepEqual(inflateSync(repaired.subarray(41,52)),inflateSync(damaged.subarray(41,52)));
  const image=PhotonImage.new_from_byteslice(repaired);try{assert.deepEqual(Array.from(image.get_raw_pixels()),[255,255,255,255]);}finally{image.free();}
  await assert.rejects(repairQAPNG(repaired));
  const crcDamaged=Uint8Array.from(repaired);crcDamaged[52]^=1;assert(!validPNG(crcDamaged));
  assert(!validPNG(repaired.subarray(0,67)));assert(!validPNG(Buffer.concat([repaired,Buffer.from([0])])));
});
test('owner-only dry-run makes no writes; recovery retains exact evidence, withdrawal and consent; retry is idempotent',async t=>{
  const f=fixture();t.after(f.close);const before={...f.sql.prepare('SELECT * FROM memory_submissions').get()};
  assert.equal((await handleMemoryRequest(f.request('recover_qa_photo',false),f.env)).status,401);
  assert.equal((await handleMemoryRequest(f.request('recover_qa_photo',true,'https://untrusted.example'),f.env)).status,403);
  assert.equal((await handleMemoryRequest(f.request('check_qa_photo'),f.env)).status,200);assert.equal(f.puts(),0);
  for(let i=0;i<2;i++)assert.equal((await handleMemoryRequest(f.request(),f.env)).status,200);
  const after={...f.sql.prepare('SELECT * FROM memory_submissions').get()};assert.deepEqual(after,{...before,photo_bytes:68});
  assert.deepEqual(f.objects.get(QA_EVIDENCE_KEY)!.bytes,new Uint8Array(damaged));assert(validPNG(f.objects.get(key)!.bytes));
  assert.equal(f.sql.prepare("SELECT count(*) n FROM memory_events WHERE action='qa_photo_container_recovered'").get()!.n,1);
  const pub=await handleMemoryRequest(new Request('https://zeauddinahmed.com/api/memories'),f.env);assert.deepEqual(await pub.json(),{memories:[]});
  assert.equal((await handleMemoryRequest(new Request(`https://zeauddinahmed.com/api/memories/photo/${id}`),f.env)).status,404);
});
test('refuses non-QA, changed evidence and concurrent object overwrite; resumes interrupted DB update',async t=>{
  const a=fixture();t.after(a.close);a.sql.exec("UPDATE memory_submissions SET title='Genuine memory'");assert.equal((await handleMemoryRequest(a.request(),a.env)).status,409);assert.equal(a.puts(),0);
  const b=fixture();t.after(b.close);b.objects.set(QA_EVIDENCE_KEY,{bytes:new Uint8Array([1]),etag:'wrong'});assert.equal((await handleMemoryRequest(b.request(),b.env)).status,500);assert.deepEqual(b.objects.get(key)!.bytes,damaged);
  const c=fixture();t.after(c.close);c.conflict();assert.equal((await handleMemoryRequest(c.request(),c.env)).status,409);assert(c.objects.has(QA_EVIDENCE_KEY));assert.deepEqual(c.objects.get(key)!.bytes,damaged);
  const d=fixture();t.after(d.close);d.failDB(true);assert.equal((await handleMemoryRequest(d.request(),d.env)).status,500);assert(d.objects.has(QA_EVIDENCE_KEY));d.failDB(false);assert.equal((await handleMemoryRequest(d.request(),d.env)).status,200);assert.equal(d.sql.prepare('SELECT photo_bytes FROM memory_submissions').get()!.photo_bytes,68);
});
