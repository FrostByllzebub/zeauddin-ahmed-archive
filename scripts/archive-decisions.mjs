// Run with node --import ./scripts/register-typescript.mjs scripts/archive-decisions.mjs FILE
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {reviewPacket} from '../lib/review-twelve.ts';
import {archiveMetadata} from '../lib/archiveMetadata.ts';
const file=process.argv[2];
if(!file||fs.statSync(file).size>4000000)throw Error('Provide an exported editorial decision file');
const text=fs.readFileSync(file,'utf8');
const source=JSON.parse(fs.readFileSync('reports/phase10/context.json','utf8'));
assert.deepEqual(JSON.parse(text).source,source,'Queue must match the audited baseline');
const {entries,rows}=reviewPacket(text,new Set(archiveMetadata.map(a=>a.slug)));
assert(entries.length,'No decisions to archive');
const books=JSON.parse(fs.readFileSync('lib/reading-editions.json','utf8')).books;
const changes=rows.flatMap(r=>{
 const last=entries.filter(e=>e.id===r.id).at(-1);
 if(!last||last.after===r.before)return [];
 return [{...r,after:last.after,checkYear:r.slug.slice(0,4),checkBooks:books.filter(b=>b.slugs.includes(r.slug)).map(b=>b.id)}];
});
const data=JSON.stringify({version:1,source:'reports/phase10/context.json',entries,changes},null,2)+'\n';
const id=createHash('sha256').update(data).digest('hex');
const directory='reports/phase12/decisions';
fs.mkdirSync(directory,{recursive:true});
const target=directory+'/'+id+'.json';
fs.writeFileSync(target,data,{flag:'wx'});
console.log({target,decisions:entries.length,editionChecks:changes.length,published:false});
