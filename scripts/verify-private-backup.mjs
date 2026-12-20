// Restore only into a NEW local SQLite file. Never execute exported SQL.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {validateBackupSnapshot} from '../lib/backup-contract.mjs';

const [input,output]=process.argv.slice(2);
assert(input&&output,'Usage: node scripts/verify-private-backup.mjs <private-export.json> <new-local.sqlite>');
assert(path.resolve(input)!==path.resolve(output),'Input and output must differ');
assert(fs.statSync(input).size<=32*1024*1024,'Backup exceeds verifier size limit');
const bytes=fs.readFileSync(input);
let data;try{data=JSON.parse(bytes.toString('utf8'));}catch{throw Error('Invalid backup JSON');}
const snapshot=validateBackupSnapshot(data);
const fd=fs.openSync(output,'wx',0o600);fs.closeSync(fd);
const db=new DatabaseSync(output);
// Normalize formatting/identifier backticks, preserving quoted SQL values exactly.
const normalizeSql=s=>s.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`|\s+/g,token=>token.startsWith('`')?token.slice(1,-1):/^\s/.test(token)?' ':token).trim();
try {
  const migrations=fileURLToPath(new URL('../drizzle/',import.meta.url));
  for(const file of fs.readdirSync(migrations).filter(n=>n.endsWith('.sql')).sort())db.exec(fs.readFileSync(path.join(migrations,file),'utf8'));
  if(data.schema){
    const trusted=db.prepare("SELECT name,type,sql FROM sqlite_master WHERE type IN ('table','index') AND sql IS NOT NULL").all();
    for(const entry of data.schema){
      const expected=trusted.find(r=>r.name===entry.name&&r.type===entry.type);
      assert(expected&&normalizeSql(expected.sql)===normalizeSql(entry.sql),'Export schema differs from reviewed migrations; use matching source revision');
    }
  }
  db.exec('PRAGMA foreign_keys=ON; BEGIN; PRAGMA defer_foreign_keys=ON;');
  let count=0;
  for(const [table,rows] of Object.entries(snapshot.tables)){
    const columns=db.prepare(`PRAGMA table_info("${table}")`).all().map(r=>r.name).sort();
    for(const row of rows){
      const names=Object.keys(row).sort();assert.deepEqual(names,columns,'Missing/unknown columns in '+table);
      const values=names.map(n=>row[n]);
      assert(values.every(v=>v===null||typeof v==='string'||(typeof v==='number'&&Number.isFinite(v))),'Unsupported stored value');
      db.prepare(`INSERT INTO "${table}" (${names.map(n=>'"'+n+'"').join(',')}) VALUES (${names.map(()=>'?').join(',')})`).run(...values);count++;
    }
    const restored=db.prepare(`SELECT * FROM "${table}"`).all();
    const normalize=values=>values.map(r=>JSON.stringify(Object.fromEntries(Object.entries(r).sort()))).sort();
    assert(JSON.stringify(normalize(restored))===JSON.stringify(normalize(rows)),'Row mismatch: '+table);
  }
  assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);
  db.exec('COMMIT');assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
  console.log(JSON.stringify({scope:snapshot.scope,tables:snapshot.expectedTables.length,rows:count,integrity:'ok',foreignKeys:'ok',rowEquality:'all snapshot tables',schema:data.schema?'matched reviewed migrations':'reviewed migrations; snapshot has no schema',sha256:createHash('sha256').update(bytes).digest('hex')}));
} finally {db.close();}
