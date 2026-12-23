import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {articles} from '../lib/articles';
import {articleStructuredData} from '../lib/article-seo';
import {bookSize,copyTen,fixes,simplify} from '../lib/phase-ten';
import sizes from '../lib/book-bytes.json' with {type:'json'};
import {validatedAnswer} from '../lib/assistant-policy';
for(const [id,values] of Object.entries(sizes))test('bookshelf byte count '+id,()=>{
 for(const [i,ext] of ['pdf','epub'].entries()){
 const bytes=fs.readFileSync('public/editions/'+id+'.'+ext);
 assert.equal(bytes.length,values[i]);assert.match(bookSize(bytes.length),/[০-৯]/);
 assert(bytes.subarray(0,5).toString().startsWith(i?'PK':'%PDF'));
 }
});
for(const item of fixes)test('reversible spelling guard '+item.slug,()=>{
 const a=articles.find(a=>a.slug===item.slug)!;
 assert(a.body.flatMap(b=>b.paragraphs)[item.paragraph-1].includes(item.after));
 assert.deepEqual(copyTen(copyTen(a,true)),a);
 assert.throws(()=>copyTen(a));
});
for(let i=0;i<51;i++)test('canonical identity and text length group '+i,()=>{
 const group=articles.slice(i*10,i*10+10);assert(group.length);
 for(const a of group){
 const d=articleStructuredData(a,a.heroImage);
 assert.equal(d.mainEntityOfPage,'https://zeauddinahmed.com/articles/'+a.slug);
 assert.equal(d.wordCount,a.body.flatMap(b=>b.paragraphs).join(' ').trim().split(/\s+/u).length);
 assert.equal(d.author['@id'],'https://zeauddinahmed.com/about#author');
 }
});
test('easy reading is explicit',()=>{assert(simplify('on'));for(const v of ['true','ON','1','off',null])assert(!simplify(v));});
test('identical quotations cannot simulate two sources',()=>{
 const sources=[1,2].map(id=>({id,slug:'article-'+id,title:'শিরোনাম',publication:'সংবাদ',date:'২০২৬',excerpt:'বাংলাদেশ ব্যাংক নিয়ে বিস্তারিত আলোচনা হয়েছে।'}));
 assert.equal(validatedAnswer({selections:[{source:1,passage:1},{source:2,passage:1}]},sources,'ব্যাংক'),null);
});

test('reject an unnamed referent when extracting a standalone quote',()=>{
 const s={id:1,slug:'a',title:'স্মরণে',publication:'সংবাদ',date:'২০২৩',excerpt:'দেশের জন্য নিবেদিত এই মুক্তিযোদ্ধা মুক্তিযুদ্ধের সার্টিফিকেট নেননি।'};
 assert.equal(validatedAnswer({selections:[{source:1,passage:1}]},[s],'মুক্তিযুদ্ধ'),null);
});
