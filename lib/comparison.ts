import {normalizeSearchText as norm} from './search-normalization';
import {lookupAlias} from './lookup-eight';
export const aliases=new Map(Object.entries({
 bank:'ব্যাংক',banking:'ব্যাংক',banker:'ব্যাংক',bankingsector:'ব্যাংক',economy:'অর্থনীতি',orthoniti:'অর্থনীতি',
 inflation:'মূল্যস্ফীতি',mullosfiti:'মূল্যস্ফীতি',money:'টাকা',taka:'টাকা',currency:'মুদ্রা',loan:'ঋণ',rin:'ঋণ',corruption:'দুর্নীতি',durniti:'দুর্নীতি',election:'নির্বাচন',nirbachon:'নির্বাচন',politics:'রাজনীতি',rajniti:'রাজনীতি',democracy:'গণতন্ত্র',religion:'ধর্ম',dhormo:'ধর্ম',culture:'সংস্কৃতি',liberation:'মুক্তিযুদ্ধ',muktijuddho:'মুক্তিযুদ্ধ',india:'ভারত',bharot:'ভারত',china:'চীন',rohingya:'রোহিঙ্গা',israel:'ইসরায়েল',gaza:'গাজা',dhaka:'ঢাকা',bangladesh:'বাংলাদেশ',imf:'আইএমএফ',education:'শিক্ষা',health:'স্বাস্থ্য',tax:'কর',dollar:'ডলার',budget:'বাজেট',technology:'প্রযুক্তি',history:'ইতিহাস',war:'যুদ্ধ',russia:'রাশিয়া',pakistan:'পাকিস্তান',iran:'ইরান',society:'সমাজ',samaj:'সমাজ',america:'যুক্তরাষ্ট্র',climate:'জলবায়ু',food:'খাদ্য',judiciary:'বিচার',police:'পুলিশ',trade:'বাণিজ্য',export:'রপ্তানি',import:'আমদানি',remittance:'রেমিট্যান্স',poverty:'দারিদ্র্য',development:'উন্নয়ন',peace:'শান্তি',freedom:'স্বাধীনতা',shadhinota:'স্বাধীনতা',justice:'বিচার',agriculture:'কৃষি',market:'বাজার',bazar:'বাজার',gold:'সোনা',oil:'তেল',bitcoin:'বিটকয়েন',fraud:'প্রতারণা',internet:'ইন্টারনেট',facebook:'ফেসবুক',power:'বিদ্যুৎ',energy:'জ্বালানি',unemployment:'বেকারত্ব'
}));
export function focus(raw:string){
 const cleaned=norm(raw).replace(/(?:^| )(?:compare|versus|vs|about|show|the|on|in|over time|columns|articles|trends|how has|changed|তুলনা করুন|নিয়ে লিখেছেন|সম্পর্কে|সময়রেখা|লেখাগুলো দেখান|নিয়ে|কী লিখেছেন|সাল অনুযায়ী)(?= |$)/gu,' ').trim().replace(/\s+/g,' ');
 return aliases.get(cleaned)||lookupAlias(cleaned)||cleaned;
}
export function evidence(paragraphs:string[],query:string){
 const words=focus(query).split(' ').filter(Boolean);
 if(!words.length)return [];
 return paragraphs.flatMap((p,i)=>{
  const sentences=p.match(/[^।!?]+[।!?]*/gu)||[];
  return sentences.filter(s=>words.every(w=>norm(s).includes(w))).map(s=>({i,text:s.trim()}));
 });
}
export function span<T>(rows:T[]){
 return rows.length<=3?rows:[rows[0],rows[Math.floor(rows.length/2)],rows[rows.length-1]];
}
export function within(date:string,years:string[],start:string,end:string){
 return (!years.length||years.includes(date.slice(0,4)))&&(!start||date>=start)&&(!end||date<=end);
}
