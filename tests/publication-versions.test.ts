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

test('author-announced editions disclose their evidence and never create empty publisher links', () => {
  for(const [slug,publication,date] of [
    ['2023-03-09-imf-er-rin-o-shart','সংবাদ','2023-02-25'],
    ['2023-08-04-chapano-takay-mulyosphiti','সাম্প্রতিক দেশকাল','2023-08-04'],
  ]){
    const e=getRepublications(slug).find(e=>e.publication===publication)!;
    assert.equal(e.originalUrl,'');
    assert.equal(e.publishedAt,date);
    assert.equal(e.evidenceStatus,'author_announcement');
    assert(e.evidenceUrl?.startsWith('https://www.facebook.com/zeauddinahmed.bitu/posts/'));
    assert(e.note?.includes('স্বতন্ত্রভাবে যাচাই করা হয়নি'));
  }
  assert.equal(articles.find(a=>a.slug==='2023-03-09-imf-er-rin-o-shart')!.publishedAt,'2023-03-09');
  assert.equal(articles.find(a=>a.slug==='2023-08-04-chapano-takay-mulyosphiti')!.publishedAt,'2023-07-31');
  assert.equal(articles.length,506);
});
