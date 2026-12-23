// Run against prerendered documents, before the security wrapper packs them.
import fs from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const root=process.argv[2]||'dist/client';
const files=new Set(fs.readdirSync(root,{recursive:true}).map(s=>s.replaceAll('\\','/')));
const html=[...files].filter(f=>f.endsWith('.html'));
const origin='https://zeauddinahmed.com';
const paths=new Set(),bad=new Set(),inbound=new Set(),images=new Set();
let count=0;
for(const file of html){
 const raw=fs.readFileSync(join(root,file),'utf8');
 const page=new URL('/'+file.replace(/\.html$/,'').replace(/^index$/,''),origin);
 for(const [,link] of raw.matchAll(/<(?:a|img)\b[^>]*?\s(?:href|src)="([^"]+)"/g)){
  const u=new URL(link.replaceAll('&amp;','&'),page);
  if(u.origin!==origin)continue;
  const p=decodeURIComponent(u.pathname).replace(/^\/|\/$/g,'');
  if(!p||p.startsWith('api/'))continue;
  count++;
  if(p.startsWith('articles/')&&page.pathname!=='/'+p)inbound.add(p);
  if(!files.has(p)&&!files.has(p+'.html')&&!files.has(p+'/index.html'))bad.add(p);
 }
 if(!file.startsWith('articles/')||raw.includes('0;url=/articles/'))continue;
 paths.add(page.pathname);
 const image=raw.match(/<meta\b[^>]*property="og:image"[^>]*content="([^"]+)"/)?.[1];
 if(image){images.add(image);if(!files.has(new URL(image,origin).pathname.slice(1)))bad.add(image);}
}
const sitemap=fs.readFileSync('public/sitemap.xml','utf8');
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
const orphans=[...paths].filter(p=>!inbound.has(p.slice(1)));
const missing=[...paths].filter(p=>!urls.includes(p));
const result={documents:html.length,articles:paths.size,links:count,broken:[...bad],orphans,missing,distinctSocialImages:images.size,sitemap:urls.length};
console.log(JSON.stringify(result).slice(0,700));
fs.mkdirSync('output/links',{recursive:true});
fs.writeFileSync('output/links/phase8.json',JSON.stringify(result,null,2)+'\n');
assert(paths.size>=507&&bad.size===0&&orphans.length===0&&missing.length===0);
