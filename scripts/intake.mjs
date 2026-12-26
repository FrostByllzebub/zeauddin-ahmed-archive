// Operator-only. Never expose arbitrary URL capture as an HTTP endpoint.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {propose} from '../lib/editorial-suggestions.ts';
import {headlineSignal,reason19} from '../lib/match19.ts';
import {editions} from '../lib/editions.ts';
import {articles} from '../lib/articles.ts';
import {normalizeSearchText} from '../lib/search-normalization.ts';
const [input,out,extra]=process.argv.slice(2);
if(!input||!out||(!input.startsWith('https://')&&extra)||!path.isAbsolute(out)||path.resolve(out).toLowerCase().startsWith(process.cwd().toLowerCase()))throw Error('Specify a source and a new absolute private folder outside this checkout.');
fs.mkdirSync(out,{mode:0o700});
const save=(name,bytes)=>fs.writeFileSync(path.join(out,name),bytes,{flag:'wx',mode:0o600});
const fields={verificationStatus:'needs_review',rightsStatus:'hold'};
const notes=[];
function file(source){
 const ext=path.extname(source).toLowerCase();
 if(!['.pdf','.txt','.docx'].includes(ext)||fs.statSync(source).size>25000000)throw Error('Choose a PDF, TXT or DOCX up to 25 MB.');
 const copy=path.join(out,'manuscript'+ext);save('manuscript'+ext,fs.readFileSync(source));
 if(ext==='.txt')return fs.readFileSync(copy,'utf8');
 const opts={encoding:'utf8',timeout:30000,maxBuffer:4000000};
 if(ext==='.pdf')return execFileSync('pdftotext',['-enc','UTF-8',copy,'-'],opts);
 return execFileSync('python',['-X','utf8','-c',`import sys,zipfile,xml.etree.ElementTree as E
z=zipfile.ZipFile(sys.argv[1])
if z.getinfo('word/document.xml').file_size>8000000: raise ValueError('Large document')
x=E.fromstring(z.read('word/document.xml'))
print(chr(10).__mul__(2).join(''.join(t.text or '' for t in p.findall('.//{*}t')) for p in x.findall('.//{*}p')))`,copy],opts);
}
async function capture(url){
 const u=new URL(url);
 if(u.username||u.password||u.port||!/(^|\.)(sangbad\.net(\.bd)?|chaarcha\.com|shampratikdeshkal\.com|newsbangla24\.com|viewsbangladesh\.com|dainikbangla\.com\.bd|bd-pratidin\.com)$/.test(u.hostname))throw Error('Use local manuscript import for other publishers.');
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({viewport:{width:1360,height:920},serviceWorkers:'block'});
 await page.route('**/*',route=>{
  const r=route.request(),v=new URL(r.url());
  if(v.protocol!=='https:'||v.port||r.method()!=='GET'||(r.isNavigationRequest()&&v.hostname.replace(/^www\./,'')!==u.hostname.replace(/^www\./,'')))return route.abort();
  return route.continue();
 });
 const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
 if(!response?.ok())throw Error('Publisher unavailable. Keep pending.');
 save('original.html',await response.body());
 await page.waitForTimeout(1500);
 await page.emulateMedia({media:'screen'});
 await page.screenshot({path:path.join(out,'publisher.jpg'),type:'jpeg',quality:90,fullPage:true});
 await page.pdf({path:path.join(out,'publisher.pdf'),format:'A4',printBackground:true});
 const info=await page.evaluate(()=>{
 const meta=k=>document.querySelector('meta[property="'+k+'"],meta[name="'+k+'"]')?.content||'';
 const root=document.querySelector('[itemprop="articleBody"],.article-body,.news-content,article,main')||document.body;
 return {title:document.querySelector('h1')?.innerText||meta('og:title'),author:meta('author')||meta('article:author'),publication:meta('og:site_name'),publishedAt:meta('article:published_time')||document.querySelector('time')?.dateTime,image:meta('og:image'),text:Array.from(root.querySelectorAll('p'),p=>p.innerText.trim()).filter(Boolean).join('\n\n')};
 });
 const {text,...data}=info;
 Object.assign(fields,data,{originalUrl:url,resolvedUrl:page.url()});
 save('rendered.html',await page.content());save('published.txt',text);
 if(info.image)try{
 const image=new URL(info.image,page.url());
 if(image.protocol!=='https:'||image.hostname!==new URL(page.url()).hostname)throw Error();
 const img=await page.request.get(image.href,{maxRedirects:0,timeout:10000});
 const type=img.headers()['content-type']?.split(';')[0].split('/')[1];
 if(!img.ok()||!['jpeg','png','webp'].includes(type))throw Error();
 save('image.'+type,await img.body());
 }catch{notes.push('Review external or unavailable image manually.');}
 if(!info.image)notes.push('No lead image metadata. Inspect the source manually.');
 const pdf=fs.readFileSync(path.join(out,'publisher.pdf')),jpg=fs.readFileSync(path.join(out,'publisher.jpg'));
 const valid=pdf.length>5000&&pdf.subarray(0,5).toString()==='%PDF-'&&pdf.subarray(-128).includes('%%EOF')&&jpg.length>5000&&jpg.readUInt16BE(0)===65496&&jpg.readUInt16BE(jpg.length-2)===65497;
 if(!valid||/access denied|just a moment|captcha|page not found|403 forbidden|খুঁজে পাওয়া যায়নি/i.test(info.title||''))notes.push('HOLD — incomplete capture or error page. Preserve the evidence and recapture before approval.');
 if(!info.title||text.trim().length<400)notes.push('Insufficient page text. Check for an unavailable page or interstitial.');
 return text;
 }finally{await browser.close();}
}
const published=input.startsWith('https://')?await capture(input):'';
const original=extra?file(extra):published||(!input.startsWith('https://')?file(input):'');
if(!original.trim())notes.push('No text recovered. Supply a manuscript or OCR for review.');
save('original.txt',original);
const tokens=t=>normalizeSearchText(t).split(' ');
function shingles(t){const w=tokens(t);return new Set(w.slice(4).map((_,i)=>w.slice(i,i+5).join(' ')));}
const mine=shingles(original);
const matches=articles.map(a=>{
 const words=shingles(a.body.flatMap(b=>b.paragraphs).join(' '));
 let n=0;for(const w of words)if(mine.has(w))n++;
 const score=n/Math.max(1,Math.min(words.size,mine.size));
 const signal=headlineSignal(fields.title||'',{slug:a.slug,title:a.title,body:'',alternates:[...editions(a).slice(1).map(e=>e.title),...(a.sourceEditions||[]).map(e=>e.title)]});
 return {slug:a.slug,score,title:a.title,reasons:reason19(signal,n,score)};
}).filter(m=>m.score>=.25||m.reasons.length).sort((a,b)=>b.score-a.score).slice(0,10);
const files=fs.readdirSync(out).map(name=>({name,sha256:createHash('sha256').update(fs.readFileSync(path.join(out,name))).digest('hex')}));
save('review.json',JSON.stringify({...fields,format:'intake-v3',original,revised:published&&extra?published:propose(original),sourceTextPath:path.join(out,'original.txt'),matches,files,notes},null,2));
console.log('Private review packet saved. Check all files before approval.',matches.length,'candidates.',notes.length,'warnings.');
