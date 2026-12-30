import {coverDescription} from '../../../lib/cover-description';
import {paragraphId,retiredIds} from '../../../lib/paragraph-links';
import SeriesProgress from '../../../components/series-progress';
import ReadingActions from '../../../components/reading-actions';
import series from '../../../lib/series.json' with {type:'json'};
import {subjects} from '../../../lib/topics';
import NativeImage from "../../../components/native-image";
import {ReadingPath} from '../../../components/reading-path';


import { relatedChoices } from "../../../lib/related-articles";
import SiteBrand from "../../../components/site-brand";
import type { Metadata } from "next";
import Link from "../../../components/safe-link";
import { notFound } from "next/navigation";
import { articles, getArticle } from "../../../lib/articles";
import { legacyArticleSlugs } from "../../../lib/articleRedirects";
import { editorialCovers } from "../../../lib/editorialCovers";
import { articleImages } from "../../../lib/articleImages";
import { articleSourceLink } from "../../../lib/verified-archived-sources";
import { articleDescription, socialImage, articleStructuredData,structuredDataJson } from "../../../lib/article-seo";
import { exactPublicationDate } from "../../../lib/publication-dates";

import ArticlePublicationHistory from "../../../components/article-publication-history";

export function generateStaticParams() {
  return [...articles.map((article) => ({ slug: article.slug })), ...(process.env.ARCHIVE_STATIC_EXPORT === "1" ? Object.keys(legacyArticleSlugs).map(slug => ({ slug })) : [])];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(legacyArticleSlugs[slug] ?? slug);
  if (!article) return {};
  const canonical = `/articles/${article.slug}`;
  const description = articleDescription(article);
  const image = socialImage(editorialCovers[article.slug]?.src ?? article.heroImage);
  return { title: `${article.title} | জিয়ার দৃষ্টিতে`, description, authors: [{ name: article.author }], alternates: { canonical }, openGraph: { type: "article", url: canonical, title: article.title, description, ...(exactPublicationDate(article) ? { publishedTime: exactPublicationDate(article) } : {}), authors: [article.author], images: [{ url: image, alt: coverDescription(editorialCovers[article.slug]?.src??article.heroImage,editorialCovers[article.slug]?.alt,article.title) }] }, twitter: { card: "summary_large_image", title: article.title, description, images: [image] } };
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
  const sourceLink = articleSourceLink(article);
  const sourceUrl = sourceLink?.url;
  const structuredData = articleStructuredData(article, heroImage);
  const trail={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[
    {name:'প্রথম পাতা',item:'https://zeauddinahmed.com/'},{name:'আর্কাইভ',item:'https://zeauddinahmed.com/archive'},
    {name:article.title,item:structuredData.url}
  ].map((row,i)=>({'@type':'ListItem',position:i+1,...row}))};
  const alt=coverDescription(heroImage,cover?.alt,article.title);

  return <div className="site-shell">
    {/* React hoists this into head; the framework metadata serializer omits Open Graph section. */}
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredDataJson(trail)}} />
    <meta name="twitter:image:alt" content={alt}/>
    <meta property="og:locale" content="bn_BD"/>
    <meta property="og:site_name" content="জিয়ার দৃষ্টিতে"/>
    <meta property="article:section" content={article.section} />
    {legacyArticleSlugs[slug] && <meta httpEquiv="refresh" content={`0;url=/articles/${article.slug}`} />}
    <header className="site-header"><SiteBrand /></header><main id="main-content" tabIndex={-1}>
    <article className="article-page page-wrap">
      <nav className="article-breadcrumb" aria-label="লেখার অবস্থান"><Link data-return="" href="/archive">← আর্কাইভে ফিরুন</Link><span aria-hidden="true">/</span><span aria-current="page">{article.title}</span></nav>
      <div className="page-heading"><p className="eyebrow">{article.publication} · {article.publishedDateLabel}</p><h1>{article.title}</h1></div>
      <ReadingActions slug={article.slug} title={article.title} citation={article.author+'। “'+article.title+'”। '+article.publication+', '+article.publishedDateLabel+'। জিয়ার দৃষ্টিতে।'} />
      <div className="reading-context">
        <span>প্রায় {Math.ceil(article.body.flatMap(s=>s.paragraphs).join(' ').trim().split(/\s+/).length/175).toLocaleString('bn-BD')} মিনিটের পাঠ</span>
        {subjects[article.slug].topics.map(topic=><Link key={topic} href={'/explore?topic='+encodeURIComponent(topic)}>{topic}</Link>)}
      </div>
      <SeriesNav slug={article.slug} />
      <figure className="article-hero"><NativeImage src={heroImage} alt={coverDescription(heroImage,cover?.alt,article.title)} {...(cover?{width:cover.width,height:cover.height}:articleImages[heroImage])} /></figure>
      {article.archiveNote && <aside className="content-card" aria-label="সংরক্ষণ সম্পর্কিত তথ্য"><p>{article.archiveNote}</p></aside>}
      <ArticlePublicationHistory slug={article.slug} />
      <div className="content-columns"><div className="content-card article-body" id="story-start" tabIndex={-1}>
        {headings.length > 0 && <nav className="article-toc" aria-label="এই লেখার অংশসমূহ"><p className="eyebrow">লেখার অংশ</p><ol>{headings.map((section) => <li key={section.headingId}><a href={`#${section.headingId}`}>{section.heading}</a></li>)}</ol></nav>}
        {retiredIds(article.slug).map(id=><div key={id} id={id} className="retired-passage" role="note">এই অনুচ্ছেদটি বর্তমান সংস্করণে নেই। <a href="#story-start">লেখার শুরুতে ফিরুন</a></div>)}
        {sections.map((section, index) => <section key={index}>{section.heading && <h2 id={section.headingId}>{section.heading}</h2>}{section.paragraphs.map((paragraph,position) => <p key={position} id={paragraphId(article.slug,index,position)}>{paragraph}</p>)}</section>)}
        <SeriesStep slug={article.slug}/>
      </div><aside className="admin-card" aria-label="লেখাটির পরিচিতি"><details className="publication22"><summary>প্রকাশনার তথ্য</summary><dl><div><dt>প্রকাশনা</dt><dd>{article.publication}</dd></div><div><dt>লেখক</dt><dd>{article.author}</dd></div><div><dt>{article.publicationStatus === "unpublished" ? "পাণ্ডুলিপি প্রাপ্তির তারিখ" : "প্রকাশের তারিখ"}</dt><dd><time dateTime={article.publicationStatus === "unpublished" ? article.publishedAt : exactPublicationDate(article)}>{article.publishedDateLabel}</time></dd></div>{!article.hideOriginalSource && (sourceUrl || article.sourceEditions?.length) && <div><dt>মূল উৎস</dt><dd>{article.sourceEditions?.length ? <div className="source-editions">{article.sourceEditions.map(edition => <a key={edition.url} href={edition.url} lang={edition.language} target="_blank" rel="noreferrer noopener" aria-label={`${edition.language === "bn" ? "বাংলা সংস্করণ" : "English edition"}: ${edition.title}`}>{edition.language === "bn" ? "বাংলা সংস্করণ" : "English edition"}</a>)}</div> : sourceUrl && <a href={sourceUrl} target="_blank" rel="noreferrer noopener" aria-label={`${sourceLink?.label ?? "মূল পাতা"} খুলুন: ${article.title}`}>{sourceLink?.label} <span aria-hidden="true">↗</span></a>}</dd></div>}</dl></details></aside></div>
      <nav className="end14" aria-label="লেখার শেষে"><a href="#share14">লেখাটি শেয়ার করুন ↑</a><Link href="/archive" data-return="">আর্কাইভে ফিরুন →</Link></nav>
      <ReadingPath entities={['বাংলাদেশ ব্যাংক','বিশ্বব্যাংক','আইএমএফ','জাতিসংঘ','সুপ্রিম কোর্ট','ঢাকা বিশ্ববিদ্যালয়','নির্বাচন কমিশন','শেখ মুজিবুর রহমান','শেখ হাসিনা','খালেদা জিয়া','রবীন্দ্রনাথ ঠাকুর','কাজী নজরুল ইসলাম','মুহাম্মদ ইউনূস','ডোনাল্ড ট্রাম্প'].filter(name=>article.body.some(s=>s.paragraphs.some(p=>p.normalize().includes(name.normalize()))))} key={article.slug} slug={article.slug}
        choices={relatedChoices(article)}/>
      <nav className="article-neighbors" aria-label="লেখা পরিবর্তন"><div>{olderArticle && <><span className="eyebrow">আগের লেখা</span><Link href={`/articles/${olderArticle.slug}`}>← {olderArticle.title}</Link></>}</div><div>{newerArticle && <><span className="eyebrow">পরের লেখা</span><Link href={`/articles/${newerArticle.slug}`}>{newerArticle.title} →</Link></>}</div></nav>
    </article>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson(structuredData) }} />
    </main><footer className="site-footer"><span>জিয়ার দৃষ্টিতে</span><span><Link href="/policies">কপিরাইট ও যোগাযোগ</Link></span></footer>
  </div>;
}

function SeriesNav({slug}:{slug:string}) {
  const parts=series.find(group=>group.includes(slug));
  if(!parts) return null;
  return <nav className="series-line" aria-label="ধারাবাহিক লেখা">
    <strong>ধারাবাহিক লেখা</strong><span className="part24">এখন পড়ছেন {(parts.indexOf(slug)+1).toLocaleString("bn")} / {parts.length.toLocaleString("bn")}</span><SeriesProgress parts={parts} />
    {parts.map((part,i)=><Link key={part} href={'/articles/'+part} aria-current={part===slug?'page':undefined}>
      পর্ব {(i+1).toLocaleString('bn-BD')}
    </Link>)}
  </nav>;
}

function SeriesStep({slug}:{slug:string}){
 const parts=series.find(group=>group.includes(slug));
 if(!parts)return null;
 const i=parts.indexOf(slug);
 return <nav className="series-step" aria-label="অন্য পর্ব">
 {i>0&&<Link rel="prev" href={'/articles/'+parts[i-1]}>← আগের পর্ব ({i.toLocaleString('bn')})</Link>}
 {i+1<parts.length&&<Link rel="next" href={'/articles/'+parts[i+1]}>পরের পর্ব ({(i+2).toLocaleString('bn')}) →</Link>}
 </nav>;
}
