import {PageSchema} from '../../components/schema19';
import {pageMetadata} from '../../lib/site-pages';
import Link from '../../components/safe-link';
import SiteBrand from '../../components/site-brand';
import Library from '../../components/library';
export const metadata=pageMetadata('/library');
export default function Page(){
 return <div className="site-shell"><header className="site-header"><SiteBrand /></header>
 <main id="main-content" tabIndex={-1} className="reading-room"><PageSchema route="/library"/><h1>আমার পাঠাগার</h1><Library/></main>
 <footer className="site-footer"><Link href="/">জিয়ার দৃষ্টিতে</Link><a href="/policies">নীতি ও যোগাযোগ</a></footer></div>;
}
