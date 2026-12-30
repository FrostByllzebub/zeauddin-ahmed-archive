import fs from 'node:fs';
import {createHash} from 'node:crypto';
import reviewed from './covers18.json' with {type:'json'};
import sharp from 'sharp';
import {articles} from '../lib/articles.ts';
import {editorialCovers} from '../lib/editorialCovers.ts';
import {articleImages} from '../lib/articleImages.ts';
import {relatedArticles,sharedTerms} from '../lib/related-articles.ts';
import {subjects} from '../lib/topics.ts';
import {normalizeSearchText} from '../lib/search-normalization.ts';
import series from '../lib/series.json' with {type:'json'};

const file='server/quality17.json',rows=[],seen=new Map(),pairs=[],images=new Map();
const slugs=new Set(articles.map(a=>a.slug));
const records=new Map(articles.map(a=>[a.slug,a]));
// Keep decisions local to the actual flagged content, independent of release numbers.
const check=(slug,kind,other='',paragraph=0,evidence)=>{
 const a=records.get(slug),b=records.get(other);
 const relevant=evidence??(paragraph?[a.title,a.body.flatMap(s=>s.paragraphs)[paragraph-1]]
  :kind==='metadata'?[a.publication,a.publishedAt,a.publishedDateLabel]
  :kind==='series'?[a.title,b?.title,series.find(group=>group.includes(slug))]
  :[a.title,a.body,b?.title,b?.body]);
 const revision=createHash('sha256').update(JSON.stringify(relevant)).digest('hex');
 rows.push({slug,kind,other,paragraph,revision});
};
for(const a of articles){
 const {slug}=a;
 const ps=a.body.flatMap(s=>s.paragraphs);
 const body=normalizeSearchText(ps.join(' '));
 if(seen.has(body))check(slug,'duplicate',seen.get(body));
 seen.set(body,slug);
 const words=body.split(' ');
 const phrases=new Set(words.slice(4).map((_,i)=>words.slice(i,i+5).join(' ')));
 if(phrases.size>40)pairs.push({slug,phrases});
 const header=ps.findIndex(p=>normalizeSearchText(p)===normalizeSearchText(a.title)||/^(?:প্রকাশ[:ঃ]|লেখক[:ঃ]|জিয়াউদ্দীন আহমেদ$)|https?:\/\/|[\w.+-]+@[\w.-]+\./u.test(p.trim()));
 if(header>=0)check(slug,'body','',header+1);
 const punctuation=ps.findIndex(p=>/�|্্|[ \t]+[।,!?]|[।,][।,]|।(?=[ঀ-৿])/u.test(p.normalize()));
 if(punctuation>=0)check(slug,'punctuation','',punctuation+1);
 const art=editorialCovers[slug],src=art?.src||a.heroImage;
 const size=art||articleImages[src];
 if(!images.has(src))images.set(src,await sharp('public'+src).metadata().catch(()=>null));
 const image=images.get(src);
 const approval=reviewed[slug];
 const dimensionError=!image||!size||image.width!==size.width||image.height!==size.height;
 if(dimensionError||Math.abs(image.width/image.height-1.5)>.05){
  const imageHash=image?createHash('sha256').update(fs.readFileSync('public'+src)).digest('hex'):null;
  if(dimensionError||approval?.src!==src||approval.sha256!==imageHash)check(slug,'image','',0,[src,size,imageHash]);
 }
 if(!a.publication.trim()||!a.publishedDateLabel.trim()||a.publication!==a.publication.trim()||/^\d{4}-\d\d-\d\d$/.test(a.publishedAt)&&new Date(a.publishedAt+'T00:00:00Z').toJSON()?.slice(0,10)!==a.publishedAt)check(slug,'metadata');
 const links=relatedArticles(slug);
 if(links.length!==3||new Set(links.map(l=>l.slug)).size!==3||links.some(l=>!slugs.has(l.slug)||l.slug===slug))check(slug,'links','',0,links.map(l=>l.slug));
 for(const b of links)if(!sharedTerms(slug,b.slug).length&&!subjects[slug]?.keywords.some(k=>subjects[b.slug]?.keywords.includes(k)))check(slug,'weak',b.slug,0,[a.title,a.body,b.title,records.get(b.slug)?.body,subjects[slug],subjects[b.slug]]);
 if(/\([০-৯]{1,2}\)$/.test(a.title)&&!series.some(g=>g.includes(slug)))check(slug,'series');
}
for(const group of series)for(const [i,slug] of group.entries()){
 const title=articles.find(a=>a.slug===slug)?.title;
 if(!title?.endsWith('('+(i+1).toLocaleString('bn')+')'))check(group.find(s=>slugs.has(s))||slug,'series',slug);
}
// Require substantial shared text. Stop checking once the threshold is unreachable.
for(const [index,a] of pairs.entries())for(const b of pairs.slice(index+1)){
 const target=Math.ceil(.7*Math.max(a.phrases.size,b.phrases.size));
 let remaining=a.phrases.size,hits=0;
 if(b.phrases.size<target)continue;
 for(const p of a.phrases){
  if(hits+remaining--<target)break;
  if(b.phrases.has(p)&&++hits>=target){check(a.slug,'overlap',b.slug);break;}
 }
}
const result={scanned:articles.length,rows};
if(process.argv.includes('--write'))fs.writeFileSync(file,JSON.stringify(result,null,2)+'\n');
else if(JSON.stringify(JSON.parse(fs.readFileSync(file)))!==JSON.stringify(result))throw Error('Refresh editorial checks with npm run editorial:refresh');
console.log(result.scanned,Object.fromEntries([...new Set(rows.map(r=>r.kind))].map(k=>[k,rows.filter(r=>r.kind===k).length])));
