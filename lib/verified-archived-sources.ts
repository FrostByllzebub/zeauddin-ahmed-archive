import type {ArchiveArticle} from './articles';
import {brokenSourceUrls} from './brokenSourceUrls';
import verified from '../reports/catalog-quality-2026-12/verified-archived-source-links.json' with {type: 'json'};

const entries = new Map(verified.entries.map(entry => [entry.slug, entry]));
if (entries.size !== verified.entries.length) throw Error('Duplicate verified archived source');

export function applyVerifiedArchivedSource(article: ArchiveArticle): ArchiveArticle {
  const entry = entries.get(article.slug);
  if (!entry) return article;
  for (const field of ['title', 'author', 'publication', 'publishedAt', 'originalUrl'] as const) {
    if (article[field] !== entry.before[field]) throw Error('Archived source identity drift: ' + article.slug + '/' + field);
  }
  if ((article.displayOriginalUrl ?? '') !== entry.before.displayOriginalUrl ||
      (article.hideOriginalSource ?? false) !== entry.before.hideOriginalSource) {
    throw Error('Archived source presentation drift: ' + article.slug);
  }
  const expectedReplay = entry.evidence.archivedUrl.replace(/\/(\d{14})id_\//, '/$1/');
  if (!/^https:\/\/web\.archive\.org\/web\/\d{14}\//.test(expectedReplay) ||
      entry.after.displayOriginalUrl !== expectedReplay) throw Error('Unverified archive replay: ' + article.slug);
  if (Object.keys(entry.after).some(field => field !== 'originalUrl' && field !== 'displayOriginalUrl')) {
    throw Error('Protected archived source output field: ' + article.slug);
  }
  if (article.originalUrl && entry.after.originalUrl !== article.originalUrl) {
    throw Error('Archived source would replace an existing publisher URL: ' + article.slug);
  }
  return {...article, ...entry.after};
}

export function articleSourceLink(article: Pick<ArchiveArticle, 'originalUrl' | 'displayOriginalUrl' | 'hideOriginalSource'>) {
  if (article.hideOriginalSource) return undefined;
  if (!article.displayOriginalUrl && brokenSourceUrls.has(article.originalUrl)) return undefined;
  const url = article.displayOriginalUrl || article.originalUrl;
  if (!url) return undefined;
  if (url.startsWith('https://library.parliament.gov.bd:8081/news_file/')) {
    return {url, isArchived: false, label: 'গ্রন্থাগারে সংরক্ষিত কপি'};
  }
  const isArchived = url.startsWith('https://web.archive.org/web/');
  return {url, isArchived, label: isArchived ? 'সংরক্ষিত মূল পাতা' : 'মূল পাতা'};
}
