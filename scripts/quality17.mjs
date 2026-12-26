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
const check=(slug,kind,other='',paragraph=0)=>rows.push({slug,kind,other,paragraph});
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
 const framed=approval?.src===src&&image&&approval.sha256===createHash('sha256').update(fs.readFileSync('public'+src)).digest('hex');
 if(!image||!size||image.width!==size.width||image.height!==size.height||(!framed&&Math.abs(image.width/image.height-1.5)>.05))check(slug,'image');
 if(!a.publication.trim()||!a.publishedDateLabel.trim()||a.publication!==a.publication.trim()||/^\d{4}-\d\d-\d\d$/.test(a.publishedAt)&&new Date(a.publishedAt+'T00:00:00Z').toJSON()?.slice(0,10)!==a.publishedAt)check(slug,'metadata');
 const links=relatedArticles(slug);
 if(links.length!==3||new Set(links.map(l=>l.slug)).size!==3||links.some(l=>!slugs.has(l.slug)||l.slug===slug))check(slug,'links');
 for(const b of links)if(!sharedTerms(slug,b.slug).length&&!subjects[slug]?.keywords.some(k=>subjects[b.slug]?.keywords.includes(k)))check(slug,'weak',b.slug);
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
