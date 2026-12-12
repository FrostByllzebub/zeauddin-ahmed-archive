import type {ArchiveArticle} from './articles';
import evidence from '../reports/catalog-quality-2026-12/archived-publisher-verification-050.json' with {type: 'json'};

// Preserve the frozen manuscript and stable URL. The article-visible publisher
// day agrees with the supplied manuscript footer; capture time is not a date.
export function applyRecoveredPublicationDate(article: ArchiveArticle): ArchiveArticle {
  if (article.slug !== '2018-01-01-kmiuniti-pulishing') return article;
  if (article.title !== 'কমিউনিটি পুলিশিং' || article.author !== 'জিয়াউদ্দীন আহমেদ' ||
      article.publication !== 'সংবাদ' || article.publishedAt !== '2018-01-01' ||
      article.publishedDateLabel !== '২০১৮ (তারিখ অনির্দিষ্ট)') {
    throw Error('Recovered publication date source drift: ' + article.slug);
  }
  if (evidence.slug !== article.slug || evidence.publicationDate !== '2018-01-21' ||
      !evidence.publisherDateLabel.includes('২১ জানুয়ারী ২০১৮') ||
      article.body.at(-1)?.paragraphs.at(-1) !== 'ঢাকা, রবিবার, ২১ জানুয়ারী ২০১৮') {
    throw Error('Recovered publication date evidence drift: ' + article.slug);
  }
  return {...article, publishedAt: '2018-01-21', publishedDateLabel: '২১ জানুয়ারি ২০১৮'};
}
