import {PageSchema} from '../../components/schema19';
import {SectionLinks} from '../../components/sections16';
import annual from '../../lib/annual.json' with {type:'json'};
import {QuoteFinder} from '../../components/seven';
import SiteBrand from '../../components/site-brand';
import {archiveMetadata} from '../../lib/archiveMetadata';
import {pageMetadata} from '../../lib/site-pages';
import {editions} from '../../lib/editions';
export const metadata=pageMetadata('/bibliography');
export default function Bibliography(){
 const works=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি').sort((a,b)=>a.publishedAt.localeCompare(b.publishedAt));
 const years=[...new Set(works.map(a=>a.publishedAt.slice(0,4)))];
 return <div className="site-shell"><header className="site-header"><SiteBrand /></header>
 <main id="main-content" tabIndex={-1} className="reading-room guide"><PageSchema route="/bibliography"/><h1>প্রকাশিত লেখার তালিকা</h1><QuoteFinder/><nav className="room-controls" aria-label="গ্রন্থপঞ্জির সরঞ্জাম"><details className="formats21"><summary>তালিকা ডাউনলোড</summary><div><a download href="/bibliography.csv">CSV</a><a download href="/annual/catalog.bib">BibTeX</a><a download href="/annual/catalog.ris">RIS</a></div></details><a href={'/statistics'}>পরিসংখ্যান ↗</a></nav>
 <p>জিয়াউদ্দীন আহমেদ · {works.length.toLocaleString('bn')}টি প্রকাশিত লেখা। প্রথম প্রকাশের বছর অনুযায়ী সাজানো।</p>
 <details className="years22"><summary>বছর বেছে নিন</summary><nav className="room-controls" aria-label="প্রকাশের বছর">{years.map(y=><a key={y} href={'#y'+y}>{Number(y).toLocaleString('bn',{useGrouping:false})}</a>)}</nav></details>
 <SectionLinks/>{years.map(y=><details className="fold16" id={'y'+y} key={y}><summary>{Number(y).toLocaleString('bn',{useGrouping:false})} · {works.filter(a=>a.publishedAt.startsWith(y)).length.toLocaleString('bn')}টি লেখা</summary>{Object.hasOwn(annual,y)&&<a className="annual-link" download href={'/annual/'+y+'.epub'}>বছরের সংকলন নামান · EPUB</a>}<ol>{works.filter(a=>a.publishedAt.startsWith(y)).map(a=><li key={a.slug}><a href={'/articles/'+a.slug}>{a.title}</a><small>{a.publication} · {a.publishedDateLabel}{editions(a).slice(1).map(e=>' · '+e.publication+' ('+e.publishedDateLabel+')').join('')}</small></li>)}</ol><a href="#main-content">শুরুতে ফিরুন ↑</a></details>)}</main>
 <footer className="site-footer"><a href="/about">লেখক পরিচিতি</a><a href="/policies">নীতি ও যোগাযোগ</a></footer></div>;
}
