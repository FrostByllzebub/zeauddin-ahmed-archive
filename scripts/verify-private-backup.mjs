// Read-only production workflow: restore an export only into a NEW local SQLite file.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import { DatabaseSync } from 'node:sqlite';import {createHash} from 'node:crypto';
const [input,output]=process.argv.slice(2);assert(input&&output,'Usage: node scripts/verify-private-backup.mjs <private-export.json> <new-local.sqlite>');assert(!fs.existsSync(output),'Output already exists; choose a new disposable path');assert(path.resolve(input)!==path.resolve(output));
const data=JSON.parse(fs.readFileSync(input,'utf8'));assert.equal(data.format,1);const db=new DatabaseSync(output);
try {
 if(data.schema){for(const type of ['table','index'])for(const row of data.schema.filter(r=>r.type===type))db.exec(row.sql);}
 else for(const file of fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())db.exec(fs.readFileSync(path.join('drizzle',file),'utf8'));
 db.exec('BEGIN');let count=0;
 for(const [table,page] of Object.entries(data.tables)){
  assert(/^[a-z_]+$/.test(table));const rows=Array.isArray(page)?page:page.rows;
  if(!Array.isArray(page)){const p=page.model_projection;assert(!p.truncated&&!p.truncated_values&&!p.omitted_columns&&!p.omitted_rows&&p.next_offset===null,'Incomplete export');}
  for(const row of rows){const cols=Object.keys(row);assert(cols.every(c=>/^[a-z_]+$/.test(c)));db.prepare(`INSERT INTO "${table}" (${cols.map(c=>'"'+c+'"').join(',')}) VALUES (${cols.map(()=>'?').join(',')})`).run(...Object.values(row));count++;}
  const restored=db.prepare(`SELECT * FROM "${table}"`).all();const normalize=values=>values.map(r=>JSON.stringify(Object.fromEntries(Object.entries(r).sort()))).sort();assert.deepEqual(normalize(restored),normalize(rows),`Row mismatch: ${table}`);
 }
 db.exec('COMMIT');assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);
 console.log(JSON.stringify({tables:Object.keys(data.tables).length,rows:count,integrity:'ok',foreignKeys:'ok',rowEquality:'all tables',sha256:createHash('sha256').update(fs.readFileSync(input)).digest('hex')}));
} finally {db.close();}
