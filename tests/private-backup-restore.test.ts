import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {backupTables,validateBackupSnapshot} from '../lib/backup-contract.mjs';

function fixture(){
  const db=new DatabaseSync(':memory:');
  for(const file of fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())db.exec(fs.readFileSync('drizzle/'+file,'utf8'));
  assert.deepEqual(db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(r=>r.name).sort(),[...backupTables].sort(),'Every application migration table must be in the backup contract');
  db.exec("INSERT INTO memory_rate_limits(key,count,expires_at) VALUES('synthetic-limit',3,123)");
  const schema=db.prepare("SELECT name,type,sql,tbl_name FROM sqlite_master WHERE type IN ('table','index') AND sql IS NOT NULL").all().filter(r=>backupTables.includes(String(r.name))||(r.type==='index'&&backupTables.includes(String(r.tbl_name))));
  const tables=Object.fromEntries(backupTables.map(name=>[name,db.prepare(`SELECT * FROM "${name}"`).all()]));db.close();
  return {format:1,expectedTables:[...backupTables],rowCounts:Object.fromEntries(Object.entries(tables).map(([name,rows])=>[name,rows.length])),schema,tables};
}

test('backup contract rejects omitted tables/counts and distinguishes historical snapshots',()=>{
  const data=fixture();assert.equal(validateBackupSnapshot(data).scope,'current-12-table-snapshot');
  assert.throws(()=>validateBackupSnapshot({format:1,tables:{}}),/Missing/);
  const missing=structuredClone(data);delete missing.tables.works;assert.throws(()=>validateBackupSnapshot(missing),/Missing/);
  const wrong=structuredClone(data);wrong.rowCounts.memory_rate_limits=2;assert.throws(()=>validateBackupSnapshot(wrong),/count mismatch/);
  const historical: Omit<typeof data, "expectedTables"> & {expectedTables?: typeof data.expectedTables} = structuredClone(data);delete historical.expectedTables;delete historical.tables.performance_counts;delete historical.rowCounts.performance_counts;historical.schema=historical.schema.filter((r)=>r.name!=='performance_counts');
  assert.equal(validateBackupSnapshot(historical).scope,'historical-11-table-snapshot');
});

test('restore CLI verifies all rows, refuses overwrites and never executes snapshot SQL',t=>{
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'zea-backup-test-'));
  t.after(()=>{assert(path.resolve(folder).startsWith(path.resolve(os.tmpdir())+path.sep));assert(path.basename(folder).startsWith('zea-backup-test-'));fs.rmSync(folder,{recursive:true,force:true});});
  const input=path.join(folder,'synthetic.json'),output=path.join(folder,'restored.sqlite');
  const run=(out:string)=>spawnSync(process.execPath,['--no-warnings','scripts/verify-private-backup.mjs',input,out],{encoding:'utf8'});
  const data=fixture();fs.writeFileSync(input,JSON.stringify(data));
  const result=run(output);assert.equal(result.status,0,result.stderr);const report=JSON.parse(result.stdout);
  assert.equal(report.tables,12);assert.equal(report.rows,1);assert.equal(report.integrity,'ok');assert.equal(report.foreignKeys,'ok');
  const before=fs.readFileSync(output);assert.notEqual(run(output).status,0);assert.deepEqual(fs.readFileSync(output),before);
  const bad=structuredClone(data);bad.schema[0].sql+='; CREATE TABLE injected (value text)';fs.writeFileSync(input,JSON.stringify(bad));
  const rejected=path.join(folder,'rejected.sqlite');assert.notEqual(run(rejected).status,0);
  const db=new DatabaseSync(rejected,{readOnly:true});assert.equal(db.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name='injected'").get()!.n,0);db.close();
  const incomplete=structuredClone(data);delete incomplete.tables.memory_submissions;fs.writeFileSync(input,JSON.stringify(incomplete));
  const absent=path.join(folder,'must-not-exist.sqlite');assert.notEqual(run(absent).status,0);assert.equal(fs.existsSync(absent),false);
});
