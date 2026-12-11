import { relatedArticles } from "../../../lib/related-articles";
import SiteBrand from "../../../components/site-brand";
import type { Metadata } from "next";
import Link from "../../../components/safe-link";
import { notFound } from "next/navigation";
import { articles, getArticle } from "../../../lib/articles";
import { legacyArticleSlugs } from "../../../lib/articleRedirects";
import ArticleReadingTools from "../../../components/article-reading-tools";
import { editorialCovers } from "../../../lib/editorialCovers";
import { articleImages } from "../../../lib/articleImages";
import { brokenSourceUrls } from "../../../lib/brokenSourceUrls";

import { getRepublications } from "../../../lib/publication-history";

const siteOrigin = "https://zeauddinahmed.com";

export function generateStaticParams() {
  return [...articles.map((article) => ({ slug: article.slug })), ...(process.env.ARCHIVE_STATIC_EXPORT === "1" ? Object.keys(legacyArticleSlugs).map(slug => ({ slug })) : [])];
}

function articleDescription(article: NonNullable<ReturnType<typeof getArticle>>) {
  const firstParagraph = article.body.find((section) => section.paragraphs.length)?.paragraphs[0] ?? article.title;
  return firstParagraph.length > 160 ? `${firstParagraph.slice(0, 157)}…` : firstParagraph;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(legacyArticleSlugs[slug] ?? slug);
  if (!article) return {};
  const canonical = `/articles/${article.slug}`;
  const description = articleDescription(article);
  const image = editorialCovers[article.slug]?.src ?? article.heroImage;
  return { title: `${article.title} | জিয়ার দৃষ্টিতে`, description, authors: [{ name: article.author }], alternates: { canonical }, openGraph: { type: "article", url: canonical, title: article.title, description, ...(article.publicationStatus === "unpublished" ? {} : { publishedTime: article.publishedAt }), authors: [article.author], section: article.section, images: [{ url: image, alt: editorialCovers[article.slug]?.alt ?? article.title }] }, twitter: { card: "summary", title: article.title, description, images: [image] } };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(legacyArticleSlugs[slug] ?? slug);
  if (!article) notFound();
  const cover = editorialCovers[article.slug];
  const heroImage = cover?.src ?? article.heroImage;
  const ordered = [...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title, "bn"));
  const currentIndex = ordered.findIndex((item) => item.slug === article.slug);
  const newerArticle = currentIndex > 0 ? ordered[currentIndex - 1] : undefined;
  const olderArticle = currentIndex >= 0 ? ordered[currentIndex + 1] : undefined;
  const sections = article.body.map((section, index) => ({ ...section, headingId: section.heading ? `article-section-${index}` : undefined }));
  const headings = sections.filter((section) => section.heading && section.headingId);
  const sourceUrl = article.displayOriginalUrl || article.originalUrl;
  const sourceUnavailable = brokenSourceUrls.has(article.originalUrl);
  const description = articleDescription(article);
  const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: article.title, description, image: siteOrigin + heroImage, ...(article.publicationStatus === "unpublished" ? {} : { datePublished: article.publishedAt }), author: { "@type": "Person", name: article.author }, publisher: { "@type": "Organization", name: "জিয়ার দৃষ্টিতে", url: siteOrigin }, isPartOf: { "@type": "WebSite", name: "জিয়ার দৃষ্টিতে", url: siteOrigin }, mainEntityOfPage: `${siteOrigin}/articles/${article.slug}` };

  return <main className="site-shell">
    {legacyArticleSlugs[slug] && <meta httpEquiv="refresh" content={`0;url=/articles/${article.slug}`} />}
    <header className="site-header"><SiteBrand /><nav aria-label="প্রধান নেভিগেশন"><Link href="/archive">আর্কাইভ</Link><Link href="/memories">স্মৃতির খাতা</Link><Link href="/about">পরিচিতি</Link></nav><Link className="header-action" href="/archive">আর্কাইভ <span aria-hidden="true">↗</span></Link></header><span id="main-content" tabIndex={-1} />
    <article className="article-page page-wrap">
      <ArticleReadingTools title={article.title} />
      <nav className="article-breadcrumb" aria-label="লেখার অবস্থান"><Link href="/archive">← আর্কাইভে ফিরুন</Link><span aria-hidden="true">/</span><span aria-current="page">{article.title}</span></nav>
      <div className="page-heading"><p className="eyebrow">{article.publication} · {article.publishedDateLabel}</p><h1>{article.title}</h1></div>
      <figure className="article-hero"><img src={heroImage} alt={cover?.alt ?? article.title} {...articleImages[heroImage]} /><figcaption className="sr-only">{cover?.disclosure ?? (article.heroCaption || article.title)}</figcaption></figure>
      {article.archiveNote && <aside className="content-card" aria-label="সংরক্ষণ সম্পর্কিত তথ্য"><p>{article.archiveNote}</p></aside>}
      {getRepublications(article.slug).map(edition => <aside key={edition.originalUrl} className="content-card" aria-label="পুনঃপ্রকাশ সম্পর্কিত তথ্য"><p>একই লেখাটি <time dateTime={edition.publishedAt}>{edition.publishedDateLabel}</time> তারিখে {edition.publication}-এ <a href={edition.originalUrl} target="_blank" rel="noreferrer noopener">“{edition.title}”</a> শিরোনামে প্রকাশিত হয়েছে।</p></aside>)}
      <div className="content-columns"><div className="content-card article-body">
        {headings.length > 0 && <nav className="article-toc" aria-label="এই লেখার অংশসমূহ"><p className="eyebrow">লেখার অংশ</p><ol>{headings.map((section) => <li key={section.headingId}><a href={`#${section.headingId}`}>{section.heading}</a></li>)}</ol></nav>}
        {sections.map((section, index) => <section key={index}>{section.heading && <h2 id={section.headingId}>{section.heading}</h2>}{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
      </div><aside className="admin-card" aria-label="লেখাটির পরিচিতি"><p className="eyebrow">লেখাটির পরিচিতি</p><dl><div><dt>প্রকাশনা</dt><dd>{article.publication}</dd></div><div><dt>লেখক</dt><dd>{article.author}</dd></div><div><dt>{article.publicationStatus === "unpublished" ? "পাণ্ডুলিপি প্রাপ্তির তারিখ" : "প্রকাশের তারিখ"}</dt><dd><time dateTime={article.publishedAt}>{article.publishedDateLabel}</time></dd></div>{!article.hideOriginalSource && (sourceUrl || sourceUnavailable) && <div><dt>মূল উৎস</dt><dd>{article.sourceEditions?.length ? <div className="source-editions">{article.sourceEditions.map(edition => <a key={edition.url} href={edition.url} lang={edition.language} target="_blank" rel="noreferrer noopener" aria-label={`${edition.language === "bn" ? "বাংলা সংস্করণ" : "English edition"}: ${edition.title}`}>{edition.language === "bn" ? "বাংলা সংস্করণ" : "English edition"}</a>)}</div> : sourceUrl && <a href={sourceUrl} target="_blank" rel="noreferrer noopener" aria-label={`মূল উৎস খুলুন: ${article.title}`}>মূল পাতা <span aria-hidden="true">↗</span></a>}{sourceUnavailable && <span className="source-status source-status-broken">শেষ যাচাইয়ে মূল উৎসের লিংকটি অচল পাওয়া গেছে</span>}</dd></div>}</dl></aside></div>
      {relatedArticles(article.slug).length > 0 && <section className="related-reading" aria-labelledby="related-title"><h2 id="related-title">আরও পড়তে পারেন</h2><ul>{relatedArticles(article.slug).map(a=><li key={a.slug}><Link href={`/articles/${a.slug}`}>{a.title}</Link></li>)}</ul></section>}
      <nav className="article-neighbors" aria-label="লেখা পরিবর্তন"><div>{olderArticle && <><span className="eyebrow">আগের লেখা</span><Link href={`/articles/${olderArticle.slug}`}>← {olderArticle.title}</Link></>}</div><div>{newerArticle && <><span className="eyebrow">পরের লেখা</span><Link href={`/articles/${newerArticle.slug}`}>{newerArticle.title} →</Link></>}</div></nav>
    </article>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    <footer className="site-footer"><span>জিয়ার দৃষ্টিতে</span><span><Link href="/policies">কপিরাইট ও যোগাযোগ</Link></span></footer>
  </main>;
}
