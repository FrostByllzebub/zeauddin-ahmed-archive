import SiteBrand from '../../components/site-brand';
import Link from '../../components/safe-link';
import {pageMetadata} from '../../lib/site-pages';
import Statistics from '../../components/statistics';
export const metadata=pageMetadata('/statistics');
export default function Page(){
 return <div className="site-shell"><header className="site-header"><SiteBrand/><nav><Link href="/archive">আর্কাইভ</Link><Link href="/explore">সংকলন</Link></nav></header>
 <main id="main-content" tabIndex={-1} className="page-wrap"><h1 className="statistics-title">লেখালেখির পরিসংখ্যান</h1><Statistics/></main>
 <footer className="site-footer"><Link href="/bibliography">লেখার তালিকা</Link><Link href="/about">লেখক পরিচিতি</Link></footer></div>;
}
