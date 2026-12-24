import fs from 'node:fs';
import tls from 'node:tls';
import {pathToFileURL} from 'node:url';

export const origin='https://zeauddinahmed.com';
export const repository='FrostByllzebub/zeauddin-ahmed-archive';
export function backupProblems(workflow,runs,artifacts,now=Date.now()) {
  const issues=[];
  if(workflow.state!=='active')issues.push('backup_schedule_disabled');
  const completed=runs.filter(r=>r.path==='.github/workflows/private-backup.yml'&&r.head_branch==='main'&&r.status==='completed').sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))[0];
  if(!completed || !Number.isFinite(Date.parse(completed.created_at)) || now-Date.parse(completed.created_at)>36*3600000)issues.push('backup_overdue');
  if(completed){
    if(completed.conclusion!=='success')issues.push('backup_recovery_failed');
    if(!artifacts.some(a=>a.workflow_run?.id===completed.id&&a.name===`private-backup-${completed.id}-${completed.run_attempt}`&&!a.expired&&a.size_in_bytes>0&&Date.parse(a.expires_at)>now))issues.push('backup_artifact_missing');
  }
  return issues;
}
export function certificateDays(validTo,now=Date.now()) {const days=(Date.parse(validTo)-now)/86400000;if(!Number.isFinite(days))throw Error('certificate_invalid');return Math.floor(days);}
export function readCertificate(){return new Promise((resolve,reject)=>{
  const socket=tls.connect({host:'zeauddinahmed.com',port:443,servername:'zeauddinahmed.com',rejectUnauthorized:true},()=>{const valid=socket.authorized&&socket.getPeerCertificate().valid_to;socket.end();if(valid)resolve(valid);else reject(Error('certificate_invalid'));});
  socket.setTimeout(10000,()=>socket.destroy(Error('certificate_timeout')));socket.once('error',()=>reject(Error('certificate_unavailable')));
});}
async function limitedText(response,max=2*1024*1024){
  const reader=response.body?.getReader();if(!reader)return '';let size=0;const parts=[];
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw Error('response_too_large');}parts.push(value);}
  return Buffer.concat(parts).toString('utf8');
}
export async function monitor({request=fetch,certificate=readCertificate,now=Date.now(),token=process.env.GH_TOKEN,delay=()=>new Promise(r=>setTimeout(r,1500))}={}){
  const checks=[];
  const check=async(id,action)=>{const start=Date.now();let ok=false;for(let attempt=0;attempt<2;attempt++){try{await action();ok=true;break;}catch{if(!attempt)await delay();}}checks.push({id,ok,durationMs:Date.now()-start});};
  const get=async(path,{github=false,method='GET'}={})=>{
    const base=github?'https://api.github.com/repos/'+repository:origin;
    const response=await request(base+path,{method,redirect:'manual',signal:AbortSignal.timeout(12000),headers:github?{'Accept':'application/vnd.github+json',...(token?{Authorization:'Bearer '+token}:{})}:{'Cache-Control':'no-cache'}});
    return response;
  };
  const json=async(path,github=false)=>{const r=await get(path,{github});if(r.status!==200)throw Error('http');return JSON.parse(await limitedText(r));};
  const document=async(path)=>{const r=await get(path);if(r.status!==200||!r.headers.get('content-type')?.includes('text/html'))throw Error('document');
    for(const h of ['content-security-policy','strict-transport-security','x-content-type-options'])if(!r.headers.get(h))throw Error('headers');
    const html=await limitedText(r);if(!html.includes('main-content'))throw Error('document');return html;};
  await check('tls_certificate',async()=>{if(certificateDays(await certificate(),now)<14)throw Error('expiry');});
  for(const [id,path]of [['home','/'],['archive','/archive'],['memories_page','/memories'],['research','/explore'],['library','/library'],['statistics','/statistics'],['bibliography','/bibliography'],['policy','/policies'],['author','/about'],['banking_book','/books/banking'],['easy_reader','/articles/2019-12-15-angg-prtyngg-sngyojne-ain'],['reading_copy','/articles/2018-01-01-ye-deshe-amuslim-bhotar-ny']])await check(id,()=>document(path));
  await check('article_and_cover',async()=>{const html=await document('/articles/2026-12-13-shotto-bola-kintu-baron');const image=html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/)?.[1];if(!image)throw Error('image');const url=new URL(image,origin);if(url.origin!==origin)throw Error('image_origin');const r=await get(url.pathname,{method:'HEAD'});if(r.status!==200||!r.headers.get('content-type')?.startsWith('image/'))throw Error('image');});
  await check('search',async()=>{const r=await json('/api/archive-search?q='+encodeURIComponent('বাংলাদেশ'));if(r.format!==1||!Array.isArray(r.slugs)||r.total<1||r.total!==r.slugs.length)throw Error('search');});
  await check('search_asset',async()=>{const m=await json('/search-manifest.json');if(m.format!==3||!m.years?.length)throw Error('manifest');const y=m.years[0];if(!/^\d{4}$/.test(y))throw Error('year');const s=await json('/search-shards/'+y+'.json');if(!s.records?.length)throw Error('shard');});
  await check('storage_health',async()=>{if((await json('/api/health')).ok!==true)throw Error('health');});
  await check('memory_read',async()=>{const m=await json('/api/memories');if(!Array.isArray(m.memories))throw Error('memories');});
  await check('retired_redirect',async()=>{const r=await get('/publications');if(r.status!==301||r.headers.get('location')!==origin+'/archive')throw Error('redirect');});
  await check('private_access_denied',async()=>{const r=await get('/api/memories/admin');if(![401,403].includes(r.status))throw Error('privacy');});
  await check('series_order',async()=>{
    const first='2019-09-08-asam-kamrup-kamakhya-1';
    const list=await json('/api/series?slug='+first);
    if(list.length!==2||list[0].slug!==first||list[1].slug!=='2019-09-15-asam-kamrup-kamakhya-2'||list.some(a=>!a.paragraphs?.length))throw Error('series');
  });
  await check('permanent_paragraph',async()=>{
    const page=await get('/articles/2019-09-08-asam-kamrup-kamakhya-1');
    if(page.status!==200||!(await limitedText(page)).includes('id="p-1-1"'))throw Error('citation');
  });
  await check('production_identity',async()=>{
    const info=await json('/api/release');
    if(info.environment!=='production'||!/[0-9a-f]{64}/.test(info.fingerprint))throw Error('identity');
  });
  await check('feed',async()=>{const r=await get('/feed.xml');if(r.status!==200||!(await limitedText(r)).includes('<rss'))throw Error('feed');});
  await check('backup_metadata_access',async()=>{
    const w=await json('/actions/workflows/private-backup.yml',true),r=await json('/actions/workflows/private-backup.yml/runs?per_page=10&branch=main',true);
    // Repository artifact metadata only; never download or decrypt private archives.
    const latest=(r.workflow_runs??[]).filter(r=>r.status==='completed').sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))[0];
    const a=latest?await json('/actions/runs/'+latest.id+'/artifacts?per_page=100',true):{artifacts:[]};
    for(const id of backupProblems(w,r.workflow_runs??[],a.artifacts??[],now))checks.push({id,ok:false,durationMs:0});
  });
  return {format:1,checkedAt:new Date(now).toISOString(),healthy:checks.every(c=>c.ok),checks,failures:checks.filter(c=>!c.ok).map(c=>c.id)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=await monitor();const output=process.argv[2]??'output/monitoring/report.json';fs.mkdirSync(new URL('.',pathToFileURL(output.startsWith('/')?output:process.cwd()+'/'+output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({healthy:report.healthy,checks:report.checks.length,failures:report.failures}));if(!report.healthy)process.exitCode=1;
}
