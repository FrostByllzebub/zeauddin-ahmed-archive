import { topicNames, startingSlugs } from "../lib/topics";
import NativeImage from '../components/native-image';
import {articleImages} from '../lib/articleImages';
import Rediscover from '../components/rediscover';
import ReaderShelf from "../components/reader-shelf";
import SiteBrand from "../components/site-brand";
import Link from "../components/safe-link";
import { articles } from "../lib/articles";

const nav = [["আর্কাইভ", "/archive"], ["স্মৃতির খাতা", "/memories"], ["পরিচিতি", "/about"]];

function excerpt(article: (typeof articles)[number]) {
  const words = (article.body.find(section => section.paragraphs.length)?.paragraphs[0] ?? "").trim().split(/\s+/);
  return words.length > 22 ? `${words.slice(0, 22).join(" ")}…` : words.join(" ");
}

export default function Home() {
  const [latest,...recentArticles] = articles.filter(a=>a.publicationStatus!=='unpublished').sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title, "bn")).slice(0, 4);
  return <div className="site-shell home-page">
    <header className="site-header">
      <SiteBrand />
      <nav aria-label="প্রধান নেভিগেশন">{nav.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
    </header><main id="main-content" tabIndex={-1}>
    <section className="home-hero" aria-labelledby="home-title">
      <h1 id="home-title">জিয়াউদ্দীন আহমেদের<span>কলাম ও প্রবন্ধ</span></h1>
      <div className="home-discovery">
        <p>বাংলাদেশ ব্যাংকের সাবেক নির্বাহী পরিচালক জিয়াউদ্দীন আহমেদের চোখে অর্থনীতি, রাষ্ট্র ও মানুষের জীবন। <Link href="/about">লেখক পরিচিতি →</Link></p>
        <form className="home-search" action="/archive" method="get" role="search" aria-label="লেখা খুঁজুন">
          <label htmlFor="home-search">শিরোনাম বা বিষয় দিয়ে খুঁজুন</label>
          <div className="home-search-controls"><input id="home-search" type="search" name="q" placeholder="বাংলায় খুঁজুন…" /><button type="submit">খুঁজুন <span aria-hidden="true">→</span></button></div>
        </form>
      </div>
    </section>
    <ReaderShelf />
    <section className="lead-column" aria-labelledby="latest-title">
      <NativeImage src={latest.heroImage} alt="" {...articleImages[latest.heroImage]} />
      <div><p className="home-article-meta">সর্বশেষ লেখা · {latest.publication} · {latest.publishedDateLabel}</p>
      <h2 id="latest-title"><Link href={'/articles/'+latest.slug}>{latest.title}</Link></h2>
      <p className="home-article-excerpt">{excerpt(latest)}</p>
      <Link className="text-link" href={'/articles/'+latest.slug}>সম্পূর্ণ লেখা পড়ুন →</Link></div>
    </section>
    <section className="home-recent" aria-labelledby="home-recent-title">
      <header className="home-section-header"><div><p className="home-collection-count">সংগ্রহে {articles.length.toLocaleString("bn-BD")}টি লেখা</p><h2 id="home-recent-title">সাম্প্রতিক লেখা</h2></div><Link className="text-link" href="/archive">সব লেখা দেখুন <span aria-hidden="true">↗</span></Link></header>
      <div className="home-recent-grid">{recentArticles.map(article => <article className="home-recent-item" key={article.slug}>
        <p className="home-article-meta"><span>{article.publication}</span><span aria-hidden="true"> · </span><time dateTime={article.publishedAt}>{article.publishedDateLabel}</time></p>
        <h3><Link href={`/articles/${article.slug}`}>{article.title}<span className="home-article-arrow" aria-hidden="true">↗</span></Link></h3>
        <p className="home-article-excerpt">{excerpt(article)}</p>
      </article>)}</div>
    </section>
    <section className="home-topics" aria-label="বিষয় ধরে নির্বাচিত লেখা"><h2>বিষয় ধরে পড়ুন</h2><div className="topic-links">{topicNames.map(topic=><Link key={topic} href={`/archive?topic=${encodeURIComponent(topic)}`}>{topic}</Link>)}</div></section>
    <section className="home-starting" aria-labelledby="starting-title"><h2 id="starting-title">পড়া শুরু করতে পারেন</h2><div className="home-recent-grid">{startingSlugs.map(slug=>articles.find(a=>a.slug===slug)).filter(a=>a!==undefined).map(a=><article className="home-recent-item" key={a.slug}><h3><Link href={`/articles/${a.slug}`}>{a.title}</Link></h3><p className="home-article-meta">{a.publication} · {a.publishedDateLabel}</p></article>)}</div></section>
    <Rediscover />
    </main><footer className="site-footer"><span>জিয়ার দৃষ্টিতে</span><span>© ২০২৬ · <Link href="/policies">নীতি ও যোগাযোগ</Link></span></footer>
  </div>;
}
