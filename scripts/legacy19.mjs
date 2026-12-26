// Restricted offline package. Run only in the full archive checkout.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {articles} from '../lib/articles.ts';
import {subjects} from '../lib/topics.ts';
import {editions} from '../lib/editions.ts';
const digest=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const root=path.resolve(process.argv[2]||'output/legacy19');
function paths(dir){
 return fs.readdirSync(dir,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>path.relative(root,path.join(f.parentPath,f.name)).split(path.sep).join('/')).sort();
}
const json=f=>JSON.parse(fs.readFileSync(path.join(root,f)));
if(!process.argv.includes('--verify')){
 assert(!fs.existsSync(root),'Choose a fresh directory');
 fs.mkdirSync(root,{recursive:true,mode:0o700});
 const run=(...args)=>execFileSync(process.execPath,['--import','./scripts/register-typescript.mjs',...args],{stdio:'inherit'});
 run('scripts/inventory18.mjs','--export');
 run('scripts/portable-library.mjs',path.join(root,'reading'));
 fs.copyFileSync('output/archive-inventory.json',path.join(root,'inventory.json'));
 const inventory=json('inventory.json');
 assert.equal(inventory.unlisted.length,0);
 const put=(p,data)=>fs.writeFileSync(path.join(root,p),data,{flag:'wx'});
 const copy=(p,d=p)=>{
  assert(!path.isAbsolute(d)&&!d.split(/[\\/]/).includes('..'));
  fs.mkdirSync(path.dirname(path.join(root,d)),{recursive:true});
  fs.copyFileSync(p,path.join(root,d));
 };
 for(const a of inventory.inventory)copy('public'+a.cover.src,'covers'+a.cover.src);
 for(const f of [...inventory.inventory.flatMap(a=>a.editions.flatMap(e=>e.files.map(f=>f.path))),...inventory.sidecars.map(s=>s.file),'preservation/manifest.json'])copy(f);
 const catalog=articles.map(a=>({...a,classification:subjects[a.slug],versions:editions(a).slice(1)}));
 put('columns.json',JSON.stringify(catalog,null,2));
 put('catalog.csv','\uFEFF'+[['slug','title','publication','dateLabel','topics','status'],...catalog.map(a=>[a.slug,a.title,a.publication,a.publishedDateLabel,a.classification.topics.join(' / '),a.publicationStatus||'published'])]
 .map(row=>row.map(x=>'"'+String(x).replace(/^([=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n'));
 put('README.txt','Restricted preservation package. Keep offline. Do not serve this directory. Open reading/index.html locally for the permitted reading collection. See columns.json and catalog.csv for all records. Never combine this with private reader data.');
 put('checksums.json',JSON.stringify(Object.fromEntries(paths(root).map(p=>[p,digest(path.join(root,p))])),null,2));
}
const hashes=json('checksums.json');
assert.deepEqual(paths(root).filter(f=>f!=='checksums.json'),Object.keys(hashes).sort());
for(const [p,hash] of Object.entries(hashes))assert.equal(digest(path.join(root,p)),hash,p);
const columns=json('columns.json'),inventory=json('inventory.json');
assert.equal(columns.length,articles.length);
const map=new Map(columns.map(c=>[c.slug,c]));
for(const a of articles){
 const c=map.get(a.slug);
 assert.deepEqual(c.body,a.body);
 assert.deepEqual(c.classification,subjects[a.slug]);
 assert.equal(Object.hasOwn(hashes,'reading/'+a.slug+'.html'),a.publicationStatus!=='unpublished'&&a.rightsStatus==='full_text_permitted');
}
for(const a of inventory.inventory){
 assert.equal(hashes['covers'+a.cover.src],a.cover.sha256);
 for(const edition of a.editions)for(const f of edition.files)assert.equal(hashes[f.path],f.sha256);
}
console.log({columns:columns.length,files:Object.keys(hashes).length,manifest:digest(path.join(root,'checksums.json'))});
