// Synthetic malformed/admission probes ONLY in the configured private staging site.
import fs from 'node:fs';
import {runtimeFingerprint} from './release-contract.mjs';
const config=JSON.parse(fs.readFileSync('release/environments.json','utf8'));
const {accessToken}=JSON.parse(fs.readFileSync(0,'utf8'));
if(!accessToken)throw Error('Private staging audience access required on stdin');
const origin=config.staging.origin,checks=[];
async function request(path,options={}){
 const url=new URL(path,origin);if(url.origin!==origin)throw Error('Unexpected origin');
 const r=await fetch(url,{...options,redirect:'error',headers:{Origin:origin,'OAI-Sites-Authorization':`Bearer ${accessToken}`,...options.headers},signal:AbortSignal.timeout(20000)});
 if(r.headers.get('x-archive-environment')!=='staging')throw Error('Staging identity missing');return r;
}
async function check(name,path,body,type,expected,extra={}){
 const r=await request(path,{method:'POST',body,headers:{'Content-Type':type,...extra}});
 if(r.status!==expected)throw Error(`${name}: expected ${expected}, got ${r.status}`);
 checks.push({name,passed:true,status:r.status});return r;
}
const info=await (await request('/api/release')).json();
if(info.fingerprint!==runtimeFingerprint().fingerprint)throw Error('Wrong release');
await check('assistant_cross_origin','/api/archive-assistant','{}','application/json',403,{Origin:config.production.origin});
await check('memory_wrong_media','/api/memories','{}','application/json',415);
await check('memory_malformed_multipart','/api/memories','broken','multipart/form-data; boundary=wrong',400);
const duplicate=new FormData();duplicate.append('story','synthetic one');duplicate.append('story','synthetic two');
const repeated=await request('/api/memories',{method:'POST',body:duplicate});if(repeated.status!==400)throw Error('Duplicate fields accepted');checks.push({name:'duplicate_form_fields',passed:true,status:400});
await check('memory_streamed_size','/api/memories','x'.repeat(6*1024*1024+1),'multipart/form-data; boundary=synthetic',413);
await check('assistant_null_json','/api/archive-assistant','null','application/json',400);
await check('assistant_body_size','/api/archive-assistant','x'.repeat(1537),'application/json',413);
for(const [route,type] of [['/api/memories','application/json'],['/api/archive-assistant','application/json']]){
 let limited=false;
 for(let i=0;i<31;i++){
  const r=await request(route,{method:'POST',headers:{'Content-Type':type},body:route.includes('assistant')?'null':'{}'});
  if(r.status===429){if(!Number(r.headers.get('Retry-After'))||!r.headers.get('Cache-Control')?.includes('no-store'))throw Error('Unsafe limit response');limited=true;break;}
  if(![400,415].includes(r.status))throw Error('Unexpected admission response '+r.status);
 }
 if(!limited)throw Error('Network limit not enforced');checks.push({name:route+':real_network_limit',passed:true,status:429});
}
if(!(await request('/archive')).ok)throw Error('Reading unavailable');checks.push({name:'reading_stays_available',passed:true,status:200});
const report={checkedAt:new Date().toISOString(),fingerprint:info.fingerprint,origin,passed:true,checks,scope:'Private staging only. Invalid requests/counters; no stories, photos, contacts, editor identity or provider calls submitted. Rate windows intentionally left intact.'};
fs.mkdirSync('output/release',{recursive:true});fs.writeFileSync('output/release/public-abuse-checks.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
