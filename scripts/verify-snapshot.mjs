import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir=fs.realpathSync(process.argv[2]);
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
for(const file of ['index.html','catalog.json','explore.html','full-text.js','find.js','bibliography.csv'])assert(Object.hasOwn(manifest,file),file);
for(const [file,expected] of Object.entries(manifest)){
 const p=fs.realpathSync(path.resolve(dir,file));
 assert(p.startsWith(dir+path.sep)&&fs.statSync(p).isFile());
 assert.equal(createHash('sha256').update(fs.readFileSync(p)).digest('hex'),expected,file);
}
const catalog=JSON.parse(fs.readFileSync(path.join(dir,'catalog.json'),'utf8'));
assert(Array.isArray(catalog)&&catalog.length>=506);
for(const row of catalog)for(const name of [row.slug+'.html','markdown/'+row.slug+'.md'])assert(Object.hasOwn(manifest,name),name);
console.log('Verified public archive',catalog.length,'articles',Object.keys(manifest).length,'files');
