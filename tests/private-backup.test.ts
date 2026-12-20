import assert from 'node:assert/strict';import test from 'node:test';import { DatabaseSync } from 'node:sqlite';import fs from 'node:fs';
import { handleBackup } from '../server/backup';import type { MemoryEnv } from '../server/memories';
function fixture(){const sqlite=new DatabaseSync(':memory:');for(const name of fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())sqlite.exec(fs.readFileSync('drizzle/'+name,'utf8'));const db={prepare(sql:string){return {async all(){return {results:sqlite.prepare(sql).all()};}};},async batch(statements:Array<{all:()=>Promise<unknown>}>){return Promise.all(statements.map(s=>s.all()));}};const bytes=new Uint8Array([1,2,3]);return {sqlite,env:{DB:db,BUCKET:{async list(){return {objects:[{key:'private/photo',size:3,etag:'test',uploaded:new Date()}],truncated:false};},async get(key:string){return key==='private/photo'?{body:bytes}:null;}},MEMORY_EDITOR_EMAIL:'editor@example.org'} as unknown as MemoryEnv};}
function request(query='',owner=true){return new Request('https://zeauddinahmed.com/api/maintenance/backup'+query,{headers:owner?{'oai-authenticated-user-id':'owner','oai-authenticated-user-email':'editor@example.org'}:{}});}
test('backup rejects anonymous access and restores schema, private records and object bytes',async()=>{
 const {env,sqlite}=fixture();sqlite.exec("INSERT INTO memory_rate_limits(key,count,expires_at) VALUES('private-digest',2,123)");
 assert.equal((await handleBackup(request('',false),env)).status,403);
 assert.equal((await handleBackup(request('?key=private%2Fphoto',false),env)).status,403);
 const response=await handleBackup(request(),env);assert.equal(response.status,200);assert.equal(response.headers.get('Cache-Control'),'private, no-store');
 const exported=await response.json() as {expectedTables:string[];rowCounts:Record<string,number>;schema:Array<{type:string;sql:string}>;tables:Record<string,Record<string,unknown>[]>};
 assert.equal(exported.expectedTables.length,12);assert.deepEqual([...exported.expectedTables].sort(),Object.keys(exported.tables).sort());
 assert.equal(exported.rowCounts.memory_rate_limits,1);
 const restored=new DatabaseSync(':memory:');for(const type of ['table','index'])for(const item of exported.schema.filter(i=>i.type===type))restored.exec(item.sql);
 for(const [table,rows] of Object.entries(exported.tables))for(const row of rows){const cols=Object.keys(row);restored.prepare(`INSERT INTO "${table}" (${cols.map(c=>'"'+c+'"').join(',')}) VALUES (${cols.map(()=>'?').join(',')})`).run(...Object.values(row) as never[]);}
 assert.deepEqual({...restored.prepare('SELECT * FROM memory_rate_limits').get()},{key:'private-digest',count:2,expires_at:123});assert.equal(restored.prepare('PRAGMA integrity_check').get()!.integrity_check,'ok');
 assert.deepEqual(new Uint8Array(await (await handleBackup(request('?key=private%2Fphoto'),env)).arrayBuffer()),new Uint8Array([1,2,3]));
 assert.equal((await handleBackup(request('?key=missing'),env)).status,404);restored.close();sqlite.close();
});

test('backup refuses partial oversized-table exports and rejects owner POST requests',async()=>{
 const {env,sqlite}=fixture();
 sqlite.exec('BEGIN');const insert=sqlite.prepare('INSERT INTO memory_rate_limits(key,count,expires_at) VALUES(?,1,123)');for(let i=0;i<1001;i++)insert.run('synthetic-'+i);sqlite.exec('COMMIT');
 const exported=await handleBackup(request(),env);assert.equal(exported.status,409);const failure=await exported.json() as Record<string,unknown>;assert(!('tables' in failure));
 const post=new Request(request(),{method:'POST'});assert.equal((await handleBackup(post,env)).status,405);sqlite.close();
});
