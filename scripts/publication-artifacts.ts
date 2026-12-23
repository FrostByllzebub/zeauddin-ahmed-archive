import {editionText} from '../lib/editions';
import { retiredSitePaths } from "../lib/site-redirects";
import { createHash } from 'node:crypto';
import { articles } from '../lib/articles';
import { legacyArticleSlugs } from '../lib/articleRedirects';
import { searchTokens } from '../lib/search-normalization';
import { signalsFromTokens } from '../lib/search-signals';
import { siteOrigin, sitePages } from '../lib/site-pages';
import type { SearchShard } from '../lib/archive-search';
import { imageDimensions } from './image-dimensions';
import { editorialCovers } from '../lib/editorialCovers';
import { exactPublicationDate } from '../lib/publication-dates';

export function publicationArtifacts() {
  const output = new Map<string, string>();
  const metadata = articles.map(({ slug, title, publication, publishedAt, publishedDateLabel }) => ({ slug, title, publication, publishedAt, publishedDateLabel }));
  output.set('lib/archiveMetadata.ts', `export const archiveMetadata = ${JSON.stringify(metadata, null, 2)} as const;\n`);
  const dimensions = Object.fromEntries([...new Set([...articles.map(article => article.heroImage), ...Object.values(editorialCovers).map(cover => cover.src)])]
    .sort().map(image => [image, imageDimensions('public' + image)]));
  output.set('lib/articleImages.ts', `export const articleImages: Record<string, { width: number; height: number }> = ${JSON.stringify(dimensions, null, 2)};\n`);
  const shards = new Map<string, SearchShard>();
  for (const article of articles) {
    const year = article.publishedAt.slice(0, 4);
    const shard = shards.get(year) ?? { records: [], postings: Object.create(null) as Record<string, number[]> };
    const index = shard.records.length;
    const body = article.body.flatMap(section => [section.heading ?? '', ...section.paragraphs]).join(' ');
    const tokens=searchTokens(body);
    shard.records.push({ slug: article.slug, title: article.title, publication: article.publication, publishedAt: article.publishedAt,
      publishedDateLabel: article.publishedDateLabel, excerpt: body.replace(/\s+/g, ' ').trim().slice(0, 260), signals:signalsFromTokens(tokens) });
    for (const term of new Set([...searchTokens([article.title, article.author, article.publication, editionText(article.slug)].join(' ')),...tokens])) {
      (shard.postings[term] ??= []).push(index);
    }
    shards.set(year, shard);
  }
  const revisions: Record<string, string> = {};
  for (const [year, shard] of shards) {
    const json = JSON.stringify(shard);
    revisions[year] = createHash('sha256').update(json).digest('hex').slice(0, 16);
    output.set(`public/search-shards/${year}.json`, json + '\n');
  }
  output.set('public/search-manifest.json', JSON.stringify({ format: 3, strategy: 'prefix-token-postings',
    years: [...shards.keys()].sort().reverse(), revisions, records: articles.length }) + '\n');
  const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
  const feedArticles = [...articles].filter(a => a.publicationStatus !== 'unpublished').sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt)).slice(0,50);
  output.set('public/feed.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>জিয়ার দৃষ্টিতে</title><link>'+siteOrigin+'</link><description>জিয়াউদ্দীন আহমেদের কলাম ও প্রবন্ধ</description><language>bn</language>'+feedArticles.map(a=>'<item><title>'+escape(a.title)+'</title><link>'+siteOrigin+'/articles/'+a.slug+'</link><guid isPermaLink="true">'+siteOrigin+'/articles/'+a.slug+'</guid>'+(exactPublicationDate(a)?'<pubDate>'+new Date(a.publishedAt+'T00:00:00+06:00').toUTCString()+'</pubDate>':'')+'<description>'+escape(a.body.flatMap(s=>s.paragraphs).join(' ').slice(0,400))+'</description></item>').join('')+'</channel></rss>\n');
  output.set('public/catalog-version.json', JSON.stringify({count:articles.length, revision:createHash('sha256').update(JSON.stringify(articles)).digest('hex'), slugs:articles.map(a=>a.slug)})+'\n');
  const urls: Array<{ path: string; lastmod?: string }> = [...sitePages.map(page => ({ path: page.path })),
    // Historical newspaper publication dates do not establish when our web page
    // was last significantly updated. Omit optional lastmod until tracked.
    ...articles.map(article => ({ path: `/articles/${article.slug}` }))];
  output.set('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(({ path, lastmod }) => `  <url><loc>${escape(siteOrigin + path)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
  // The public admin shell carries noindex; crawlers must see that directive.
  // Private data remains protected by server authorization, independently.
  output.set('public/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${siteOrigin}/sitemap.xml\n`);
  output.set('public/_redirects', [...retiredSitePaths.map(route => `${route} /archive 301`), ...Object.entries(legacyArticleSlugs).map(([legacy, canonical]) => `/articles/${legacy} /articles/${canonical} 301`)].join('\n') + '\n');
  return output;
}
