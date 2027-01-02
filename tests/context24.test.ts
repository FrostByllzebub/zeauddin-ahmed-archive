import test from 'node:test';
import assert from 'node:assert/strict';
import {articles} from '../lib/articles';
import {assistantLimits,evidenceOptions,validatedAnswer} from '../lib/assistant-policy';
import {inferencePayload,retrieveSources} from '../server/archive-assistant';
import {contextualPassage,articleSpans} from '../server/evidence-context';
import {paragraphId} from '../lib/paragraph-links';
import {relevantPassage} from '../lib/search-excerpt';

function retrieved(question:string, id=1){
 const {sources}=retrieveSources(question);
 const source=sources[id-1];
 assert.ok(source,question);
 const article=articles.find(a=>a.slug===source.slug)!;
 assert.ok(article.body.some((section,s)=>section.paragraphs.some((p,i)=>
  paragraphId(source.slug,s,i)===source.anchor&&p.includes(source.excerpt))),source.title);
 const payload=inferencePayload(question,sources);
 assert.ok(new TextEncoder().encode(JSON.stringify(payload)).length<=assistantLimits.inputBytes);
 const offered=JSON.parse(payload.messages[1].content).sources[id-1].passages;
 assert.deepEqual(offered,evidenceOptions(source).map((text,i)=>({id:i+1,text})));
 return source;
}

// Quote fragments below identify the particular surrounding words that the
// reader needs. A neighbouring reference alone does not establish support.
for(const [description,question,id,clues] of [
 ['the named person before the epithet','2024 সালের অগ্নিকন্যা সম্পর্কে কী লিখেছেন?',1,['মতিয়া চৌধুরী','অগ্নিকন্যা']],
 ['the role and occasion for a tribute','2017 সালের আনিসুল হক সম্পর্কে বলুন',1,['মেয়র আনিসুল হক','ইন্তেকাল']],
 ['conditions for voluntary return','rohingya প্রত্যাবর্তন নিয়ে কলাম চাই',1,['জাতিসংঘ','নিরাপদ','স্বেচ্ছায়']],
 ['the list referred to by a subsequent sentence','rohingya প্রত্যাবর্তন নিয়ে কলাম চাই',2,['চীন ভেটো','আরাকান আর্মি','এই ছয়টি']],
 ['an explanation instead of a list of questions','জেরুজালেম মসজিদ সম্পর্কে বলুন',1,['আল-আকসা মসজিদ','জেরুজালেমে অবস্থিত']],
 ['a complaint and the response about accountability','সরকারের জবাবদিহিতা নিয়ে কী লিখেছেন?',1,['অভিযোগ','জবাবদিহিতা']],
 ['the two sides of a historical comparison','পরাশক্তি muktijuddho নিয়ে কলাম চাই',1,['চীন','মুক্তিযুদ্ধ','সোভিয়েত ইউনিয়ন']],
 ['the previous visit in a comparison across years','মোদির সফর সম্পর্কে বলুন',1,['২০১৫','এবার']],
 ['political context for a change in prices','তেল গ্যাস rajniti নিয়ে প্রবন্ধ আছে?',1,['নিষেধাজ্ঞা','গ্যাসের দাম']],
 ['the referenced groups and their affiliation','ভুঁইফোড় সংগঠন সম্পর্কে বলুন',1,['অনুমোদনহীন','নাম ব্যবহার','সম্পর্ক না থাকা']],
 ['the author’s qualification after a reported claim','কলাম খুঁজুন: সড়ক দুর্ঘটনা',1,['শ্রমিকদের দাবি','ইচ্ছাকৃতভাবে','তবে ইচ্ছাকৃত না হয়ে']]
] as const)test('Bengali evidence includes '+description,()=>{
 const source=retrieved(question,id);
 assert.deepEqual(evidenceOptions(source),[source.excerpt]);
 const choose=(passage:number)=>validatedAnswer({selections:[{source:id,passage}]},[source],question);
 const answer=choose(1);
 for(const clue of clues)assert.ok(answer?.includes(clue),clue);
 assert.equal(choose(2),null);
});

test('a long forecast with an omitted condition stays available by link only',()=>{
 const q='তেল গ্যাস rajniti নিয়ে প্রবন্ধ আছে?', source=retrieved(q,3);
 assert.equal(source.quoteMode,'link');
 assert.deepEqual(evidenceOptions(source),[]);
 assert.equal(validatedAnswer({selections:[{source:3,passage:1}]},[source],q),null);
});

test('a short condition and contrasting forecast stay together with the original line break',()=>{
 const prediction='অন্যদিকে জ্বালানির দাম আবার বাড়তে পারে।';
 const text='সরবরাহ যদি স্বাভাবিক থাকে তাহলে বাজারে স্বস্তি ফিরবে।\n'+prediction;
 const selection=contextualPassage([text],prediction,'জ্বালানি','জ্বালানি নিয়ে লেখা');
 assert.deepEqual(evidenceOptions(selection),[text]);
});

test('a claim cannot be quoted separately from a nearby rebuttal',()=>{
 const first='কমিটির দাবি হচ্ছে সব জমি বরাদ্দ দেওয়া হয়েছে।';
 const text=first+'  বাস্তবে দুটি জমি এখনো বরাদ্দ হয়নি।';
 assert.deepEqual(evidenceOptions(contextualPassage([text],first,'জমি','জমি নিয়ে কী লিখেছেন?')),[text]);
});

test('a closing quotation mark keeps a claim with its correction or removes a denied claim',()=>{
 for(const [open,close] of [['“','”'],['‘','’'],['"','"']]){
  const claim='কমিটির দাবি হচ্ছে '+open+'সব জমি বরাদ্দ দেওয়া হয়েছে।'+close;
  const correction='বাস্তবে দুটি প্লট এখনো বরাদ্দ হয়নি।';
  const text=claim+'\n'+correction;
  const excerpt=relevantPassage([text],'জমি');
  assert.equal(excerpt,claim);
  assert.deepEqual(evidenceOptions(contextualPassage([text],excerpt,'জমি','জমি নিয়ে কী লিখেছেন?')),[text]);
  assert.deepEqual(articleSpans([{paragraphs:[claim+' কথাটি আমার নয়, তাঁর। '+correction]}]),[correction]);
 }
});

test('context containing contact details is never offered to the model',()=>{
 const first='বাজার কমিটির অভিযোগ ছিল কেউ দায়িত্ব নেননি।';
 const selection=contextualPassage([first+' তবে একজনের ঠিকানা test@example.org পাওয়া গেল।'],first,'বাজার','বাজার নিয়ে লেখা');
 assert.equal(selection.quoteMode,'link');
 assert.deepEqual(evidenceOptions(selection),[]);
});

test('a missing antecedent cannot be reconstructed across a paragraph boundary',()=>{
 const excerpt='তার এই সাহস তাকে সংগ্রামী খেতাব এনে দেয়।';
 const spans=articleSpans([{paragraphs:['সাংবাদিক শরীফ আহমেদ প্রতিবাদ করেন।',excerpt]}]);
 assert.deepEqual(evidenceOptions(contextualPassage(spans,excerpt,'সংগ্রামী','সংগ্রামী সম্পর্কে বলুন')),[]);
});

test('a possessive attribution keeps its observer, observation and immediate contrast together',()=>{
 const event='পাহাড়ে প্রাচীন গাছ কাটা হচ্ছে।';
 const observer='লেখক আলম সাহেবও তা লক্ষ্য করেছেন।';
 const quote='তাঁর প্রবন্ধে বন সংরক্ষণের কথা বারবার এসেছে।';
 const contrast='কিন্তু বন রক্ষার উদ্যোগ তখনও নেওয়া হয়নি।';
 const excerpt=quote+' '+contrast;
 const text=event+'\n'+observer+'  '+excerpt;
 assert.deepEqual(evidenceOptions(contextualPassage([text],excerpt,'বন','বন নিয়ে কী লিখেছেন?')),[text]);
 assert.deepEqual(evidenceOptions(contextualPassage([observer,excerpt],excerpt,'বন','বন নিয়ে কী লিখেছেন?')),[]);
});

test('a negative condition referring to an earlier obstacle includes the policy at issue',()=>{
 const policy='অনুমোদনের প্রধান অন্তরায় হচ্ছে কর্মীদের মজুরি নিয়ে বর্তমান নীতি।';
 const consequence='কর্তৃপক্ষ জানিয়েছে, এই নীতি থেকে সরে না এলে প্রকল্পে অর্থ বরাদ্দ হবে না।';
 const text=policy+' '+consequence;
 for(const excerpt of [text,consequence]){
  const selection=contextualPassage([text],excerpt,'প্রকল্প','প্রকল্প নিয়ে বলুন');
  assert.deepEqual(evidenceOptions(selection),[text]);
 }
 assert.deepEqual(evidenceOptions(contextualPassage([policy,consequence],consequence,'প্রকল্প','প্রকল্প নিয়ে বলুন')),[]);
});

test('a broad warning keeps the immediate limitation and its explanation of responsibility',()=>{
 const warning='বন্যার ব্যাপকতা উপকূলবাসীকে আতঙ্কিত করেছে।';
 const limitation='তাই উঁচু বাঁধ দিয়েও ক্ষতি ঠেকানো সম্ভব হচ্ছে না।';
 const explanation='এমন বিপদের কথা জানা আছে বলেই কৃষকদের এককভাবে দোষারোপ করা হয় না।';
 const contrast='অথচ ক্ষতির জন্য স্থানীয় কৃষকদের দায়ী করা হচ্ছে।';
 const text=[warning,limitation,explanation,contrast].join(' ');
 const paragraph=text+' পরের সপ্তাহে বিদ্যালয় খুলবে।';
 assert.deepEqual(evidenceOptions(contextualPassage([paragraph],warning,'বন্যা','বন্যা নিয়ে লিখেছেন?')),[text]);
 const unsafe=warning+' '+limitation+' এমন বিপদের কথা জানা আছে বলেই test@example.org ঠিকানায় দোষারোপ করা হয় না।';
 assert.deepEqual(evidenceOptions(contextualPassage([unsafe],warning,'বন্যা','বন্যা নিয়ে লিখেছেন?')),[]);
});

test('earlier statements excluded by a denial stay outside new context windows',()=>{
 const quote='কিন্তু এবার জ্বালানির দাম আগের তুলনায় কিছুটা বেশি।';
 const spans=articleSpans([{paragraphs:['গতবার জ্বালানির দাম কম ছিল। কথাটি আমার নয়, তাঁর। '+quote]}]);
 assert.deepEqual(spans,[quote]);
 assert.equal(contextualPassage(spans,quote,'জ্বালানি','জ্বালানি সম্পর্কে বলুন').quoteMode,'link');
});

test('a list reference alone is insufficient evidence',()=>{
 const t='এই তিনটি কারণে রপ্তানি বাড়তে পারে।';
 assert.deepEqual(evidenceOptions(contextualPassage([t],t,'রপ্তানি','রপ্তানি সম্পর্কে বলুন')),[]);
});

test('unrelated, standalone sentences retain separate choices',()=>{
 const t='বাংলাদেশের নদীগুলো নিয়ে আলোচনা হয়েছে। নদীগুলো বছরে দুবার পলি জমায়।';
 const result=contextualPassage([t],t,'নদী','নদী নিয়ে লেখা দিন');
 assert.deepEqual(evidenceOptions(result),['বাংলাদেশের নদীগুলো নিয়ে আলোচনা হয়েছে।','নদীগুলো বছরে দুবার পলি জমায়।']);
});

test('linked evidence does not bypass the length and quotation safeguards',()=>{
 for(const text of ['খুব ছোট।','মূল্যস্ফীতি বাড়বে কি? প্রকৃত চিত্র ভিন্ন।','বাজার '.repeat(102)+'শেষ।','উদ্ধৃতি দেখুন https://example.org।','বাজার কমিটির দাবি।\n\nকিন্তু প্রমাণ নেই।']){
  assert.deepEqual(evidenceOptions({excerpt:text,quoteMode:'together'}),[]);
 }
});

test('broad event questions retain the dated lead instead of an earlier historical period',()=>{
 const lead='২০২৪ সালে সাধারণ ভোট গ্রহণ শেষ হয়। দেশে সামরিক অভ্যুত্থানের ফলে সরকার বদল হয়।';
 const earlier='১৯৬০ থেকে ১৯৭০ পর্যন্ত সামরিক অভ্যুত্থানের ঘটনা দেখা গেছে।';
 const find=(question:string)=>contextualPassage([lead,earlier],earlier,'সামরিক অভ্যুত্থান',question);
 assert.deepEqual(evidenceOptions(find('সামরিক অভ্যুত্থান সম্পর্কে বলুন')),[lead]);
 assert.equal(find('১৯৬০ সালের সামরিক অভ্যুত্থান সম্পর্কে বলুন').excerpt,earlier);
});
test('a personal memory of a disaster gives way to the opening account and its date',()=>{
 const lead='১২ মে ২০২০ ছিল শোকের দিন। সড়ক দুর্ঘটনায় দশজনের মৃত্যু হয়।';
 const memory='তরুণটির মৃত্যুর আগের সেই ছবি আজও চোখে ভাসে।';
 assert.deepEqual(evidenceOptions(contextualPassage([lead,memory],memory,'অকাল মৃত্যু','অকাল মৃত্যু সম্পর্কে বলুন')),[lead]);
});
test('keep differing attributed demands with the author’s comparison',()=>{
 const offer='দ্বিতীয় সংগঠন বলেছে, এটি সরালেই সমস্যার সমাধান হবে।';
 const text='প্রথম সংগঠন বলেছে, সবকিছু বদলাতে হবে। '+offer+' এমন প্রস্তাব তারা আগে দেয়নি।';
 assert.deepEqual(evidenceOptions(contextualPassage([text],offer,'সমস্যার সমাধান','সমস্যার সমাধান সম্পর্কে বলুন')),[text]);
});

test('a named subject need not be prefixed with another dangling pronoun',()=>{
 const text='তার নিজ দলের সদস্যরা রাশেদ আহমেদকে সমর্থন করেন।';
 assert.deepEqual(contextualPassage(['দায়িত্ব তার হাতে। '+text],text,'রাশেদ আহমেদকে','রাশেদ আহমেদকে নিয়ে লেখা'),{excerpt:text});
});

test('exact title lookup skips incidental links without a safe quote and retains sequential IDs',()=>{
 const {sources}=retrieveSources('আমাদের টাঁকশাল');
 assert.equal(sources[0].slug,'2019-01-01-amader-tankshal');
 assert.ok(sources.every((s,i)=>s.id===i+1&&evidenceOptions(s).length>0));
});
