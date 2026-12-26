import SiteBrand from '../components/site-brand';
import Link from '../components/safe-link';

export default function NotFound(){
 return <div className="site-shell">
  <header className="site-header"><SiteBrand/></header>
  <main id="main-content" className="missing-page" tabIndex={-1}>
   <small>৪০৪</small><h1>পাতাটি পাওয়া যায়নি</h1>
   <p>ঠিকানাটি বদলে গিয়ে থাকতে পারে। আর্কাইভে শিরোনাম বা বিষয় লিখে খুঁজে দেখুন।</p>
   <nav className="section-links" aria-label="অন্য পাতায় যান"><Link href="/archive#archive-search">লেখা খুঁজুন</Link><Link href="/">প্রথম পাতায় ফিরুন</Link></nav>
  </main>
 </div>;
}
