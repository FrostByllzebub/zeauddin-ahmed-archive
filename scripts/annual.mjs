import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {articles} from '../lib/articles.ts';
import {editions} from '../lib/editions.ts';
import {exactPublicationDate} from '../lib/publication-dates.ts';
const works=articles.filter(a=>a.publicationStatus!=='unpublished'&&a.rightsStatus==='full_text_permitted').sort((a,b)=>a.publishedAt.localeCompare(b.publishedAt));
const years={};
for(const a of works){
 const y=a.publishedAt.slice(0,4);
 if(!/^\d{4}$/.test(y))continue;
 (years[y]??=[]).push({title:a.title,url:'https://zeauddinahmed.com/articles/'+a.slug,body:a.body,credit:editions(a).map(e=>e.publication+' · '+e.publishedDateLabel).join(' / ')});
}
fs.mkdirSync('public/annual',{recursive:true});
execFileSync('python',['scripts/annual.py'],{input:JSON.stringify(years),stdio:['pipe','inherit','inherit']});
const author='জিয়াউদ্দীন আহমেদ';
const esc=s=>s.replace(/[{}\\%#&_$~^]/g,c=>'\\'+c);
for(const kind of ['ris','bib']){
 fs.writeFileSync('public/annual/catalog.'+kind,works.map(a=>{
 const url='https://zeauddinahmed.com/articles/'+a.slug,d=exactPublicationDate(a);
 return kind==='ris'?['TY  - NEWS','AU  - '+author,'TI  - '+a.title,'T2  - '+a.publication,...(d?['DA  - '+d.replaceAll('-','/')]:[]),'UR  - '+url,'ER  -'].join('\n')+'\n':
 '@article{zea-'+a.slug+',\nauthor={'+author+'},\ntitle={'+esc(a.title)+'},\njournal={'+esc(a.publication)+'},\n'+(d?'year={'+d.slice(0,4)+'},\n':'')+'url={'+url+'}\n}\n';
 }).join('\n'));
}
fs.writeFileSync('lib/annual.json',JSON.stringify(Object.fromEntries(Object.entries(years).map(([year,list])=>[year,list.length])),null,2)+'\n');
