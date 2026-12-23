import quotes from '../../lib/legacy-quotes.json' with {type:'json'};
import history from '../../lib/reading-editions.json' with {type:'json'};
import {getArticle} from '../../lib/articles';
import {startingSlugs} from '../../lib/topics';
import SiteBrand from "../../components/site-brand";
import Link from "../../components/safe-link";

export default function AboutPage() {
  return <div className="site-shell">
    <header className="site-header"><SiteBrand /><nav aria-label="প্রধান নেভিগেশন"><Link href="/archive">আর্কাইভ</Link><Link href="/memories">স্মৃতির খাতা</Link><Link href="/about">পরিচিতি</Link></nav><Link className="header-action" href="/archive">আর্কাইভ <span aria-hidden="true">↗</span></Link></header>
    <main id="main-content" tabIndex={-1}><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'ProfilePage',mainEntity:{'@type':'Person','@id':'https://zeauddinahmed.com/about#author',name:'জিয়াউদ্দীন আহমেদ',alternateName:'Zeauddin Ahmed',url:'https://zeauddinahmed.com/about'}})}}/><section className="page-wrap"><div className="content-columns">
      <article className="content-card" aria-labelledby="author-name"><p className="eyebrow">লেখক পরিচিতি</p><h1 id="author-name" className="page-heading">জিয়াউদ্দীন আহমেদ</h1>
        <p>জিয়াউদ্দীন আহমেদ একজন কলামলেখক ও বাংলাদেশ ব্যাংকের সাবেক নির্বাহী পরিচালক। তিনি সিকিউরিটি প্রিন্টিং করপোরেশন (বাংলাদেশ) লিমিটেডের ব্যবস্থাপনা পরিচালক হিসেবেও দায়িত্ব পালন করেছেন। ঢাকা বিশ্ববিদ্যালয়ে বাংলা ভাষা ও সাহিত্য নিয়ে পড়াশোনা করেছেন। ব্যাংকিং পেশার দীর্ঘ অভিজ্ঞতা তাঁর অর্থনীতি ও আর্থিক খাতবিষয়ক লেখার একটি গুরুত্বপূর্ণ ভিত্তি।</p>
        <p>অর্থনীতি ও রাজনীতির পাশাপাশি ইতিহাস, সংস্কৃতি এবং দৈনন্দিন জীবন তাঁর লেখার বিষয়। রাষ্ট্রের জবাবদিহি, মানবিক মর্যাদা, সামাজিক অসংগতি এবং মানুষ ও প্রাণীর প্রতি সহমর্মিতার প্রশ্ন ফিরে আসে তাঁর কলামে। ব্যক্তিগত স্মৃতি ও পরিচিত ঘটনার সঙ্গে বৃহত্তর সামাজিক প্রসঙ্গ মিলিয়ে তিনি সহজ, কথোপকথনধর্মী ভাষায় পাঠকের সঙ্গে সংযোগ তৈরি করেন। রসিকতা ও প্রশ্নের মধ্য দিয়েও উঠে আসে তাঁর পর্যবেক্ষণ।</p>
        <p>সংবাদ, সাম্প্রতিক দেশকাল, বাংলাদেশ প্রতিদিন, দৈনিক বাংলা, প্রথম আলো, Views Bangladesh, সংবাদ সারাবেলা ও চরচাসহ বিভিন্ন প্রকাশনায় তাঁর লেখা প্রকাশিত হয়েছে।</p>
      </article>
      <aside className="admin-card" aria-labelledby="author-reading"><a className="text-link" href="/bibliography">প্রকাশিত লেখার তালিকা →</a><h2 id="author-reading">লেখায় সমাজ, সময় ও মানুষ</h2><ul className="author-picks">{startingSlugs.slice(0,3).map(slug=><li key={slug}><Link href={'/articles/'+slug}>{getArticle(slug)?.title}</Link></li>)}</ul><Link className="button button-accent" href="/archive">লেখার আর্কাইভ</Link><p><Link href="/memories">তাঁকে নিয়ে পাঠকের স্মৃতি</Link></p></aside>
    </div></section><section className="author-years" aria-labelledby="years-title"><h2 id="years-title">লেখায় লেখায় সময়রেখা</h2><p>বছরগুলো নির্বাচিত কলাম প্রকাশের সময় নির্দেশ করে।</p>
 <ol>{history.timeline.map(t=><li key={t.slug}><strong>{t.label}</strong><div><p>{t.text}</p><Link className="text-link" href={'/articles/'+t.slug}>{getArticle(t.slug)?.title} ↗</Link></div></li>)}</ol></section><section className="author-years"><h2>লেখকের কথায়</h2>{quotes.map(q=><blockquote key={q.slug}><p>“{q.quote}”</p><Link className="text-link" href={'/articles/'+q.slug}>{q.title} ↗</Link></blockquote>)}<nav className="room-controls"><a download href="/biography.pdf">লেখক পরিচিতি (PDF)</a><Link href="/bibliography">লেখার তালিকা</Link><a download href="/bibliography.csv">গ্রন্থপঞ্জি (CSV)</a></nav></section></main>
    <footer className="site-footer"><span>জিয়ার দৃষ্টিতে</span><span><Link href="/policies">নীতি ও যোগাযোগ</Link></span></footer>
  </div>;
}
