import type {ArchiveArticle} from './articles';

// A recovered primary source is an addition to the frozen intake, not a rewrite.
// Evidence: reports/catalog-quality-2026-12/recovered-publisher-verification-015.json.
const recovered = {
  slug: '2026-10-04-mrityu-niye-ullasher-amanobik-shongskriti',
  title: 'মৃত্যু নিয়ে উল্লাসের অমানবিক সংস্কৃতি',
  publication: 'সংবাদ',
  publishedAt: '2026-10-04',
  originalUrl: 'https://sangbad.net/news/19510/',
};

export function applyRecoveredPublisherSource(article: ArchiveArticle): ArchiveArticle {
  if (article.slug !== recovered.slug) return article;
  for (const field of ['title', 'publication', 'publishedAt'] as const) {
    if (article[field] !== recovered[field]) throw Error('Recovered publisher source drift: ' + article.slug + '/' + field);
  }
  if (article.originalUrl !== '') throw Error('Recovered publisher source would replace an existing URL: ' + article.slug);
  return {...article, originalUrl: recovered.originalUrl};
}
