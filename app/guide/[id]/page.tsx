import {ReadingList} from '../../../components/sections16';
import {notFound} from 'next/navigation';
import {guides,guideRows} from '../../../lib/guides';
import SiteBrand from '../../../components/site-brand';
import {pageMetadata,siteOrigin} from '../../../lib/site-pages';
import {archiveMetadata} from '../../../lib/archiveMetadata';
import collections from '../../../lib/collections.json' with {type:'json'};
import NativeImage from '../../../components/native-image';
import {structuredDataJson} from '../../../lib/article-seo';
type Props={params:Promise<{id:string}>};
export function generateStaticParams(){return guides.map(({id})=>({id}));}
export async function generateMetadata({params}:Props){
 const {id}=await params;return guides.some(g=>g.id===id)?pageMetadata('/guide/'+id):{};
}
export default async function Guide({params}:Props){
 const {id}=await params,g=guides.find(x=>x.id===id);if(!g)notFound();
 const rows=guideRows(g);
 if(!g.parts)rows.sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));
 const links=collections.filter(c=>c.topic===g.key||c.slugs.some(s=>g.picks.includes(s)));
 const item=(a:typeof archiveMetadata[number])=><li key={a.slug}><a href={'/articles/'+a.slug}>{a.title}</a> <small>{a.publication} · {a.publishedDateLabel}</small></li>;
 return <div className="site-shell"><header className="site-header"><SiteBrand /></header>
 <main id="main-content" tabIndex={-1} className="reading-room guide"><nav className="crumb22" aria-label="অবস্থান"><a href="/explore">সংকলন</a> / <a href="/explore#guides">{g.parts?"ধারাবাহিক লেখা":"সব বিষয়"}</a></nav>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredDataJson({'@context':'https://schema.org','@type':'CollectionPage',name:g.title,url:siteOrigin+g.path,inLanguage:'bn',mainEntity:{'@type':'ItemList',itemListElement:rows.map((a,i)=>({'@type':'ListItem',position:i+1,url:siteOrigin+'/articles/'+a.slug,name:a.title}))}})}}/>
 <div className="guide-lead"><div><small>{g.parts?'ধারাবাহিক':'বিষয়'} <span className="sr-only" lang="en">{g.en}</span></small><h1>{g.title}</h1><p>{g.intro}</p></div>
 {g.art>0&&<NativeImage src={'/subjects/'+String(g.art).padStart(2,'0')+'.webp'} width={612} height={408} alt=""/>}</div>
 {!g.parts&&<>
  <h2>এখান থেকে শুরু করুন</h2>
  <ul className="guide-picks">{g.picks.map(s=>item(archiveMetadata.find(a=>a.slug===s)!))}</ul>
 </>}
 {!!links.length&&<nav className="guide-collections" aria-label="সম্পর্কিত সংকলন">
  <strong>সম্পর্কিত সংকলন</strong>
  <div>{links.slice(0,3).map(c=><a key={c.id} href={'/explore?collection='+c.id}>{c.title} <span aria-hidden="true">→</span></a>)}</div>
 </nav>}
 <div className="guide-list-header">
  <h2>{g.parts?'পর্ব অনুসারে · ':g.title+' বিষয়ে '}{rows.length.toLocaleString('bn')}{!g.parts&&'টি লেখা'}</h2>
  {!g.parts&&<form action="/archive" role="search" aria-label="এই বিষয়ে খুঁজুন">
   <input type="hidden" name="topic" value={g.key}/>
   <input type="search" name="q" aria-label="এই বিষয়ে খুঁজুন" placeholder="এই বিষয়ে খুঁজুন"/>
   <button type="submit">খুঁজুন</button>
  </form>}
 </div>
 {g.parts?<ol>{rows.map(item)}</ol>:<ReadingList count={rows.length}>{rows.map(item)}</ReadingList>}</main>
 <footer className="site-footer"><a href="/explore#guides">সব বিষয় ও ধারাবাহিক</a><a href="/policies">নীতি ও যোগাযোগ</a></footer></div>;
}
