import test from 'node:test';
import assert from 'node:assert/strict';
import {subjects,topicNames,topicSlugs} from '../lib/topics';
import {matchesTheme,nearby,themes} from '../lib/themes19';
import {articles} from '../lib/articles';
import {articleStructuredData,articleDescription} from '../lib/article-seo';
import {label} from '../lib/discovery-rules';
import {evidenceOptions} from '../lib/assistant-policy';

test('canonical author and topic coverage across the archive',()=>{
 const routes=new Set(),descriptions=new Set();
 for(const a of articles){
  const data=articleStructuredData(a,a.heroImage);
  assert.equal(data.author['@id'],'https://zeauddinahmed.com/about#author');
  assert.ok(data.about?.length&&data.keywords?.length);
  for(const t of subjects[a.slug].topics)assert.ok(themes[t]&&topicSlugs(t).includes(a.slug));
  assert(!routes.has(data.url));routes.add(data.url);
  const text=articleDescription(a).normalize();
  assert(!descriptions.has(text));descriptions.add(text);
 }
 assert.equal(routes.size,articles.length);
});
for(const topic of topicNames)test('active topic filters '+topic,()=>{
 const [intro,...terms]=themes[topic];
 assert.ok(intro.length>15);
 const rows=articles.filter(a=>a.publicationStatus!=='unpublished'&&topicSlugs(topic).includes(a.slug));
 assert.ok(terms.some(t=>rows.some(a=>matchesTheme(a.slug,a.title,t))));
 assert.ok(nearby(topic).every(n=>n.name!==topic&&n.count>0));
});
test('candidate reasons distinguish an alternate edition, typo and new text',()=>{
 const work={slug:'a',title:'ব্যাংকিং খাতের খেলাপি ঋণ নিয়ে আলোচনা',body:'',alternates:['A column on financial reform']};
 assert.deepEqual(label(work.alternates[0],'',[work]).matches[0].reasons,['edition-title']);
 assert.deepEqual(label(work.title+'য়','',[work]).matches[0].reasons,['similar-title']);
 assert.equal(label('অন্য প্রসঙ্গ','',[work]).kind,'candidate');
 assert.equal(label('','',[work]).matches.length,0);
});
test('reject ambiguous fragments while keeping the next standalone sentence',()=>{
 const excerpt='এ কারণে তিনি চলে গিয়েছিলেন। ব্যাংকের ঋণ নিয়ে লেখকের বক্তব্য এখানে তুলে ধরা হলো।';
 assert.deepEqual(evidenceOptions({excerpt}),[excerpt.split('। ')[1]]);
});
