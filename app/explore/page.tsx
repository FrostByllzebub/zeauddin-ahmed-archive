import {pageMetadata} from '../../lib/site-pages';
import Link from '../../components/safe-link';
import SiteBrand from '../../components/site-brand';
import CompareNine from '../../components/compare-nine';
import Explore from '../../components/explore';
export const metadata=pageMetadata('/explore');
export default function Page(){
 return <div className="site-shell"><header className="site-header"><SiteBrand/><nav aria-label="প্রধান নেভিগেশন"><a href="/archive">আর্কাইভ</a><a href="/library">আমার পাঠাগার</a><a href="/about">পরিচিতি</a></nav></header>
 <main id="main-content" tabIndex={-1} className="reading-room"><h1>সংকলন ও সময়রেখা</h1><CompareNine/><Explore/></main>
 <footer className="site-footer"><Link href="/">জিয়ার দৃষ্টিতে</Link><a href="/policies">নীতি ও যোগাযোগ</a></footer></div>;
}
