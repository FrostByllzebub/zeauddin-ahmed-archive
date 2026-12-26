// Run from the full repository or an offline restored tree, never from a public Worker.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {articles} from '../lib/articles.ts';
import {editorialCovers} from '../lib/editorialCovers.ts';
import './validate-source-preservation.mjs';
const manifest=JSON.parse(fs.readFileSync('preservation/manifest.json'));
const primary=new Map(manifest.records.map(r=>[r.slug,r]));
const linked=new Set();
const inventory=articles.map(a=>{
 const src=editorialCovers[a.slug]?.src||a.heroImage;
 const file=path.resolve('public'+src);
 assert(file.startsWith(path.resolve('public')+path.sep));
 const cover=createHash('sha256').update(fs.readFileSync(file)).digest('hex');
 const record=primary.get(a.slug);
 const editions=[record,...manifest.additionalPublications.filter(r=>r.slug===a.slug)].filter(Boolean)
 .flatMap(r=>[r,...(r.editions||[])]).map(r=>{
  const files=(r.assets||[]).map(({path,sha256})=>{linked.add(path);return {path,sha256};});
  return {url:r.url,status:r.status,files};
 });
 return {slug:a.slug,title:a.title,publication:a.publication,date:a.publishedAt,
  bodySHA256:createHash('sha256').update(JSON.stringify(a.body)).digest('hex'),
  cover:{src,sha256:cover},primary:record?.status||'no_url',editions};
});
const root='preservation/originals';
const outside=fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(e=>e.isFile())
 .map(e=>path.relative('.',path.join(e.parentPath,e.name)).split(path.sep).join('/')).filter(f=>!linked.has(f)).sort();
const sidecars=outside.filter(f=>f.endsWith('/provenance.json')).map(file=>({file,sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex')}));
const unlisted=outside.filter(f=>!f.endsWith('/provenance.json'));
const report=JSON.stringify({format:1,inventory,sidecars,unlisted},null,2)+'\n';
console.log({articles:inventory.length,linked:linked.size,sidecars:sidecars.length,unlisted:unlisted.length,digest:createHash('sha256').update(report).digest('hex')});
if(process.argv.includes('--export')){
 fs.mkdirSync('output',{recursive:true});
 fs.writeFileSync('output/archive-inventory.json',report);
}
