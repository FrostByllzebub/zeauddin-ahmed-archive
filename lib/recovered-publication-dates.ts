import inflationDateEvidence from "../reports/catalog-quality-2026-12/owner-edition-confirmation-178.json" with {type: "json"};
import quotaDateEvidence from "../reports/catalog-quality-2026-12/owner-date-confirmation-177.json" with {type: "json"};
import type {ArchiveArticle} from './articles';
import evidence from '../reports/catalog-quality-2026-12/archived-publisher-verification-050.json' with {type: 'json'};
import fatwaEvidence from '../reports/catalog-quality-2026-12/archived-publisher-verification-051.json' with {type: 'json'};
import executionEvidence from '../reports/catalog-quality-2026-12/archived-publisher-verification-052.json' with {type: 'json'};
import capitolEvidence from '../reports/catalog-quality-2026-12/archived-publisher-verification-084.json' with {type: 'json'};
import confirmedEditions from '../reports/catalog-quality-2026-12/owner-edition-confirmation-223.json' with {type: 'json'};
import bhontaEdition from '../reports/catalog-quality-2026-12/owner-edition-confirmation-261.json' with {type: 'json'};

const recoveries = [
  {slug: '2018-01-01-kmiuniti-pulishing', title: 'কমিউনিটি পুলিশিং', date: '2018-01-21', label: '২১ জানুয়ারি ২০১৮', sourceDay: '২১ জানুয়ারী ২০১৮', paragraph: 14, manuscript: 'ঢাকা, রবিবার, ২১ জানুয়ারী ২০১৮', evidence},
  {slug: '2018-01-01-ftoyabajir-yupkashthe-bli', title: 'ফতোয়াবাজির যূপকাষ্ঠে বলি', date: '2018-01-07', label: '৭ জানুয়ারি ২০১৮', sourceDay: '০৭ জানুয়ারী ২০১৮', paragraph: 0, manuscript: 'আজ (রবিবার, ০৭ জানুয়ারী ২০১৮) দৈনিক সংবাদের উপসম্পাদকীয় বিভাগে প্রকাশিত আমার কলাম।', evidence: fatwaEvidence},
  {slug: '2018-01-01-shirchchhede-jllader-abhab', title: 'শিরচ্ছেদে জল্লাদের অভাব', date: '2018-01-28', label: '২৮ জানুয়ারি ২০১৮', sourceDay: '২৮ জানুয়ারী ২০১৮', paragraph: 17, manuscript: 'ঢাকা, রবিবার, ২৮ জানুয়ারী ২০১৮', evidence: executionEvidence},
];

// Preserve the frozen manuscript and stable URL. The article-visible publisher
// day agrees with the supplied manuscript; capture time is not a date.
export function applyRecoveredPublicationDate(article: ArchiveArticle): ArchiveArticle {
  const edition = [...confirmedEditions.articles, ...bhontaEdition.articles].find(entry => entry.slug === article.slug);
  if (edition) {
    for (const field of ['title', 'author', 'publication', 'publishedAt', 'publishedDateLabel', 'originalUrl'] as const) {
      if (article[field] !== edition.before[field]) throw Error('Owner-confirmed edition source drift: ' + article.slug + '/' + field);
    }
    if (article.printedPublishedAt !== undefined) throw Error('Owner-confirmed edition source drift: ' + article.slug + '/printedPublishedAt');
    if (!edition.answer || edition.evidence.publisherDate !== edition.onlineDate ||
        edition.printedDate !== edition.before.publishedAt || edition.onlineDate >= edition.printedDate) {
      throw Error('Owner-confirmed edition evidence drift: ' + article.slug);
    }
    return {...article, publishedAt: edition.onlineDate, publishedDateLabel: edition.onlineLabel, printedPublishedAt: edition.printedDate};
  }
  if (article.slug === '2023-08-04-chapano-takay-mulyosphiti') {
    if (article.title !== 'ছাপানো টাকায় মূল্যস্ফীতি' || article.author !== 'জিয়াউদ্দীন আহমেদ' ||
        article.publication !== 'দৈনিক বাংলা' || article.publishedAt !== '2023-08-04' ||
        article.publishedDateLabel !== '৪ আগস্ট ২০২৩' || article.printedPublishedAt !== undefined ||
        article.originalUrl !== 'https://www.dainikbangla.com.bd/opinion/27680/1690862305') {
      throw Error('Owner-confirmed date source drift: ' + article.slug);
    }
    if (inflationDateEvidence.ownerConfirmation.onlineDate !== '2023-07-31' ||
        inflationDateEvidence.ownerConfirmation.primaryPublication !== 'সংবাদ' ||
        inflationDateEvidence.ownerConfirmation.secondaryOnlineDate !== '2023-08-01') {
      throw Error('Owner-confirmed date evidence drift: ' + article.slug);
    }
    return {...article, publication: 'সংবাদ', publishedAt: '2023-07-31', publishedDateLabel: '৩১ জুলাই ২০২৩', originalUrl: ''};
  }
  if (article.slug === '2024-07-27-kota-niye-supreme-court-er-ray') {
    if (article.title !== 'কোটা নিয়ে সুপ্রিম কোর্টের রায়' ||
        article.author !== 'জিয়াউদ্দীন আহমেদ' || article.publication !== 'সংবাদ' ||
        article.publishedAt !== '2024-07-27' || article.publishedDateLabel !== '২৭ জুলাই ২০২৪' ||
        article.printedPublishedAt !== undefined) throw Error('Owner-confirmed date source drift: ' + article.slug);
    if (quotaDateEvidence.ownerConfirmation.onlineDate !== '2024-07-27' ||
        quotaDateEvidence.ownerConfirmation.printedDate !== '2024-07-28' ||
        quotaDateEvidence.ownerConfirmation.answer !== 'Yes') throw Error('Owner-confirmed date evidence drift: ' + article.slug);
    return {...article, printedPublishedAt: '2024-07-28'};
  }
  if (article.slug === '2021-01-17-capitol-hile-hamla-markin-gonotantrer-sankat') {
    if (article.title !== 'ক্যাপিটল হিলে হামলা: মার্কিন গণতন্ত্রের সংকট' ||
        article.author !== 'জিয়াউদ্দীন আহমেদ' || article.publication !== 'সংবাদ' ||
        article.publishedAt !== '2021-01-17' || article.publishedDateLabel !== '১৭ জানুয়ারি ২০২১' ||
        article.printedPublishedAt !== undefined) throw Error('Owner-confirmed date source drift: ' + article.slug);
    if (capitolEvidence.ownerDateConfirmation.onlineDate !== '2021-01-16' ||
        capitolEvidence.ownerDateConfirmation.printedDate !== '2021-01-17' ||
        !capitolEvidence.publisherDateLabel.includes('শনিবার, ১৬ জানুয়ারী ২০২১') ||
        article.body[0]?.paragraphs[0] !== 'আজ রবিবার, ১৭ জানুয়ারি, ২০২১; দৈনিক সংবাদে আমার লেখা উপসম্পাদকীয়:') {
      throw Error('Owner-confirmed date evidence drift: ' + article.slug);
    }
    return {...article, publishedAt: '2021-01-16', publishedDateLabel: '১৬ জানুয়ারি ২০২১', printedPublishedAt: '2021-01-17'};
  }
  const recovery = recoveries.find(entry => entry.slug === article.slug);
  if (!recovery) return article;
  if (article.title !== recovery.title || article.author !== 'জিয়াউদ্দীন আহমেদ' ||
      article.publication !== 'সংবাদ' || article.publishedAt !== '2018-01-01' ||
      article.publishedDateLabel !== '২০১৮ (তারিখ অনির্দিষ্ট)') {
    throw Error('Recovered publication date source drift: ' + article.slug);
  }
  if (recovery.evidence.slug !== article.slug || recovery.evidence.publicationDate !== recovery.date ||
      !recovery.evidence.publisherDateLabel.includes(recovery.sourceDay) ||
      article.body.flatMap(section => section.paragraphs)[recovery.paragraph] !== recovery.manuscript) {
    throw Error('Recovered publication date evidence drift: ' + article.slug);
  }
  return {...article, publishedAt: recovery.date, publishedDateLabel: recovery.label};
}
