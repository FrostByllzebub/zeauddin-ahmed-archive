import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {validateBackupSnapshot} from '../lib/backup-contract.mjs';

export function safeObjectPath(root,key){
 if(typeof key!=='string'||!key||key.includes('\\')||key.includes(':')||key.startsWith('/')||key.split('/').some(p=>!p||p==='.'||p==='..'))throw Error('unsafe-object-path');
 const value=path.resolve(root,key),relative=path.relative(path.resolve(root),value);
 if(!relative||relative.startsWith('..')||path.isAbsolute(relative))throw Error('unsafe-object-path');
 return value;
}
const canonical=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
export const stableTables=snapshot=>canonical(Object.fromEntries(Object.entries(snapshot.tables).map(([table,rows])=>[table,rows.map(canonical).sort()])));
const stableObjects=objects=>canonical([...objects].sort((a,b)=>a.key.localeCompare(b.key)));
const write=(file,data)=>fs.writeFileSync(file,data,{flag:'wx',mode:0o600});
const json=(file,data)=>write(file,JSON.stringify(data,null,2)+'\n');
async function bounded(response,max){
 if(!response.ok)throw Error('export-http-'+response.status);
 const reader=response.body?.getReader();if(!reader)throw Error('empty-response');
 const chunks=[];let size=0;
 while(true){const item=await reader.read();if(item.done)break;size+=item.value.length;if(size>max){await reader.cancel();throw Error('export-size-limit');}chunks.push(item.value);}
 return Buffer.concat(chunks);
}
// No arbitrary destination URL: the bearer credential is sent only to this site,
// with redirects forbidden. All files remain inside a fresh private directory.
/** @param {{directory:string,token:string,request?:(url:URL,options:RequestInit)=>Promise<Response>}} options */
export async function capturePrivateBackup({directory,token,request=fetch}){
 if(!/^[a-f0-9]{64}$/.test(token||''))throw Error('backup-credential-unavailable');
 fs.mkdirSync(directory,{mode:0o700});
 const get=async params=>{
  const url=new URL('https://zeauddinahmed.com/api/maintenance/automated-backup');
  for(const [key,value] of Object.entries(params||{}))url.searchParams.set(key,value);
  return request(url,{headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(30000),cache:'no-store'});
 };
 const snapshot=async()=>{
  const value=JSON.parse((await bounded(await get(),24*1024*1024)).toString('utf8'));
  const contract=validateBackupSnapshot(value);if(contract.scope!=='current-12-table-snapshot')throw Error('current-snapshot-required');return value;
 };
 const listing=async()=>{
  const objects=[];let cursor=null;const cursors=new Set();
  for(let page=0;page<100;page++){
   const result=JSON.parse((await bounded(await get({objects:'1',...(cursor?{cursor}: {})}),24*1024*1024)).toString('utf8'));
   if(!Array.isArray(result.objects)||result.objects.length>100)throw Error('invalid-object-list');
   objects.push(...result.objects);if(objects.length>1000)throw Error('object-count-limit');
   if(result.cursor===null){if(new Set(objects.map(o=>o.key)).size!==objects.length)throw Error('duplicate-object');return objects;}
   if(typeof result.cursor!=='string'||!result.cursor||cursors.has(result.cursor))throw Error('invalid-object-cursor');
   cursor=result.cursor;cursors.add(cursor);
  }
  throw Error('object-page-limit');
 };
 const first=await snapshot(),objects=await listing(),root=path.join(directory,'objects');fs.mkdirSync(root,{mode:0o700});
 const hashes=[];let total=0;
 for(const object of objects){
  if(!Number.isInteger(object.size)||object.size<0||object.size>32*1024*1024)throw Error('object-size-limit');
  const file=safeObjectPath(root,object.key);total+=object.size;if(total>256*1024*1024)throw Error('backup-byte-limit');
  const data=await bounded(await get({key:object.key}),32*1024*1024);
  if(data.length!==object.size)throw Error('object-size-mismatch');
  fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});write(file,data);
  hashes.push({key:object.key,size:data.length,sha256:createHash('sha256').update(data).digest('hex')});
 }
 const second=await snapshot(),after=await listing();
 if(stableTables(first)!==stableTables(second)||canonical(first.schema)!==canonical(second.schema)||stableObjects(objects)!==stableObjects(after))throw Error('source-changed-during-capture');
 const keys=new Set(objects.map(o=>o.key));
 for(const rows of Object.values(first.tables))for(const row of rows)if(typeof row.photo_key==='string'&&row.photo_key&&!keys.has(row.photo_key))throw Error('referenced-photo-missing');
 json(path.join(directory,'private-database-backup.json'),first);
 json(path.join(directory,'private-object-manifest.json'),{format:1,createdAt:new Date().toISOString(),complete:true,objects});
 json(path.join(directory,'checksums.json'),{format:1,objects:hashes});
 return {tables:first.expectedTables.length,rows:Object.values(first.tables).reduce((n,r)=>n+r.length,0),objects:objects.length,objectBytes:total,consistent:true};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [directory,healthFile]=process.argv.slice(2);let stage='capture';
 const health={format:1,createdAt:new Date().toISOString(),captureSucceeded:false,databaseRestorePassed:false,objectsRecoverable:false,healthy:false};
 try{
  if(!directory||!healthFile)throw Error('missing-output-path');
  Object.assign(health,await capturePrivateBackup({directory,token:process.env.BACKUP_AUTOMATION_TOKEN}));health.captureSucceeded=true;
  const run=(script,args)=>spawnSync(process.execPath,['--no-warnings',script,...args],{encoding:'utf8',maxBuffer:1024*1024,timeout:120000});
  stage='database-restore';
  const db=run('scripts/verify-private-backup.mjs',[path.join(directory,'private-database-backup.json'),path.join(directory,'recovery.sqlite')]);
  health.databaseRestorePassed=db.status===0;
  if(db.status===0)json(path.join(directory,'database-verification.json'),JSON.parse(db.stdout));
  stage='object-recovery';
  const objects=run('scripts/verify-private-objects.mjs',[path.join(directory,'private-object-manifest.json'),path.join(directory,'objects'),path.join(directory,'checksums.json'),path.join(directory,'private-database-backup.json')]);
  health.objectsRecoverable=objects.status===0;
  try{const report=JSON.parse(objects.stdout);json(path.join(directory,'object-verification.json'),report);health.objectFailures=report.failures;health.preservedDamagedEvidence=report.preservedDamagedEvidence;health.photoReferencesChecked=report.photoReferencesChecked;}catch{health.objectFailures=[{kind:'verification-process-failed'}];}
  health.healthy=health.databaseRestorePassed&&health.objectsRecoverable;
 }catch{health.failureStage=stage;}
 // Never print raw HTTP bodies, paths, object keys, contacts or subprocess errors.
 json(healthFile,health);console.log(JSON.stringify(health));
 if(!fs.existsSync(directory))process.exitCode=1;
}
