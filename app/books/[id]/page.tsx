import {PageSchema} from '../../../components/schema19';
import {Chapters} from '../../../components/sections16';
import {notFound} from 'next/navigation';
import {getArticle} from '../../../lib/articles';
import {editions} from '../../../lib/editions';
import {pageMetadata} from '../../../lib/site-pages';
import data from '../../../lib/reading-editions.json' with {type:'json'};
import NativeImage from '../../../components/native-image';
import SiteBrand from '../../../components/site-brand';
type Props={params:Promise<{id:string}>};
export const generateStaticParams=()=>data.books.map(({id})=>({id}));
export async function generateMetadata({params}:Props){
 const {id}=await params;
 return data.books.some(b=>b.id===id)?pageMetadata('/books/'+id):{};
}
export default async function Book({params}:Props){
 const {id}=await params,b=data.books.find(x=>x.id===id);
 if(!b)notFound();
 const works=b.slugs.map(getArticle);
 if(works.some(a=>!a||a.rightsStatus!=='full_text_permitted'||a.publicationStatus==='unpublished'))notFound();
 return <div className="site-shell"><header className="site-header"><SiteBrand /></header>
 <main id="main-content" tabIndex={-1} className="reading-room guide book"><nav className="crumb22" aria-label="অবস্থান"><a href="/explore">সংকলন</a> / <a href="/explore#books">সব বই</a></nav><PageSchema route={'/books/'+id}/>
 <div className="guide-lead"><div><small>জিয়াউদ্দীন আহমেদ · নির্বাচিত কলাম</small><h1>{b.title}</h1><p>{b.intro}</p>
 <nav className="room-controls" aria-label="বইয়ের সরঞ্জাম"><a href="#c0">পড়া শুরু করুন</a><a href="#toc">সূচিপত্র</a><details className="formats21"><summary>বই ডাউনলোড</summary><div>{['PDF','EPUB'].map(f=><a key={f} download href={'/editions/'+id+'.'+f.toLowerCase()}>{f}</a>)}</div></details></nav></div>
 <figure><NativeImage src={b.cover} width={612} height={408} alt=""/><figcaption className="art-credit">আর্কাইভের জন্য এআই দিয়ে তৈরি প্রতীকী প্রচ্ছদ</figcaption></figure></div>
 <div className="book-pages"><details className="toc21" id="toc"><summary>সূচিপত্র · {works.length.toLocaleString("bn")}টি অধ্যায়</summary><ol>{works.map((a,i)=><li key={a!.slug}><a href={'#c'+i}>{a!.title}</a></li>)}</ol></details>
 <Chapters>{works.map((a,i)=><section tabIndex={-1} id={'c'+i} key={a!.slug}><h2>{a!.title}</h2><small>{editions(a!).map(e=>e.publication+' · '+e.publishedDateLabel).join(' / ')}</small>
 {a!.body.map((s,j)=><div key={j}>{s.heading&&<h3>{s.heading}</h3>}{s.paragraphs.map((p,k)=><p key={k}>{p}</p>)}</div>)}
 <nav className="room-controls chapter16" aria-label={'অধ্যায় '+(i+1).toLocaleString('bn')}>{i>0&&<a href={'#c'+(i-1)}>← আগের অধ্যায়</a>}<a href={'/articles/'+a!.slug}>মূল কলাম</a><a href="#toc">সূচিতে ফিরুন ↑</a>{i+1<works.length&&<a href={'#c'+(i+1)}>পরের অধ্যায় →</a>}</nav></section>)}</Chapters></div></main>
 <footer className="site-footer"><a href="/about">লেখক পরিচিতি</a><a href="/policies">নীতি ও যোগাযোগ</a></footer></div>;
}
