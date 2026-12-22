import {searchTokens} from './search-normalization';
// Derived solely from public article text. Small shared signals keep API and
// downloaded-shard ranking identical without shipping a second full-text index.
const common=new Set(searchTokens('এই সেই ওই এবং অথবা কিন্তু তবে জন্য থেকে সাথে সঙ্গে মধ্যে ওপর উপর পরে আগে একটি একজন অনেক কিছু কোনো কোন সব সকল তিনি তার তারা তাদের আমাদের আমরা আমি আপনি মানুষ দেশের বাংলাদেশ করা করে করেন করেছে হয়েছে হচ্ছে হবে হয় ছিল আছে থাকে থাকা করতে যায় বলা বলে শুধু আরও বেশি কম যে তা তো না নয় কি কী এর ও এ the a an and of in to is'));
export function termCounts(text:string){const counts=new Map<string,number>();for(const word of searchTokens(text))counts.set(word,(counts.get(word)??0)+1);return counts;}
export function signalsFromTokens(tokens:string[]){const counts=new Map<string,number>();for(const word of tokens)counts.set(word,(counts.get(word)??0)+1);return [...counts].filter(([word,count])=>word.length>2&&count>=2&&!common.has(word)&&!/^\d+$/.test(word)).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1)).slice(0,24).map(([word])=>word).join(' ');}
export function searchSignals(text:string){return signalsFromTokens(searchTokens(text));}
