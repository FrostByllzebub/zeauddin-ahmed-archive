import {expandWords} from './banglish';
import {lookupAlias} from './lookup-eight';
import {normalizeSearchText} from './search-normalization';
const terms:Record<string,string>={
 'bangladesh bank er reserve':'বাংলাদেশ ব্যাংক রিজার্ভ','bangladesh banker reserve':'বাংলাদেশ ব্যাংক রিজার্ভ','bangladesh bank reserve':'বাংলাদেশ ব্যাংক রিজার্ভ',
 'foreign exchange reserves':'বৈদেশিক মুদ্রার রিজার্ভ','forex reserves':'রিজার্ভ','reserve':'রিজার্ভ','reserves':'রিজার্ভ','রিজার্ব':'রিজার্ভ',
 'central bank':'কেন্দ্রীয় ব্যাংক','loan default':'খেলাপি ঋণ','defaulted loans':'খেলাপি ঋণ','khelapi rine':'খেলাপি ঋণ','ব্যংক':'ব্যাংক',
 'muhammad yunus':'মুহাম্মদ ইউনূস','mohammad yunus':'মুহাম্মদ ইউনূস','ড. ইউনুস':'ইউনূস','শেখ হাসীনা':'শেখ হাসিনা',
 'sheikh hasina':'শেখ হাসিনা','donald trump':'ডোনাল্ড ট্রাম্প','election commission':'নির্বাচন কমিশন','world bank':'বিশ্বব্যাংক',
 'মুক্তিযূদ্ধ':'মুক্তিযুদ্ধ','banglades bank':'বাংলাদেশ ব্যাংক','bangladesh bank er':'বাংলাদেশ ব্যাংক',
 'mudrasphiti':'মূল্যস্ফীতি','banking sector':'ব্যাংকিং খাত','muktijoddha':'মুক্তিযোদ্ধা','shongbad':'সংবাদ','rin khelapi':'ঋণ খেলাপি','নিরবাচন':'নির্বাচন','বাংলাদশ':'বাংলাদেশ',
 'khelapi rin':'খেলাপি ঋণ','khelapi reen':'খেলাপি ঋণ','bad loans':'খেলাপি ঋণ','খেলাপী ঋণ':'খেলাপি ঋণ','মূল্যস্ফিতি':'মূল্যস্ফীতি','মুদ্রাস্ফীতি':'মূল্যস্ফীতি',
 'bangladesh bank':'বাংলাদেশ ব্যাংক','bangladesh':'বাংলাদেশ','ব্যাঙ্ক':'ব্যাংক','banking':'ব্যাংকিং','bank':'ব্যাংক','taka':'টাকা','nirbachon':'নির্বাচন','election':'নির্বাচন','inflation':'মূল্যস্ফীতি','mullosfiti':'মূল্যস্ফীতি','muktijuddho':'মুক্তিযুদ্ধ','muktijuddo':'মুক্তিযুদ্ধ','mujib':'মুজিব','hasina':'হাসিনা','rohingya':'রোহিঙ্গা','india':'ভারত','palestine':'ফিলিস্তিন','গাজা উপত্যকা':'গাজা উপত্যকা','gaza':'গাজা','pakistan':'পাকিস্তান','china':'চীন','america':'আমেরিকা','imf':'আইএমএফ','united nations':'জাতিসংঘ','dollar':'ডলার','budget':'বাজেট','corruption':'দুর্নীতি','durniti':'দুর্নীতি','rajniti':'রাজনীতি','orthoniti':'অর্থনীতি','dhaka':'ঢাকা','sangbad':'সংবাদ','deshkal':'দেশকাল','বাংগলাদেশ':'বাংলাদেশ'};
const sorted=Object.keys(terms).sort((a,b)=>b.length-a.length);
export function translate(q:string){
 const alias=lookupAlias(q);if(alias)return alias;
 let text=' '+q.toLowerCase().replace(/\s+/g,' ')+' ';
 for(const key of sorted)text=text.replaceAll(' '+key+' ',' '+terms[key]+' ');
 return expandWords(text.trim());
}
const archiveWords=new Map([['দূর্নীতি','দুর্নীতি'],['ব্যাঙ্কের','ব্যাংকের'],['মুল্যস্ফীতি','মূল্যস্ফীতি']].map(([a,b])=>[a.normalize(),b]));
export function parseLookup(query:string){
 const exclude:string[]=[],phrases:string[]=[];
 const raw=query.replace(/(^|\s)-(?:["“]([^"”]+)["”]|([^\s]+))/g,(_,prefix,p,w)=>{exclude.push(normalizeSearchText(p||w));return prefix;})
 .replace(/["“]([^"”]+)["”]/g,(_,q)=>{phrases.push(normalizeSearchText(q));return ' '+q+' ';});
 return {text:phrases.length?raw.trim():translate(raw.split(/(\s+)/u).map(w=>archiveWords.get(w.normalize())??w).join('')),exclude:exclude.filter(Boolean),phrases:phrases.filter(Boolean)};
}
export function suggest(q:string){
 const v=normalizeSearchText(q);
 if(v.length<4)return;
 return [...new Set([...sorted,...Object.values(terms)])].find(k=>{
 if(k===v||Math.abs(k.length-v.length)>1)return false;
 let i=0;while(i<k.length&&v[i]===k[i])i++;
 return k.slice(i+Number(k.length>=v.length))===v.slice(i+Number(k.length<=v.length));
 });
}
