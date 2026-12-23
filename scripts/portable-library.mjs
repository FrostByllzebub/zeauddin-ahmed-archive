// Export only public reading copies. Never include private records or unreviewed drafts.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {editorialCovers} from '../lib/editorialCovers.ts';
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
put('index.html',page('জিয়ার দৃষ্টিতে','<p><a href="biography.pdf">লেখক পরিচিতি</a> · <a href="bibliography.csv">গ্রন্থপঞ্জি</a> · <a href="catalog.json">JSON</a></p>'+annual.map(f=>'<p><a href="annual/'+f+'">'+f+'</a></p>').join('')+books.map(b=>'<p>'+esc(b.title)+' · <a href="editions/'+b.id+'.pdf">PDF</a> · <a href="editions/'+b.id+'.epub">EPUB</a></p>').join('')+'<ol>'+catalog.map(c=>'<li><a href="'+c.slug+'.html">'+esc(c.title)+'</a> · '+esc(c.versions)+'</li>').join('')+'</ol>'));
put('manifest.json',JSON.stringify(files,null,2));
console.log('Portable archive',catalog.length,'works',books.length,'books');
