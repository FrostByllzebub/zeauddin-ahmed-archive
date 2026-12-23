import {pageMetadata} from '../../lib/site-pages';
import Link from '../../components/safe-link';
import SiteBrand from '../../components/site-brand';
import Library from '../../components/library';
export const metadata=pageMetadata('/library');
export default function Page(){
 return <div className="site-shell"><header className="site-header"><SiteBrand/><nav aria-label="প্রধান নেভিগেশন"><a href="/archive">আর্কাইভ</a><a href="/explore">সংকলন</a><a href="/about">পরিচিতি</a></nav></header>
 <main id="main-content" tabIndex={-1} className="reading-room"><h1>আমার পাঠাগার</h1><Library/></main>
 <footer className="site-footer"><Link href="/">জিয়ার দৃষ্টিতে</Link><a href="/policies">নীতি ও যোগাযোগ</a></footer></div>;
}
