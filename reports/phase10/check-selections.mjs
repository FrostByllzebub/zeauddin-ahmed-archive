import fs from 'node:fs';
import {articles} from '../../lib/articles.ts';
import {retrieveSources} from '../../server/archive-assistant.ts';
import {evidenceOptions,validatedAnswer} from '../../lib/assistant-policy.ts';
import {checkAnswer} from './check-answer.mjs';
import {paragraphId} from '../../lib/paragraph-links.ts';
import assert from 'node:assert/strict';
const catalog=new Map(articles.map(a=>[a.slug,a]));
let queries=0,single=0,pairs=0,rejected=0,empty=0,sourceCount=0;
const issues=[],unavailable=[],anchors=new Set();
for(const phase of [6,7,8])for(const {id,question,kind,relevant} of JSON.parse(fs.readFileSync('reports/phase'+phase+'/questions.json'))){
 if(kind!=='positive')continue;
 const {sources}=retrieveSources(question);queries++;
 assert(sources.some(s=>relevant.includes(s.slug)),id);
 const choices=[];
 for(const s of sources){
  sourceCount++;
  const a=catalog.get(s.slug);
  assert(a.rightsStatus==='full_text_permitted'&&a.publicationStatus!=='unpublished');
  const exact=a.body.some((sec,i)=>sec.paragraphs.some((p,j)=>paragraphId(s.slug,i,j)===s.anchor&&p.includes(s.excerpt)));
  if(!exact)issues.push({id,slug:s.slug,anchor:s.anchor,problem:'anchor'});
  anchors.add(s.slug+'#'+s.anchor);
  for(const [i] of evidenceOptions(s).entries())choices.push({source:s.id,passage:i+1});
 }
 let accepted=0;
 for(const first of choices)for(const second of [null,...choices]){
  if(first===second)continue;
  const selections=second?[first,second]:[first];
  const answer=validatedAnswer({selections},sources,question);
  if(!answer){rejected++;continue}
  if(second)pairs++;else single++;
  if(!checkAnswer({answer,sources},catalog).support)issues.push({id,selections,problem:'unsupported'});
  accepted++;
 }
 if(!accepted){empty++;unavailable.push(id)}
}
const report={scope:'Offline candidate combinations only. No inference, no editorial verdicts.',queries,single,pairs,sourceCount,uniqueAnchors:anchors.size,rejected,empty,unavailable,issues};
console.log(JSON.stringify(report,null,2));
assert.equal(issues.length,0,'Inspect citation support and paragraph links above');
