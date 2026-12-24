import fs from 'node:fs';
import assert from 'node:assert/strict';
import {articles} from '../lib/articles.ts';
import {register} from './paragraph-registry.mjs';
const file='reports/phase11/paragraphs.json',out='lib/paragraph-map.json';
const read=f=>JSON.parse(fs.readFileSync(f));
const initialize=process.argv.includes('--initialize');
if(initialize)assert(!fs.existsSync(file));
const old=initialize?{}:read(file),registry={},maps={};
const update=process.argv.find(a=>a.startsWith('--apply='));
const decisions=update?read(update.slice(8)):{};
let count=0;
for(const article of articles){
 const {slug,body}=article;
 let entry;
 try{entry=register(body,old[slug],decisions[slug]);}
 catch(error){throw Error(slug+' '+error.message);}
 registry[slug]=entry;
 count+=entry.rows.flat().length;
 const ids=entry.rows.map(section=>section.map(row=>row.id));
 if(entry.retired.length||ids.some((s,i)=>s.some((id,j)=>id!=='p-'+(i+1)+'-'+(j+1))))maps[slug]={ids,retired:entry.retired};
}
for(const slug of [...Object.keys(old),...Object.keys(decisions)])assert(Object.hasOwn(registry,slug),'Missing article '+slug);
if(initialize||update){
 for(const [name,data] of [[file,registry],[out,maps]])fs.writeFileSync(name,JSON.stringify(data,null,1)+'\n');
}else{
 assert.deepEqual(Object.keys(old).sort(),Object.keys(registry).sort(),'Register new articles before release');
 for(const slug of Object.keys(old))assert.deepEqual(old[slug],registry[slug],slug);
 assert.deepEqual(read(out),maps);
}
console.log('Verified paragraph identities',count,'across',articles.length,'articles');
