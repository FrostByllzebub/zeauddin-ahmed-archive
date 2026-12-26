import {articles} from '../lib/articles.ts';
import {relatedChoices} from '../lib/related-articles.ts';
import {readingPicks} from '../lib/reading-picks.ts';
import fs from 'node:fs';
const groups=JSON.parse(fs.readFileSync('scripts/discovery17.json','utf8'));
const checked=new Set();
let hits=0, count=0;
for(const group of groups)for(const slug of group){
 const current=articles.find(a=>a.slug===slug);
 if(!current||checked.has(slug))throw Error('Missing or repeated benchmark article '+slug);
 checked.add(slug);
 const picks=readingPicks(relatedChoices(current),[]);
 count++;
 if(picks.some(a=>group.includes(a.slug)))hits++;
 else console.log(current.title,'=>',picks.map(a=>a.title).join(' | '));
}
console.log({hits,count,percent:100*hits/count});
if(count<100||hits/count<.95)throw Error('Recommendation benchmark below threshold');
