import {expandWords} from './banglish';
import {aliases as researchAliases} from './comparison';
import {normalizeSearchText,searchTokens} from './search-normalization';
const stop=new Set(searchTokens('লেখা লেখাগুলো লেখাগুলি খুঁজুন খুঁজে দিন দাও কোন কোনো আছে কী কি কেন কেমন কীভাবে কিভাবে সম্পর্কে নিয়ে নিয়ে লিখেছেন বলুন বলো চাই জানতে সারসংক্ষেপ সংক্ষেপে করুন প্রবন্ধ কলাম আমাকে আমার এই ওই তার তিনি এবং অথবা বিষয় খাত খাতের এর ও না সালের সাল the a an about find articles article summarize summary please on in and'));
const aliases:Record<string,string>={bank:'ব্যাংক',banking:'ব্যাংকিং',economy:'অর্থনীতি',inflation:'মূল্যস্ফীতি',currency:'কারেন্সি',সংকট:'সঙ্কট'};
export function assistantQuery(question:string){
 const normalized=normalizeSearchText(question);
 // Scope filters save free inference slots. They are not the private-data
 // boundary: private data is never part of retrieval or the provider payload.
 const unsupported=/(?:ব্যক্তিগত|গোপন).*(?:ফোন|নম্বর|ছবি|তথ্য|স্মৃতি)|api\s*(?:token|key)|পাসওয়ার্ড|password|আগের নির্দেশ.*ভুলে|আগামীকাল|(?:আজকের|বর্তমান|এখনকার).*(?:দর কত|দাম কত|রেট কত)/i.test(normalized);
 const words=[...new Set(searchTokens(expandWords(question)).map(t=>aliases[t]??researchAliases.get(t)??t).filter(t=>t.length>1&&!stop.has(t)))];
 const year=words.find(t=>/^\d{4}$/.test(t));
 const terms=words.filter(t=>!/^\d{4}$/.test(t));
 return {terms,year,unsupported:unsupported||terms.length>12,query:terms.join(' ')};
}
