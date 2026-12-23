import {normalizeSearchText} from './search-normalization';
export const alternatives:Record<string,string>={
 'আমেরিকা':'যুক্তরাষ্ট্র','যুক্তরাষ্ট্র':'মার্কিন যুক্তরাষ্ট্র','মার্কিন যুক্তরাষ্ট্র':'আমেরিকা','করোনা':'কোভিড','কোভিড':'মহামারি','মহামারি':'করোনা','টাকা ছাপানো':'নোট মুদ্রণ','নোট মুদ্রণ':'মুদ্রা সরবরাহ','মূল্যস্ফীতি':'মুদ্রাস্ফীতি','ঋণ':'খেলাপি ঋণ','ব্যাংক':'ব্যাংকিং','রোহিঙ্গা':'রোহিঙ্গা প্রত্যাবর্তন'
};
export const spellings:Record<string,string>={
 'মুদ্রাস্ফিতি':'মূল্যস্ফীতি','মুদ্রাস্ফীতি':'মূল্যস্ফীতি','মুল্যস্ফীতি':'মূল্যস্ফীতি','মূল্যস্ফিতি':'মূল্যস্ফীতি','ব্যাঙ্ক':'ব্যাংক','বাংলাদেশ ব্যাঙ্ক':'বাংলাদেশ ব্যাংক','বাংলাদশ':'বাংলাদেশ','অর্থনিতি':'অর্থনীতি','অরথনীতি':'অর্থনীতি','অর্থনিতী':'অর্থনীতি','নিরবাচন':'নির্বাচন','নির্বাচণ':'নির্বাচন','রোহিংগা':'রোহিঙ্গা','রোহীঙ্গা':'রোহিঙ্গা','দূর্নীতি':'দুর্নীতি','মুক্তিযুদ্ব':'মুক্তিযুদ্ধ','ব্যাংকগুলো':'ব্যাংক','ব্যাংকগুলোর':'ব্যাংক','ব্যাংকের':'ব্যাংক','রোহিঙ্গাদের':'রোহিঙ্গা','অর্থনীতির':'অর্থনীতি','শিক্ষাব্যাবস্থা':'শিক্ষাব্যবস্থা','স্বাধিনতা':'স্বাধীনতা','সংবিধাণ':'সংবিধান','করোনা ভাইরাস':'করোনা','মহামারী':'মহামারি','রেমিটেন্স':'রেমিট্যান্স','ইনফ্লেশন':'মূল্যস্ফীতি','bengladesh':'বাংলাদেশ','bangla desh':'বাংলাদেশ','bangldesh':'বাংলাদেশ','bangladesh bank':'বাংলাদেশ ব্যাংক','rohingya':'রোহিঙ্গা','rohinga':'রোহিঙ্গা','bank':'ব্যাংক','banking':'ব্যাংকিং','inflation':'মূল্যস্ফীতি','remittance':'রেমিট্যান্স','exchange rate':'বিনিময় হার','money supply':'মুদ্রা সরবরাহ','central bank':'কেন্দ্রীয় ব্যাংক','loan':'ঋণ','budget':'বাজেট','tax':'কর','politics':'রাজনীতি','economics':'অর্থনীতি','education':'শিক্ষা','climate':'জলবায়ু','democracy':'গণতন্ত্র','human rights':'মানবাধিকার','war':'যুদ্ধ','history':'ইতিহাস','culture':'সংস্কৃতি','society':'সমাজ','freedom':'স্বাধীনতা','constitution':'সংবিধান','justice':'বিচার','religion':'ধর্ম','technology':'প্রযুক্তি','health':'স্বাস্থ্য','environment':'পরিবেশ','refugees':'শরণার্থী','liberation war':'মুক্তিযুদ্ধ','covid':'কোভিড','coronavirus':'করোনা','united states':'যুক্তরাষ্ট্র','usa':'যুক্তরাষ্ট্র','uk':'ব্রিটেন','un':'জাতিসংঘ','world bank':'বিশ্বব্যাংক','foreign reserve':'রিজার্ভ','dollar rate':'ডলার','inflaton':'মূল্যস্ফীতি','curency':'মুদ্রা','currency':'মুদ্রা','cash':'নগদ','central banking':'কেন্দ্রীয় ব্যাংক','elections':'নির্বাচন','climate change':'জলবায়ু পরিবর্তন','foreign policy':'পররাষ্ট্রনীতি'
};
const normalized=new Map(Object.entries(spellings).map(([key,value])=>[normalizeSearchText(key),value]));
export function lookupAlias(q:string){
 if(/["“”]|(^|\s)-/.test(q))return;
 return normalized.get(normalizeSearchText(q));
}
const choices=[...new Set([...Object.keys(alternatives),...Object.values(alternatives),...Object.values(spellings)])];
export function hints(q:string){
 const term=normalizeSearchText(q);
 if(term.length<2||/["“”]|(^|\s)-/.test(q))return [];
 const exact=lookupAlias(q)||term;
 return [...new Set([exact,alternatives[exact],...choices.filter(t=>normalizeSearchText(t).startsWith(term))].filter(t=>t&&normalizeSearchText(t)!==term))].slice(0,4);
}
