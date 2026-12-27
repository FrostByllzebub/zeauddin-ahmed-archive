import {PageSchema} from '../../components/schema19';
import SiteBrand from '../../components/site-brand';
import Link from '../../components/safe-link';
import {pageMetadata} from '../../lib/site-pages';
import Statistics from '../../components/statistics';
export const metadata=pageMetadata('/statistics');
export default function Page(){
 return <div className="site-shell"><header className="site-header"><SiteBrand /></header>
 <main id="main-content" tabIndex={-1} className="page-wrap"><PageSchema route="/statistics"/><h1 className="statistics-title">লেখালেখির পরিসংখ্যান</h1><p className="hint21">তালিকার সংখ্যা বেছে নিয়ে সংশ্লিষ্ট লেখাগুলো দেখুন।</p><Statistics/></main>
 <footer className="site-footer"><Link href="/bibliography">লেখার তালিকা</Link><Link href="/about">লেখক পরিচিতি</Link></footer></div>;
}
