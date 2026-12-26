// Read public listings only. Keep detailed results outside the repository.
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {articles} from '../lib/articles.ts';
import {editions} from '../lib/editions.ts';
import {key,cleanURL,isByline,label} from '../lib/discovery-rules.ts';
import {propose} from '../lib/editorial-suggestions.ts';
import {proofHints} from '../lib/editorial-review.ts';
const folder=process.argv[2];
const listingsOnly=process.argv.includes('--publishers-only');
if(!folder||!path.isAbsolute(folder)||folder.toLowerCase().startsWith(process.cwd().toLowerCase()))throw Error('Provide a private absolute path outside the checkout');
fs.mkdirSync(folder,{recursive:true,mode:0o700});
const sources=[
 ['Sangbad','https://sangbad.net/opinion/',/^\/news\/\d+\/?$/],
 ['Chaarcha','https://www.chaarcha.com/thoughts',/^\/thoughts\/[\w-]+\/?$/],
 ['Deshkal','https://shampratikdeshkal.com/opinion',/^\/opinion\/news\/\d+/],
 ['Views','https://viewsbangladesh.com/',/^\/[a-z0-9-]{16,}\/$/],
 ['NewsBangla','https://www.newsbangla24.com/column',/^\/column\/\d+/],
 ['DainikBangla','https://www.dainikbangla.com.bd/opinion',/^\/opinion\/\d+/],
 ['BDPratidin','https://www.bd-pratidin.com/editorial',/^\/editorial\/\d{4}/]
];
const known=new Set(articles.flatMap(a=>editions(a).map(e=>key(e.originalUrl))).filter(Boolean));
const corpus=articles.map(a=>({slug:a.slug,title:a.title,alternates:[...editions(a).slice(1).map(e=>e.title),...(a.sourceEditions||[]).map(e=>e.title)],body:a.body.flatMap(s=>s.paragraphs).join(' ')}));
const seen=new Set(),queue=[],health=[];
const compareDate=s=>s.normalize('NFC').replace(/[০-৯]+/g,n=>String(Number(n.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d))))).replace(/[\s,]+/g,'');
const id=u=>createHash('sha256').update(key(u)).digest('hex').slice(0,24);
const browser=await chromium.launch();
const page=await browser.newPage({serviceWorkers:'block'});
await page.route('**/*',route=>{
 const r=route.request(),u=new URL(r.url());
 if(u.protocol!=='https:'||u.port||['font','image','media'].includes(r.resourceType()))return route.abort();
 return route.continue();
});
async function visit(url){
 const r=await page.goto(url,{waitUntil:'domcontentloaded',timeout:18000});
 if(!r?.ok())throw Error('http-'+(r?.status()||0));
 await page.waitForTimeout(900);
 if(/Just a moment|security verification|Access denied/i.test(await page.title()))throw Error('challenge');
}
function store(item){
 const code=id(item.url);
 const dest=path.join(folder,code);
 if(fs.existsSync(path.join(dest,'candidate.json'))){
  const file=path.join(dest,'expanded.json');
  const previous=JSON.parse(fs.readFileSync(path.join(dest,'candidate.json')));
  if(item.source==='Facebook'&&/See more|আরও দেখুন/.test(previous.body)&&!/See more|আরও দেখুন/.test(item.body)&&item.body.length>previous.body.length&&!fs.existsSync(file)&&!fs.existsSync(path.join(dest,'reviewed.json'))){
   fs.writeFileSync(file,JSON.stringify({...item,...label(item.title,item.body,corpus),status:'needs_review',rightsStatus:'hold'}),{flag:'wx',mode:0o600});
   queue.push({code,source:item.source,kind:'expanded'});return true;
  }
  return false;
 }
 const result={...item,...label(item.title,item.body,corpus),hints:proofHints(item.body),status:'needs_review',rightsStatus:'hold'};
 if(listingsOnly){queue.push({code,source:item.source,kind:result.kind});return true;}
 if(item.source!=='Facebook'&&!fs.existsSync(dest)){
  const proc=spawnSync(process.execPath,['--import','./scripts/register-typescript.mjs','scripts/intake.mjs',item.url,dest],{timeout:70000,stdio:'ignore'});
  result.capture=proc.status===0?'review-required':'capture-pending';
 }else result.capture='publisher-link-needed';
 fs.mkdirSync(dest,{recursive:true,mode:0o700});
 fs.writeFileSync(path.join(dest,'candidate.json'),JSON.stringify(result,null,2),{flag:'wx',mode:0o600});
 if(!fs.existsSync(path.join(dest,'review.json')))fs.writeFileSync(path.join(dest,'review.json'),JSON.stringify({format:'intake-v3',original:item.body,revised:propose(item.body),originalUrl:item.url,title:item.title,files:[],notes:['Review announcement and publication date before use.'],matches:result.matches,rightsStatus:'hold'}));
 queue.push({code,source:item.source,kind:result.kind,capture:result.capture});return true;
}
const links=[];
try{
 if(!listingsOnly){
 const fb={source:'Facebook',checked:0,added:0};
 try{
  await visit('https://www.facebook.com/zeauddinahmed.bitu');
  await page.waitForTimeout(3200);
  const close=page.getByRole('button',{name:'Close',exact:true}).first();
  if(await close.isVisible())await close.click({timeout:1800}).catch(()=>{});
  const messages=page.locator('[data-ad-rendering-role=story_message],[data-ad-preview=message]');
  for(const m of (await messages.all()).slice(0,8)){
   if(!/কলাম|আমার লেখা|দেশকাল|চরচা|সংবাদ/.test(await m.innerText({timeout:2000}).catch(()=>'')))continue;
   const more=m.getByText(/^(See more|আরও দেখুন)$/).first();
   if(await more.isVisible())await more.click({timeout:2200}).catch(()=>{});
  }
  await page.waitForTimeout(700);
  const posts=await page.evaluate(()=>Array.from(document.querySelectorAll('[role=article]'),node=>{
   const a=node.querySelector('a[href*="/zeauddinahmed.bitu/posts/"]');
   const message=node.querySelector('[data-ad-rendering-role=story_message],[data-ad-preview=message]');
   return {url:a?.href,text:message?.innerText,links:Array.from(node.querySelectorAll('a[href]'),a=>a.href)};
  }));
  for(const post of posts){
   if(!post.url||!post.text)continue;
   const url=cleanURL(post.url.split('?')[0]);if(!url||seen.has(key(url)))continue;
   seen.add(key(url));fb.checked++;
   const refs=post.links.map(x=>new URL(x)).map(x=>cleanURL(x.hostname==='l.facebook.com'?x.searchParams.get('u'):x.href)).filter(x=>x&&sources.some(([,home,re])=>same(home,x)&&re.test(new URL(x).pathname)));
   links.push(...refs);
   if(refs.some(x=>known.has(key(x)))||known.has(key(url)))continue;
   if(/See more|আরও দেখুন/.test(post.text)&&new URL(url).hostname==='www.facebook.com'){
    try{
     await visit(url);
     const first=messages.first();
     const more=first.getByText(/^(See more|আরও দেখুন)$/).first();
     if(await more.isVisible())await more.click({timeout:1800});
     const longer=await first.innerText({timeout:1800});
     const prefix=post.text.split(/See more|আরও দেখুন/)[0].trim().slice(0,60);
     if(prefix.length>=20&&longer.startsWith(prefix)&&longer.length>post.text.length)post.text=longer;
    }catch{fb.incomplete=(fb.incomplete||0)+1;}
   }
   if(/আমার (?:লেখা|কলাম)|উপসম্পাদকীয়|চরচা|দেশকাল|দৈনিক সংবাদ/.test(post.text)||refs.length){
    const title=post.text.split('\n').map(s=>s.trim()).filter(Boolean)[1]||'';
    if(/See more|আরও দেখুন/.test(post.text)){
     const similar=articles.filter(a=>editions(a).some(e=>post.text.normalize().includes(e.publication.normalize())&&compareDate(post.text).includes(compareDate(e.publishedDateLabel))));
     post.relatedByDate=similar.map(a=>a.slug);
    }
    const match=label(title,post.text,corpus).matches[0];
    const existing=match&&articles.find(a=>a.slug===match.slug);
    if(existing&&match.score>.75&&editions(existing).some(e=>post.text.normalize().includes(e.publication.normalize())&&compareDate(post.text).includes(compareDate(e.publishedDateLabel)))){fb.known=(fb.known||0)+1;continue;}
    if(store({source:'Facebook',url,refs,body:post.text,title,relatedByDate:post.relatedByDate}))fb.added++;
   }
  }
  fb.status=fb.checked?'visible-sample':'no-visible-posts';
 }catch{fb.status='unavailable';}
 health.push(fb);
 }
 for(const [source,home,re] of sources){
 const h={source,checked:0,added:0,failed:0,known:0};health.push(h);
 let listed=[];
 try{
  await visit(home);
  listed=await page.evaluate(()=>Array.from(document.links,a=>a.href));
 }catch{h.status='unavailable';}
 if(!listed.some(x=>{try{return re.test(new URL(x).pathname);}catch{return false;}})&&['Deshkal','BDPratidin'].includes(source)){
  try{
   await visit(new URL('/',home).href);
   listed=await page.evaluate(()=>Array.from(document.links,a=>a.href));
   if(listed.some(x=>re.test(new URL(x).pathname)))h.status='homepage-sample';
  }catch{h.status='unavailable';}
 }
 const urls=[...new Set([...links,...listed].map(cleanURL).filter(x=>x&&same(home,x)&&re.test(new URL(x).pathname)))].slice(0,source==='Sangbad'||source==='Chaarcha'||source==='Deshkal'?16:6);
 if(!urls.length){h.status??='no-listing';continue;}
 for(const url of urls){
  const k=key(url);if(seen.has(k))continue;seen.add(k);
  if(known.has(k)){h.known++;continue;}
  try{
   await visit(url);
   const data=await page.evaluate(()=>{
    const meta=k=>document.querySelector('meta[property="'+k+'"],meta[name="'+k+'"]')?.content||'';
    const nodes=Array.from(document.querySelectorAll('h5,[rel=author],[itemprop=name],.author,.byline,[class*=author],.writer'),el=>el.innerText).filter(s=>s&&s.length<110);
    return {title:meta('og:title')||document.querySelector('h1')?.innerText||'',bylines:[meta('author'),meta('article:author'),...nodes],body:Array.from(document.querySelectorAll('p'),p=>p.innerText.trim()).filter(p=>p.length>80).join('\n\n')};
   });
   h.checked++;
   if(data.bylines.some(isByline)&&store({...data,url,source}))h.added++;
  }catch{h.failed++;}
 }
 h.status??=h.failed?'partial':'listing-sampled';
 }
}finally{await browser.close();}
function same(a,b){return new URL(a).hostname.replace(/^www\./,'')===new URL(b).hostname.replace(/^www\./,'');}
for(const dir of fs.readdirSync(folder).filter(x=>/^[a-f0-9]{24}$/.test(x))){
 const saved=path.join(folder,dir,'candidate.json');
 if(!fs.existsSync(saved))continue;
 const item=JSON.parse(fs.readFileSync(saved));
 if(item.source==='Facebook'&&/See more|আরও দেখুন/.test(item.body)){
  const candidates=articles.filter(a=>editions(a).some(e=>item.body.normalize().includes(e.publication.normalize())&&compareDate(item.body).includes(compareDate(e.publishedDateLabel))));
  fs.writeFileSync(path.join(folder,dir,'context.json'),JSON.stringify({status:'truncated-announcement',possibleMatches:candidates.map(a=>({slug:a.slug,title:a.title}))},null,2));
 }
}
const pending=fs.readdirSync(folder).filter(name=>/^[a-f0-9]{24}$/.test(name)&&fs.existsSync(path.join(folder,name,'candidate.json'))&&!fs.existsSync(path.join(folder,name,'reviewed.json')));
const checkedAt=new Date().toISOString();
fs.writeFileSync(path.join(folder,'queue.json'),JSON.stringify({checkedAt,queue,health,pending,details:pending.map(code=>{
 const {source,title,kind,capture,matches}=JSON.parse(fs.readFileSync(path.join(folder,code,'candidate.json')));
 return {code,source,title,kind,capture,matches:matches?.map(m=>m.slug),evidence:matches?.map(({slug,reasons,score})=>({slug,reasons,score}))};
 })},null,2));
console.log(JSON.stringify({checkedAt,health,candidates:queue.length}));
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,['## Public column watch','Review required: '+queue.length,...health.map(h=>'- '+h.source+' — '+h.status+' · checked '+h.checked+' · new '+h.added),'Partial or unavailable sources require manual review. No public posting.'].join('\n')+'\n');
