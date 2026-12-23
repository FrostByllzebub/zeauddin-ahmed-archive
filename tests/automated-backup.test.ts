import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {DatabaseSync} from 'node:sqlite';
import {spawnSync} from 'node:child_process';
import {PhotonImage} from '@cf-wasm/photon';
import {capturePrivateBackup,safeObjectPath,stableTables} from '../scripts/capture-private-backup.mjs';
import {handleAutomatedBackup} from '../server/automated-backup';
import {handleBackup} from '../server/backup';
import type {MemoryEnv} from '../server/memories';
const token='a'.repeat(64);
function fixture(t:TestContext){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'zea-auto-backup-'));
 const sqlite=new DatabaseSync(':memory:');
 for(const name of fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())sqlite.exec(fs.readFileSync('drizzle/'+name,'utf8'));
 sqlite.exec("INSERT INTO memory_rate_limits(key,count,expires_at) VALUES('synthetic',1,123)");
 const image=new PhotonImage(new Uint8Array([50,70,90,255]),1,1);let bytes:Uint8Array;try{bytes=image.get_bytes();}finally{image.free();}
 const db={prepare(sql:string){return {async all(){return {results:sqlite.prepare(sql).all()};}};},async batch(statements:Array<{all:()=>Promise<unknown>}>){return Promise.all(statements.map(s=>s.all()));}};
 const env={DB:db,BUCKET:{async list(){return {objects:[{key:'private/sample.png',size:bytes.length,etag:'synthetic',uploaded:new Date('2026-12-01'),httpMetadata:{contentType:'image/png'}}],truncated:false};},async get(key:string){return key==='private/sample.png'?{body:bytes}:null;}},BACKUP_AUTOMATION_TOKEN:token,MEMORY_EDITOR_EMAIL:'editor@example.org'} as unknown as MemoryEnv;
 const request=async(url:URL,options:RequestInit)=>{assert.equal(url.origin,'https://zeauddinahmed.com');assert.equal(url.pathname,'/api/maintenance/automated-backup');assert.equal(options.redirect,'error');return handleAutomatedBackup(new Request(url,options),env);};
 t.after(()=>{sqlite.close();assert(path.resolve(folder).startsWith(path.resolve(os.tmpdir())+path.sep));assert(path.basename(folder).startsWith('zea-auto-backup-'));fs.rmSync(folder,{recursive:true,force:true});});
 return {folder,sqlite,env,request,bytes};
}
test('dedicated credential grants export only; missing/wrong credentials and mutations are rejected',async t=>{
 const {env}=fixture(t),url='https://zeauddinahmed.com/api/maintenance/automated-backup';
 for(const headers of [{},{Authorization:'Bearer '+'b'.repeat(64)},{'oai-authenticated-user-id':'owner','oai-authenticated-user-email':'editor@example.org'}] as Array<Record<string,string>>)assert.equal((await handleAutomatedBackup(new Request(url,{headers}),env)).status,403);
 const headers={Authorization:'Bearer '+token};
 assert.equal((await handleAutomatedBackup(new Request(url,{headers}),env)).status,200);
 for(const method of ['POST','PUT','DELETE'])assert.equal((await handleAutomatedBackup(new Request(url,{headers,method}),env)).status,405);
 assert.equal((await handleBackup(new Request('https://zeauddinahmed.com/api/maintenance/backup',{headers}),env)).status,403);
 assert.equal((await handleAutomatedBackup(new Request(url,{headers}),{...env,BACKUP_AUTOMATION_TOKEN:undefined})).status,403);
});
test('automated capture verifies stable inventories and yields a restorable database and decodable image',async t=>{
 const {folder,request,bytes}=fixture(t),directory=path.join(folder,'capture');
 const result=await capturePrivateBackup({directory,token,request});assert.equal(result.consistent,true);assert.equal(result.tables,12);assert.equal(result.objects,1);
 assert.deepEqual(fs.readFileSync(path.join(directory,'objects/private/sample.png')),Buffer.from(bytes));
 const run=(script:string,args:string[])=>spawnSync(process.execPath,['--no-warnings',script,...args],{encoding:'utf8'});
 assert.equal(run('scripts/verify-private-backup.mjs',[path.join(directory,'private-database-backup.json'),path.join(folder,'restored.sqlite')]).status,0);
 assert.equal(run('scripts/verify-private-objects.mjs',[path.join(directory,'private-object-manifest.json'),path.join(directory,'objects'),path.join(directory,'checksums.json')]).status,0);
 await assert.rejects(()=>capturePrivateBackup({directory,token,request}));
});
test('capture rejects changing source, incomplete pagination, unsafe paths and unavailable credentials',async t=>{
 const {folder,request,sqlite}=fixture(t);let snapshots=0;
 const changing=async(url:URL,options:RequestInit)=>{if(!url.search&&++snapshots===2)sqlite.exec("UPDATE memory_rate_limits SET count=2");return request(url,options);};
 const changed=path.join(folder,'changed');await assert.rejects(()=>capturePrivateBackup({directory:changed,token,request:changing}),/source-changed/);assert(!fs.existsSync(path.join(changed,'private-database-backup.json')));
 const repeated=async(url:URL,options:RequestInit)=>url.searchParams.has('objects')?new Response(JSON.stringify({objects:[],cursor:'repeated'})):request(url,options);
 await assert.rejects(()=>capturePrivateBackup({directory:path.join(folder,'cursor'),token,request:repeated}),/cursor/);
 for(const key of ['../secret','/secret','a\\b','C:secret','a/../secret'])assert.throws(()=>safeObjectPath(folder,key),/unsafe/);
 await assert.rejects(()=>capturePrivateBackup({directory:path.join(folder,'no-token'),token:'',request}));assert(!fs.existsSync(path.join(folder,'no-token')));
 assert.equal(stableTables({tables:{sample:[{b:2,a:1},{a:3,b:4}]}}),stableTables({tables:{sample:[{b:4,a:3},{a:1,b:2}]}}));
});
test('an empty complete object listing is a valid capture',async t=>{
 const {folder,request,env}=fixture(t);env.BUCKET.list=async()=>({objects:[],truncated:false,delimitedPrefixes:[]});
 const directory=path.join(folder,'empty'),result=await capturePrivateBackup({directory,token,request});assert.equal(result.objects,0);
 const manifest=JSON.parse(fs.readFileSync(path.join(directory,'private-object-manifest.json'),'utf8'));assert.equal(manifest.complete,true);
});
