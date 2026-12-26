import {pageMetadata} from '../../lib/site-pages';
import Link from '../../components/safe-link';
import SiteBrand from '../../components/site-brand';
import CompareNine from '../../components/compare-nine';
import Explore from '../../components/explore';
export const metadata=pageMetadata('/explore');
export default function Page(){
 return <div className="site-shell"><header className="site-header"><SiteBrand /></header>
 <main id="main-content" tabIndex={-1} className="reading-room"><h1>বিষয় ও সময় অনুযায়ী লেখা</h1><CompareNine/><Explore/></main>
 <footer className="site-footer"><Link href="/">জিয়ার দৃষ্টিতে</Link><a href="/policies">নীতি ও যোগাযোগ</a></footer></div>;
}
