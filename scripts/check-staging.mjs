import fs from 'node:fs';
import {once} from 'node:events';
import {runtimeFingerprint} from './release-contract.mjs';
const config=JSON.parse(fs.readFileSync('release/environments.json','utf8')),origin=config.staging.origin;
// Private access reaches the private Site, but never impersonates an editor.
let input='';process.stdin.setEncoding('utf8');process.stdin.on('data',chunk=>{input+=chunk;if(input.length>16384)throw Error('Oversized private connection input');});await once(process.stdin,'end');
const {accessToken}=JSON.parse(input);input='';if(!accessToken)throw Error('Private staging access required on stdin');
const request=async(path,options={})=>{
 const url=new URL(path,origin);if(url.origin!==origin)throw Error('Cross-environment request refused');
 const response=await fetch(url,{...options,redirect:'error',headers:{'OAI-Sites-Authorization':`Bearer ${accessToken}`,Origin:origin,...options.headers},signal:AbortSignal.timeout(30000)});
 if(response.headers.get('x-archive-environment')!=='staging'||!response.headers.get('x-robots-tag')?.includes('noindex'))throw Error('Staging identification/indexing guard missing');
 return response;
};
const expected=runtimeFingerprint(),checks=[];
async function check(name,action){await action();checks.push({name,passed:true});}
await check('release_identity',async()=>{const r=await request('/api/release'),b=await r.json();if(!r.ok||b.environment!=='staging'||b.fingerprint!==expected.fingerprint||b.schema!==expected.schema)throw Error('Staging candidate differs');});
for(const path of ['/','/archive','/memories','/policies','/articles/2026-12-13-shotto-bola-kintu-baron'])await check('document:'+path,async()=>{const r=await request(path),html=await r.text();if(!r.ok||!html.includes('main-content')||!html.includes('কৃত্রিম পরীক্ষার তথ্য'))throw Error('Staging document failed');});
await check('robots_disallowed',async()=>{if(!(await (await request('/robots.txt')).text()).includes('Disallow: /'))throw Error('Staging robots failed');});
await check('bengali_search',async()=>{const r=await request('/api/archive-search?q='+encodeURIComponent('বাংলাদেশ'));if((await r.json()).total<1)throw Error('Search failed');});
await check('bengali_assistant_citations',async()=>{const r=await request('/api/archive-assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:'বাংলাদেশ ব্যাংক নিয়ে লেখা'})});const b=await r.json();if(!r.ok||!b.sources?.length||b.sources.some(s=>!s.slug||!s.title))throw Error('Assistant evidence failed');});
for(const path of ['/api/memories/admin','/api/maintenance/backup','/api/maintenance/automated-backup'])await check('editor_identity_required:'+path,async()=>{if(![401,403].includes((await request(path)).status))throw Error('Private audience access incorrectly granted editor identity');});
await check('cross_origin_write_denied',async()=>{if((await request('/api/memories',{method:'POST',headers:{Origin:config.production.origin,'Content-Type':'application/json'},body:'{}'})).status!==403)throw Error('Cross-environment write accepted');});
const report={format:1,checkedAt:new Date().toISOString(),origin,projectId:config.staging.projectId,fingerprint:expected.fingerprint,schema:expected.schema,checks,passed:true};
fs.mkdirSync('output/release',{recursive:true});fs.writeFileSync('output/release/staging-checks.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
