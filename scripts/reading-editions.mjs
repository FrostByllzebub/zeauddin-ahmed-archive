import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
import sharp from 'sharp';
import {getArticle} from '../lib/articles.ts';
import {exactPublicationDate} from '../lib/publication-dates.ts';
import {editions} from '../lib/editions.ts';
import {createHash} from 'node:crypto';
const books=JSON.parse(fs.readFileSync('lib/reading-editions.json')).books;
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const author='জিয়াউদ্দীন আহমেদ';
const dir='output/pdf';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch();
try{
 for(const b of books){
 const page=await browser.newPage();
 const works=b.slugs.map(getArticle);
 if(works.some(a=>!a||a.rightsStatus!=='full_text_permitted'||a.publicationStatus==='unpublished'))throw Error('Check rights');
 const jpg=await sharp('public/subjects/'+(b.id==='banking'?'02':'07')+'.webp').jpeg({quality:90}).toBuffer();
 const toc=works.map((a,i)=>'<li><a href="#c'+i+'">'+esc(a.title)+'</a></li>').join('');
 const body='<section class="cover"><small>জিয়ার দৃষ্টিতে • নির্বাচিত কলাম</small><h1>'+b.title+'</h1><p>'+author+'</p><img src="cover.jpg" alt="প্রতীকী চিত্র"/></section>'+
 '<section id="toc"><h2>সূচিপত্র</h2><p>'+b.intro+'</p><ol>'+toc+'</ol><small>প্রথম প্রকাশ ও পুনঃপ্রকাশের তথ্য প্রতিটি লেখার সঙ্গে দেওয়া হয়েছে। প্রচ্ছদটি আর্কাইভের জন্য এআই দিয়ে তৈরি।</small></section>'+
 works.map((a,i)=>'<section id="c'+i+'"><small>জিয়ার দৃষ্টিতে · '+(i+1).toLocaleString('bn')+'</small><h2>'+esc(a.title)+'</h2><small>'+esc(editions(a).map(e=>e.publication+' · '+e.publishedDateLabel).join(' / '))+'</small>'+a.body.map(s=>(s.heading?'<h3>'+esc(s.heading)+'</h3>':'')+s.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')).join('')+'<p><a href="https://zeauddinahmed.com/articles/'+a.slug+'">আর্কাইভে পড়ুন</a> · <a href="#toc">সূচিতে ফিরুন</a></p></section>').join('');
 const xhtml='<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xml:lang="bn"><head><title>'+b.title+'</title><style>img{width:100%}section{break-before:page}p{line-height:1.7}</style></head><body>'+body+'</body></html>';
 const nav='<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="bn"><head><title>সূচি</title></head><body><nav epub:type="toc"><ol>'+toc.replaceAll('href="#','href="book.xhtml#')+'</ol></nav></body></html>';
 const stamp=works.map(exactPublicationDate).filter(Boolean).sort().at(-1);
 const pkg='<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">https://zeauddinahmed.com/books/'+b.id+'</dc:identifier><dc:title>'+b.title+'</dc:title><dc:creator>'+author+'</dc:creator><dc:language>bn</dc:language><meta property="dcterms:modified">'+new Date().toISOString().slice(0,19)+'Z</meta></metadata><manifest><item id="text" href="book.xhtml" media-type="application/xhtml+xml"/><item id="cover" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/><item id="nav" href="nav.xhtml" properties="nav" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="text"/></spine></package>';
 const container='<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>';
 execFileSync('python',['-c',`import sys,zipfile,json,base64,xml.etree.ElementTree as E
d=json.loads(sys.stdin.buffer.read())
with zipfile.ZipFile(sys.argv[1],'w') as z:
 z.writestr('mimetype','application/epub+zip')
 for k,v in d.items():
  if k.endswith('jpg'): v=base64.b64decode(v)
  else: E.fromstring(v)
  z.writestr(k,v,zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(sys.argv[1]) as z: assert z.testzip() is None`,dir+'/'+b.id+'.epub'],{input:JSON.stringify({'META-INF/container.xml':container,'package.opf':pkg,'nav.xhtml':nav,'book.xhtml':xhtml,'cover.jpg':jpg.toString('base64')})});
 await page.setContent('<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>'+b.title+'</title><style>@page{size:A5;margin:16mm 14mm 19mm;@bottom-center{content:counter(page);font:9pt Georgia;color:#704735}}body{margin:0;color:#202738;font:11.4pt/1.67 "Nirmala UI",sans-serif}section+section{break-before:page}p{widows:3;orphans:3;margin:.68em 0}a,small{color:#853923}a{text-decoration:none}h1,h2{line-height:1.35}h1{font-size:27pt}h2{font-size:18pt}li{margin:.28em 0}img{width:100%;margin-top:10mm}.cover{border-top:4pt solid #963f26;padding-top:12mm}.cover p{font-size:15pt}</style></head><body>'+body.replace('cover.jpg','data:image/jpeg;base64,'+jpg.toString('base64'))+'</body></html>');
 await page.pdf({path:dir+'/'+b.id+'.pdf',preferCSSPageSize:true,printBackground:true,tagged:true,outline:true});
 console.log(b.id,stamp,createHash('sha256').update(body).digest('hex'));await page.close();
 }
}finally{await browser.close();}
