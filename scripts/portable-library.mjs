// Export only public reading copies. Never include private records or unreviewed drafts.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {editorialCovers} from '../lib/editorialCovers.ts';
import {guides,guideRows} from '../lib/guides.ts';
import {articles} from '../lib/articles.ts';
import {editions} from '../lib/editions.ts';
const dir=path.resolve(process.argv[2]||'output/portable');
assert(!fs.existsSync(dir),'Choose a new export directory');
fs.mkdirSync(dir,{recursive:true});
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const files={};
function put(file,body){
 const p=path.join(dir,file);
 fs.mkdirSync(path.dirname(p),{recursive:true});
 fs.writeFileSync(p,body,{flag:'wx'});
 files[file]=digest(fs.readFileSync(p));
}
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const page=(title,body)=>'<!doctype html><html lang="bn"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><style>body{background:#faf5ec;color:#24201c;max-width:38em;margin:auto;padding:1em;font:21px/1.8 serif}a{color:#982e26}img{max-width:100%}</style><main><h1>'+esc(title)+'</h1>'+body+'</main></html>';
const works=articles.filter(a=>a.publicationStatus!=='unpublished'&&a.rightsStatus==='full_text_permitted');
const catalog=works.map(a=>{
 assert(/^[a-z0-9-]+$/.test(a.slug));
 const cover=editorialCovers[a.slug]?.src??a.heroImage;
 assert(cover.startsWith('/articles/')&&!cover.includes('..'));
 if(!files[cover.slice(1)])put(cover.slice(1),fs.readFileSync('public'+cover));
 const versions=editions(a).map(e=>[e.publication,e.publishedDateLabel].join(' · ')).join(' / ');
 const content=a.body.map(s=>(s.heading?'<h2>'+esc(s.heading)+'</h2>':'')+s.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')).join('');
 put('markdown/'+a.slug+'.md',['# '+a.title,a.author,versions,...a.body.flatMap(s=>[...(s.heading?['## '+s.heading]:[]),...s.paragraphs]),'https://zeauddinahmed.com/articles/'+a.slug].join('\n\n')+'\n');
 put(a.slug+'.html',page(a.title,'<a href="index.html">সূচি</a><p>'+esc(a.author)+' · '+esc(versions)+'</p><figure><img alt="'+esc(editorialCovers[a.slug]?.alt||a.title)+'" src="'+esc(cover.slice(1))+'"><figcaption>'+esc(editorialCovers[a.slug]?.disclosure||a.heroCaption||'')+'</figcaption></figure>'+content));
 return {slug:a.slug,title:a.title,author:a.author,versions,body:a.body};
});
const books=JSON.parse(fs.readFileSync('lib/reading-editions.json')).books;
for(const b of books){
 assert(b.slugs.every(slug=>catalog.some(c=>c.slug===slug)));
 for(const ext of ['epub','pdf']){
  const file='editions/'+b.id+'.'+ext;
  put(file,fs.readFileSync('public/'+file));
 }
}
const annual=fs.readdirSync('public/annual').filter(f=>/^(?:[0-9]{4}\.epub|catalog\.(?:bib|ris))$/.test(f));
for(const f of annual)put('annual/'+f,fs.readFileSync('public/annual/'+f));
put('bibliography.csv',fs.readFileSync('public/bibliography.csv'));
put('biography.pdf',fs.readFileSync('public/biography.pdf'));
put('catalog.json',JSON.stringify(catalog));
const lookup=new Map(catalog.map(c=>[c.slug,c]));
const collections=JSON.parse(fs.readFileSync('lib/collections.json'));
const shelf=[...guides.map(g=>({title:g.title,intro:g.intro,slugs:guideRows(g).map(a=>a.slug)})),...collections];
const nav='<p><a href="index.html">সব লেখা ও অনুসন্ধান</a></p>';
const links=shelf.map((g,i)=>{
 const path='collection-'+i+'.html';
 const entries=g.slugs.map(s=>lookup.get(s)).filter(Boolean);
 assert(entries.length>0);
 put(path,page(g.title,nav+'<p>'+esc(g.intro)+'</p><ol>'+entries.map(a=>'<li><a href="'+a.slug+'.html">'+esc(a.title)+'</a></li>').join('')+'</ol>'));
 return '<li><a href="'+path+'">'+esc(g.title)+'</a></li>';
});
put('explore.html',page('বিষয়, ধারাবাহিক ও পাঠসংকলন',nav+'<ul>'+links.join('')+'</ul>'));
put('preservation.json',fs.readFileSync('public/source-preservation-status.json'));
put('full-text.js','window.readings='+JSON.stringify(catalog.map(a=>[a.title,a.versions,...a.body.flatMap(s=>s.paragraphs)].join(' ').normalize().toLowerCase()))+';');
put('find.js',`const field=document.querySelector('input'),items=document.querySelectorAll('ol li'),statusLine=document.querySelector('output');
field.addEventListener('input',()=>{
 const words=field.value.trim().normalize().toLowerCase().split(/\\s+/);
 let count=0;
 items.forEach((item,i)=>{item.hidden=!words.every(w=>window.readings[i].includes(w));if(!item.hidden)count++;});
 statusLine.textContent=count.toLocaleString('bn')+'টি লেখা';
});`);
put('index.html',page('জিয়ার দৃষ্টিতে','<p><a href="explore.html">বিষয় ও পাঠসংকলন</a> · <a href="biography.pdf">লেখক পরিচিতি</a> · <a href="bibliography.csv">গ্রন্থপঞ্জি</a> · <a href="catalog.json">JSON</a></p>'+annual.map(f=>'<p><a href="annual/'+f+'">'+f+'</a></p>').join('')+books.map(b=>'<p>'+esc(b.title)+' · <a href="editions/'+b.id+'.pdf">PDF</a> · <a href="editions/'+b.id+'.epub">EPUB</a></p>').join('')+'<label>সব লেখায় খুঁজুন <input type="search" style="font:inherit;max-width:100%"></label> <output></output><ol>'+catalog.map(c=>'<li><a href="'+c.slug+'.html">'+esc(c.title)+'</a> · '+esc(c.versions)+' · <a href="markdown/'+c.slug+'.md">Markdown</a></li>').join('')+'</ol><script src="full-text.js"></script><script src="find.js"></script>'));
put('manifest.json',JSON.stringify(files,null,2));
console.log('Portable archive',catalog.length,'works',books.length,'books');
