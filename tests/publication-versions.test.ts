import test from 'node:test';
import assert from 'node:assert/strict';
import { getRepublications } from '../lib/publication-history';
import { articles } from '../lib/articles';

test('revised English edition is linked without replacing the Bengali work or date', () => {
  const slug='2018-07-01-hyakarder-rajtb';
  const article=articles.find(a=>a.slug===slug)!;
  assert.equal(article.title,'হ্যাকারদের রাজত্ব');
  assert.equal(article.publishedAt,'2018-07-01');
  const edition=getRepublications(slug).find(e=>e.publication==='The Asian Age')!;
  assert.equal(edition.relationship,'revised_english');
  assert.equal(edition.publishedAt,'2022-02-16');
  assert.equal(edition.evidenceStatus,'publisher_verified');
  assert.equal(edition.originalUrl,'https://dailyasianage.com/news/281912/world-of-hackers');
});

test('author-announced editions retain internal evidence without inventing publisher URLs', () => {
  for(const [slug,publication,date] of [
    ['2023-08-04-chapano-takay-mulyosphiti','সাম্প্রতিক দেশকাল','2023-08-04'],
  ]){
    const e=getRepublications(slug).find(e=>e.publication===publication)!;
    assert.equal(e.originalUrl,'');
    assert.equal(e.publishedAt,date);
    assert.equal(e.evidenceStatus,'author_announcement');
    assert(e.evidenceUrl?.startsWith('https://www.facebook.com/zeauddinahmed.bitu/posts/'));
    assert(e.note?.includes('স্বতন্ত্রভাবে যাচাই করা হয়নি'));
  }
  assert.equal(articles.find(a=>a.slug==='2023-03-09-imf-er-rin-o-shart')!.publishedAt,'2023-02-25');
  assert.equal(articles.find(a=>a.slug==='2023-08-04-chapano-takay-mulyosphiti')!.publishedAt,'2023-07-31');
  assert.equal(articles.length,506);
});

test('earliest confirmed publication wins while later publisher captures and print dates remain distinct', () => {
  const imf = articles.find(a=>a.slug==='2023-03-09-imf-er-rin-o-shart')!;
  assert.equal(imf.publication,'সংবাদ');
  assert.equal(imf.printedPublishedAt,'2023-02-26');
  assert.equal(imf.originalUrl,'');
  const edition=getRepublications(imf.slug);
  assert.equal(edition.length,1);
  assert.equal(edition[0].publication,'সাম্প্রতিক দেশকাল');
  assert.equal(edition[0].publishedAt,'2023-03-09');
  assert.equal(edition[0].originalUrl,'https://www.shampratikdeshkal.com/opinion/105683');
  for(const slug of [imf.slug,'2023-08-04-chapano-takay-mulyosphiti']) {
    const article=articles.find(a=>a.slug===slug)!;
    assert.equal(article.publication,'সংবাদ');
    assert(getRepublications(slug).every(e=>e.publishedAt>article.publishedAt));
  }
});
