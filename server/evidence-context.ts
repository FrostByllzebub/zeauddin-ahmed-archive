import {evidenceLines,evidenceSpans} from './evidence-spans';
import {evidenceOptions, type AssistantSource} from '../lib/assistant-policy';
import {normalizeSearchText, searchTokens} from '../lib/search-normalization';
import {passageSentences} from '../lib/search-excerpt';

// Run after article ranking. Context must come from one uninterrupted span of
// one paragraph. A model may select the whole passage or leave it out.
type Choice = Pick<AssistantSource,'excerpt'|'quoteMode'>;
const unresolved = /^(?:কিন্তু এবার|এই (?:দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ|\d+)টি |তার |তাঁর |তাকে |তাঁকে )/u;
const questionList = /(?:^| )কেন .+ কেন /u;
const claim = /(?:দাবি (?:হচ্ছে|কর|ছিল)|অভিযোগ|আখ্যায়িত)/u;
const correction = /^(?:তবে |অথচ |কিন্তু |প্রকৃতপক্ষে |বাস্তবে |আসলে |ইচ্ছাকৃতভাবে )|(?:সাফ কথা|পূর্বশর্ত)/u;
const conditional = /(?:^| )(?:যদি|হলে|সম্ভাবনা|আশঙ্কা|হয়তো)(?: |$)/u;
const obstacle = /(?:^| )(?:প্রতিবন্ধক|অন্তরায়|বাধা|পূর্বশর্ত|শর্ত)/u;
const responsibility = /(?:^| )(?:দোষারোপ|দায়ী|দোষী|দায় চাপা)/u;

// A title or epithet may be explained several sentences after a name. A
// repeated two-word expression is a cue for nearby context, not a name lookup.
function repeatsSubject(lead:string, line:string){
 const words=line.split(' ');
 return words.some((word,i)=>word.length>=4&&words[i+1]?.length>=4&&lead.includes(word+' '+words[i+1]));
}

// For a broad question about an event, distinguish a dated lead from a
// historical aside or a later personal recollection. Never splice paragraphs.
function eventLead(lead:string, excerpt:string, terms:string[], question:string):Choice|undefined {
 if(/\d{4}/u.test(normalizeSearchText(question)))return;
 const aside=normalizeSearchText(excerpt);
 const years=aside.match(/\b\d{4}\b/g)?.map(Number)??[];
 const lines=evidenceLines(lead).slice(0,5);
 const opening=normalizeSearchText(lines[0]);
 const date=Number(opening.match(/\b\d{4}\b/)?.[0]);
 if(!date)return;
 const history=years.length>=2&&years.every(y=>y<date)&&/পর্যন্ত|থেকে/u.test(aside);
 const memory=/চোখে ভাস|মনে হলো|ভুলতে পার/u.test(aside)&&/দুর্ঘটনা|বিধ্বস্ত|বিস্ফোরণ|অগ্নিকাণ্ড/u.test(lead);
 if(!history&&!memory)return;
 let text='';
 for(const line of lines){
  text+=line;
  const words=searchTokens(text);
  const matches=terms.filter(term=>words.some(word=>word.startsWith(term)));
  if(history?matches.length!==terms.length:!matches.length||!/নিহত|মৃত্যু|প্রাণ হার/u.test(text))continue;
  const choice:Choice={excerpt:text.trim(),quoteMode:'together'};
  if(evidenceOptions(choice).length&&!unresolved.test(opening))return choice;
  break;
 }
}

export function contextualPassage(spans:string[], excerpt:string, query:string, question:string):Choice {
 const original={excerpt};
 const link:Choice={excerpt,quoteMode:'link'};
 const span=spans.find(text=>text.includes(excerpt));
 if(!span||!query)return original;
 const terms=searchTokens(query);
 const explanatory=/সম্পর্কে|বলতে কী বোঝ/u.test(question);
 const hasTerm=(line:string)=>searchTokens(line).some(w=>terms.some(t=>w.startsWith(t)));
 const intro=explanatory&&terms.length>1&&passageSentences(spans[0])[0];
 if(intro){
  const lead=span!==spans[0]&&eventLead(spans[0],excerpt,terms,question);
  if(lead)return lead;
  const opening=normalizeSearchText(intro);
  if(opening.includes(query)&&/(?:মেয়র|মন্ত্রী|সভাপতি|সাংবাদিক|কবি|লেখক|অধ্যাপক|বিচারপতি) /u.test(opening)
    &&/(?:ইন্তেকাল|মৃত্যু|জন্মগ্রহণ|মারা গে)/u.test(opening)&&evidenceOptions({excerpt:intro}).length)return {excerpt:intro};
 }
 // Preserve short intervening sentences and the source's original whitespace.
 const lines=evidenceLines(span);
 const normalized=lines.map(normalizeSearchText);
 const start=span.indexOf(excerpt);
 let offset=0;
 const first=lines.findIndex(line=>(offset+=line.length)>start);
 if(first<0)return original;
 const last=lines[first].includes(excerpt)?first:first+1;
 const block=(from:number,to:number):Choice=>{
  if(from<0||to>=lines.length)return link;
  const text=lines.slice(from,to+1).join('').trim();
  const choice:Choice={excerpt:text,quoteMode:'together'};
  if(!hasTerm(text)||unresolved.test(normalized[from])||!evidenceOptions(choice).length)return link;
  return choice;
 };
 for(let i=first;i<=Math.min(last,lines.length-1);i++){
  const line=normalized[i],prev=normalized[i-1]||'',next=normalized[i+1]||'';
  if(!hasTerm(line))continue;
  // Political questions about commodities can score a price list highly.
  // Prefer a contiguous account of the policy and its stated economic effect.
  if(terms.includes('রাজনীতি')&&/(?:দর|দাম|মূল্য)/u.test(line)){
   const policy=normalized.findIndex(s=>/নিষেধাজ্ঞা|অবরোধ|বাণিজ্যযুদ্ধ/u.test(s));
   if(policy>=0&&policy<i){
    const effect=normalized.findIndex((s,j)=>j>policy&&j<=policy+2&&hasTerm(s)&&/দর|দাম|মূল্য/u.test(s));
    if(effect>=0)return block(policy,effect);
   }
  }
  // Look for a direct description naming all the requested subjects before
  // falling back to the explanation immediately after a list of questions.
  if(questionList.test(line)){
   const direct=spans.flatMap(s=>passageSentences(s)).find(sentence=>{
    const words=searchTokens(sentence);
    return /অবস্থিত|বোঝায়|নামে পরিচিত|বলা হয়/u.test(words.join(' '))
     &&terms.every(t=>words.some(w=>w.startsWith(t)))&&!questionList.test(words.join(' '))
     &&evidenceOptions({excerpt:sentence,quoteMode:'together'}).length>0;
   });
   if(direct)return {excerpt:direct,quoteMode:'together'};
   return next&&hasTerm(next)&&!questionList.test(next)?block(i+1,i+1):link;
  }
  // Include competing proposals when the writer explicitly compares a new position.
  if(explanatory&&/বলেছেন|বলেছে|প্রস্তাব/u.test(line)&&/^এমন .*আগে /u.test(next)){
   return block(/বলেছেন|বলেছে|দাবি/u.test(prev)?i-1:i,i+1);
  }
  if(claim.test(line)){
   if(correction.test(next))return block(i,i+1+Number(/^(?:তবে |কিন্তু )/u.test(normalized[i+2]||'')));
   if(next&&terms.some(t=>!line.includes(t)&&next.includes(t)))return block(i,i+1);
  }
  // A consequence framed as “unless” may refer back to an unnamed policy.
  if(/ না \S*লে .+ (?:না|নয়)$/u.test(line)){
   if(obstacle.test(prev))return block(i-1,i);
   if(/(?:এই|সেই|অনুসৃত) (?:ভুল )?(?:পথ|নীতি|সিদ্ধান্ত|অবস্থান)/u.test(line))return link;
  }
  // A warning followed by a limitation can lead into a distinction about
  // responsibility. Keep the explanation and its contrast when present.
  if(/^(?:তাই|ফলে|সুতরাং|এ কারণে) /u.test(next)&&/(?:লেও|দিয়েও|করেও|সত্ত্বেও) .+ (?:না|নয়)$/u.test(next)){
   const reason=normalized[i+2]||'';
   if(responsibility.test(reason)&&/ বলেই |^এমন /u.test(reason)){
    return block(i,i+2+Number(responsibility.test(normalized[i+3]||'')));
   }
   return block(i,i+1);
  }
  // Keep a forecast attached to its explicit condition, and a change in
  // degree attached to the earlier comparison, including an intervening line.
  if(/^অন্যদিকে /u.test(line)&&conditional.test(prev))return block(i-1,i);
  if(/^কিন্তু এবার /u.test(line)&&/বেশি|কম|তুলনা/u.test(line)){
   const before=prev.length<40?i-2:i-1;
   return /[0-9]{4}|আগে|তখন|গতবার/u.test(normalized[before]||'')?block(before,i):link;
  }
  if(/^এই (?:দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ|\d+)টি /u.test(line)){
   const list=[i-1,i-2].find(j=>lines[j]?.split(',').length>=3);
   return list===undefined?link:block(list,i);
  }
  if(/(?:^| )(?:তার|তাঁর|তাকে|তাঁকে) /u.test(line)&&/খেতাব|উপাধি|ডাকনাম/u.test(line)){
   const lead=normalizeSearchText(passageSentences(spans[0])[0]||'');
   const identity=[i-1,i-2].find(j=>normalized[j]&&!unresolved.test(normalized[j])&&repeatsSubject(lead,normalized[j]));
   return identity===undefined?link:block(identity,i);
  }
  // A possessive needs its author. When the author “noticed this”, retain
  // the observation too, without crossing a paragraph or excluded passage.
  if(/^(?:তার|তাঁর) /u.test(line)){
   // "His own ..." can already name the full subject. A preceding
   // pronoun alone adds no identity to such a passage.
   if(/^তার নিজ /u.test(line)&&terms.length>1&&terms.every(term=>line.includes(term)))continue;
   const looksBack=/(?:^| )(?:তা|এটি|সেটি|বিষয়টি) (?:লক্ষ্য|দেখ|উল্লেখ)/u.test(prev);
   return block(i-1-Number(looksBack),i+Number(/^(?:তবে |কিন্তু )/u.test(next)));
  }
  if(explanatory&&/(?:^| )(?:এমন|এই সকল|এসব|ওইসব) /u.test(line)){
   const description=[i-1,i-2,i-3,i-4].find(j=>/নাম ব্যবহার|বলা হয়|বোঝায়|নামে পরিচিত/u.test(normalized[j])&&hasTerm(normalized[j]));
   if(description!==undefined)return block(description,i);
  }
  // An answer to a challenge about "this X" can be meaningless in isolation.
  const antecedent=prev.match(/কিন্তু এই (\S{3,}) (?:কবে|কখন|কোথায়|কীভাবে|কেন)/u)?.[1];
  if(antecedent&&line.includes(antecedent))return block(i-2,next?i+1:i);
 }
 return original;
}

export function articleSpans(body:{paragraphs:string[]}[]){
 return body.flatMap(section=>section.paragraphs.flatMap(evidenceSpans));
}
