import test from 'node:test';
import assert from 'node:assert/strict';
import {observeRequest,healthResponse} from '../server/monitoring';
import type {MemoryEnv} from '../server/memories';
import {monitor,backupProblems,certificateDays} from '../scripts/monitor-production.mjs';

test('Worker failures expose fixed categories, without request or exception data',async()=>{
  const logs:string[]=[];
  const request=new Request('https://example.org/api/memories?code=PRIVATE',{method:'POST',headers:{Authorization:'private-token'},body:'private story'});
  const response=await observeRequest(request,async()=>{throw Error('private email and photo key');},s=>logs.push(s));
  assert.equal(response.status,503);assert.equal(logs.length,1);
  assert.deepEqual(JSON.parse(logs[0]),{event:'production_failure',route:'memory_submission',status:503,method:'POST'});
  assert(!JSON.stringify(logs).includes('PRIVATE'));assert(!(await response.text()).includes('private'));
  await observeRequest(request,async()=>new Response(null,{status:400}),s=>logs.push(s));assert.equal(logs.length,1);
  await observeRequest(request,async()=>new Response(null,{status:500}),s=>logs.push(s));assert.equal(logs.length,2);
});
test('health probe is read-only, no-store and reveals no private storage contents',async()=>{
  let writes=0;const env={MEMORY_PRIVACY_KEY:'synthetic',MEMORY_EDITOR_EMAIL:'editor@example.org',DB:{prepare(sql:string){assert.equal(sql,'SELECT 1 AS ok');return {async first(){return {ok:1};},run(){writes++;}};}},BUCKET:{async list(options:RequestInit){assert.deepEqual(options,{limit:1});return {objects:[{key:'PRIVATE'}]};}}} as unknown as MemoryEnv;
  const request=new Request('https://example.org/api/health');
  const response=await healthResponse(request,env);assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert(!JSON.stringify(await response.json()).includes('PRIVATE'));assert.equal(writes,0);
  assert.equal((await healthResponse(new Request(request,{method:'POST'}),env)).status,405);
  assert.equal((await healthResponse(request,{...env,MEMORY_PRIVACY_KEY:undefined})).status,503);
  const broken={...env,BUCKET:{async list(){throw Error('private storage path');}}} as unknown as MemoryEnv;
  const failed=await healthResponse(request,broken);assert.equal(failed.status,503);assert(!(await failed.text()).includes('private storage path'));
});
const now=Date.parse('2026-12-20T18:00:00Z');
const run={id:123,run_attempt:1,path:'.github/workflows/private-backup.yml',head_branch:'main',status:'completed',conclusion:'success',created_at:'2026-12-20T06:43:00Z'};
const artifact={workflow_run:{id:123},name:'private-backup-123-1',expired:false,size_in_bytes:400,expires_at:'2027-01-19T06:43:00Z'};
test('backup health distinguishes disabled, overdue, failed recovery and expired artifacts',()=>{
  assert.deepEqual(backupProblems({state:'active'},[run],[artifact],now),[]);
  assert.deepEqual(backupProblems({state:'disabled_manually'},[],[],now),['backup_schedule_disabled','backup_overdue']);
  assert.deepEqual(backupProblems({state:'active'},[{...run,conclusion:'failure'}],[{...artifact,expired:true}],now),['backup_recovery_failed','backup_artifact_missing']);
  assert(backupProblems({state:'active'},[run],[artifact],now+37*3600000).includes('backup_overdue'));
  assert.equal(certificateDays('2026-12-30T18:00:00Z',now),10);assert.throws(()=>certificateDays('bad',now));
});
test('monitor retries failures, refuses redirects, uses only read-only allowlisted origins and sanitizes results',async()=>{
  let failHome=1;const methods:string[]=[];
  const request:typeof fetch=async(raw,options)=>{
    const url=new URL(raw instanceof Request ? raw.url : raw);assert(['https://zeauddinahmed.com','https://api.github.com'].includes(url.origin));assert(options);assert.equal(options.redirect,'manual');methods.push(options.method ?? "GET");if(url.origin!=='https://api.github.com')assert(!new Headers(options.headers).get('Authorization'));
    if(url.pathname==='/') {if(failHome-->0)throw Error('PRIVATE network diagnostic');}
    if(url.pathname==='/archive')return new Response('PRIVATE',{status:302,headers:{Location:'https://evil.example'}});
    const body=url.pathname.includes('private-backup.yml/runs')?{workflow_runs:[run]}:url.pathname.endsWith('private-backup.yml')?{state:'active'}:url.pathname.endsWith('/artifacts')?{artifacts:[artifact]}:url.pathname==='/api/health'?{ok:true}:url.pathname==='/api/archive-search'?{format:1,slugs:['a'],total:1}:url.pathname==='/search-manifest.json'?{format:3,years:['2026']}:url.pathname==='/search-shards/2026.json'?{records:[{}]}:url.pathname==='/api/memories'?{memories:[]}:null;
    if(body)return Response.json(body);
    if(url.pathname==='/api/memories/admin')return new Response(null,{status:403});
    if(url.pathname==='/publications')return new Response(null,{status:301,headers:{Location:'https://zeauddinahmed.com/archive'}});
    if(url.pathname==='/cover.png')return new Response(null,{headers:{'Content-Type':'image/png'}});
    if(url.pathname==='/api/series')return Response.json(['2019-09-08-asam-kamrup-kamakhya-1','2019-09-15-asam-kamrup-kamakhya-2'].map(slug=>({slug,paragraphs:['এক']})));
    if(url.pathname==='/api/release')return Response.json({environment:'production',fingerprint:'a'.repeat(64)});
    if(url.pathname==='/articles/2019-09-08-asam-kamrup-kamakhya-1')return new Response('<p id="p-1-1">এক</p>');
    if(url.pathname==='/feed.xml')return new Response('<rss>');
    return new Response('<main id="main-content"><meta property="og:image" content="/cover.png">',{headers:{'Content-Type':'text/html','Content-Security-Policy':"default-src 'self'",'Strict-Transport-Security':'max-age=31536000','X-Content-Type-Options':'nosniff'}});
  };
  const report=await monitor({request,certificate:async()=> '2027-06-20T00:00:00Z',now,token:'synthetic-token',delay:async()=>{}});
  assert.deepEqual(report.failures,['archive']);assert(!report.healthy);assert.equal(report.checks.length,25);assert(!JSON.stringify(report).includes('PRIVATE'));assert(methods.every(m=>m==='GET'||m==='HEAD'));assert.equal(failHome,-1);
});
