import test from 'node:test';
import assert from 'node:assert/strict';
import {articleDescription,articleStructuredData,isRepresentativeArticleImage,structuredDataJson} from '../lib/article-seo';
import {articles} from '../lib/articles';
import {publicationArtifacts} from '../scripts/publication-artifacts';
import {normalizeSearchText} from '../lib/search-normalization';

test('Bengali descriptions retain complete graphemes and word boundaries',()=>{
 const text='বাংলাদেশের অর্থনীতি ও মানুষের প্রত্যাশা '.repeat(30).trim();
 const description=articleDescription({title:'শিরোনাম',body:[{paragraphs:[text]}]});
 assert(description.endsWith('…'));
 const prefix=description.slice(0,-1);
 assert(text.startsWith(prefix+' '));
 assert([...new Intl.Segmenter('bn',{granularity:'grapheme'}).segment(description)].length<=160);
 assert.equal(articleDescription({title:'শিরোনাম',body:[]}), 'শিরোনাম');
 for(const a of articles)assert(articleDescription(a).trim().length>0,a.slug);
});
test('Article schema distinguishes branded fallback images from representative images',()=>{
 for(const a of articles){
  const schema=articleStructuredData(a,a.heroImage);
  assert.equal(Object.hasOwn(schema,'image'),isRepresentativeArticleImage(a.heroImage),a.slug);
  if(a.publishedDateLabel.includes('অনির্দিষ্ট')||a.publicationStatus==='unpublished')assert(!Object.hasOwn(schema,'datePublished'),a.slug);
 }
 const robots=publicationArtifacts().get('public/robots.txt')!;
 assert(!robots.includes('Disallow: /admin'));
 assert(robots.includes('Disallow: /api/'));
});
test('sitemap does not mislabel historical publication dates as page updates',()=>{
 const xml=publicationArtifacts().get('public/sitemap.xml')!;
 assert(!xml.includes('<lastmod>'));
 for(const a of articles)assert(xml.includes('/articles/'+a.slug));
});
test('documented spelling variants are equivalent for retrieval',()=>{
 assert.equal(normalizeSearchText('টাঁকশালের'),normalizeSearchText('টাকশালের'));
 assert.equal(normalizeSearchText('কাওয়্যা'),normalizeSearchText('কাউয়া'));
 assert.notEqual(normalizeSearchText('কাক'),normalizeSearchText('কাউয়া'));
});

test('descriptions skip exact identity and import captions without changing prose',()=>{
 const article={title:'আমেরিকাকে তুষ্ট রাখা কঠিন',author:'জিয়াউদ্দীন আহমেদ',body:[{paragraphs:['প্রথম পর্ব','আজ রবিবার, ৫ ডিসেম্বর, ২০২১; দৈনিক সংবাদে আমার লেখা উপসম্পাদকীয়:','আমেরিকাকে তুষ্ট রাখা কঠিন','জিয়াউদ্দীন আহমেদ','মানবাধিকার নিয়ে আলোচনার প্রয়োজন আছে।']}]};
 const original=JSON.stringify(article);
 assert.equal(articleDescription(article),'মানবাধিকার নিয়ে আলোচনার প্রয়োজন আছে।');
 assert.equal(JSON.stringify(article),original);
 const descriptions=articles.map(articleDescription);
 assert.equal(new Set(descriptions).size,descriptions.length,'Canonical articles need distinct substantive descriptions');
});
test('structured data preserves literal text without allowing a closing script tag',()=>{
 const value={headline:'উদ্ধৃতি </script><script>কথা</script>'};
 const text=structuredDataJson(value);assert(!text.includes('<'));assert.deepEqual(JSON.parse(text),value);
});

test('Article metadata retains the verified publisher category without changing prose or dates',()=>{
 const article=articles.find(a=>a.slug==='2025-09-18-shongshode-anupatik-protinidhitto')!;
 const snapshot=structuredClone(article);
 assert.equal(article.section,'অন্যান্য');
 const schema=articleStructuredData(article,article.heroImage);
 assert.equal((schema as Record<string,unknown>).articleSection,'অন্যান্য');
 assert.equal(schema.datePublished,'2025-09-18');
 assert.deepEqual(article,snapshot);
 for(const a of articles){
  assert(a.section.trim(),a.slug);
  assert.equal((articleStructuredData(a,a.heroImage) as Record<string,unknown>).articleSection,a.section,a.slug);
 }
});
