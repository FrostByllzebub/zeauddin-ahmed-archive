import {articles} from '../lib/articles.ts';
import {editions} from '../lib/editions.ts';
import {exactPublicationDate} from '../lib/publication-dates.ts';
import {subjects} from '../lib/topics.ts';
import {editorialCovers} from '../lib/editorialCovers.ts';
import fs from 'node:fs';
const works=articles.filter(a=>a.publicationStatus!=='unpublished');
const groups=['বাংলাদেশ','ভারত','পাকিস্তান','চীন','যুক্তরাষ্ট্র','মিয়ানমার','রাশিয়া','ইরান','জাপান','বাংলাদেশ ব্যাংক','জাতিসংঘ','বিশ্বব্যাংক','আইএমএফ','ঢাকা বিশ্ববিদ্যালয়','নির্বাচন কমিশন'];
const rows=works.flatMap(a=>editions(a).map(e=>[e.title,a.author,e.publication,exactPublicationDate(e)||'',e.publishedDateLabel,'https://zeauddinahmed.com/articles/'+a.slug]));
const csv=[['শিরোনাম','লেখক','প্রকাশনা','তারিখ','প্রকাশকাল','লিংক'],...rows].map(row=>row.map(x=>'"'+String(x??'').replace(/^([=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n');
fs.writeFileSync('public/bibliography.csv','\ufeff'+csv);
const verified=new Set(JSON.parse(fs.readFileSync('reports/catalog-quality-2026-12/ledger.json')).records.filter(r=>r.datesAndProvenance==='verified').map(r=>r.slug));
const stats=works.map(a=>{
 const text=a.body.flatMap(s=>s.paragraphs).join(' ').normalize();
 return {slug:a.slug,verified:verified.has(a.slug)&&!!exactPublicationDate(a),words:text.split(/\s+/).length,topics:subjects[a.slug]?.topics||[],mentions:groups.filter(t=>text.includes(t.normalize())),cover:(editorialCovers[a.slug]?.src||a.heroImage).endsWith('default.svg')?'default':'custom'};
});
fs.writeFileSync('lib/reading-stats.json',JSON.stringify(stats));
