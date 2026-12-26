import {auditParagraphs} from './editorial-suggestions';
export type EditionInput={publication:string;date:string;url:string;confirmed:boolean};
export function confirmedVersions(items:EditionInput[]){
 const confirmed=items.filter(e=>e.confirmed&&e.publication.trim()&&/^\d{4}-\d\d-\d\d$/.test(e.date)&&Number.isFinite(Date.parse(e.date))&&new Date(e.date).toISOString().slice(0,10)===e.date).sort((a,b)=>a.date.localeCompare(b.date));
 return {primary:confirmed[0],additional:confirmed.slice(1),pending:items.filter(e=>!confirmed.includes(e))};
}
export function proofHints(text:string){
 const rules:[RegExp,string][]=[
 [/\s+[।,?!]|[।?!][\u0980-\u09ff]|[,][^\s\d০-৯]/u,'যতিচিহ্নের পাশের ফাঁক'],
 [/([।,?!])\1/u,'পুনরাবৃত্ত যতিচিহ্ন'],
 [/(?:^|\s)([\u0980-\u09ff]+)\s+\1(?:\s|[।,?!]|$)/u,'একই শব্দ দুবার'],
 [/সিণ্ডিকেট|বিপনন|খেলাপী|সহযোগীতা|উচিত্‍/u,'বানান পরীক্ষা'],
 [/(?:^|\s)না\s+(?:দেওয়া|করা|বলা)\s+হয়নি|(?:^|\s)না থাকবে না/u,'দ্বৈত নাকরণ'],
 [/https?:\/\/|[\w.+-]+@[\w.-]+/u,'লিংক বা যোগাযোগের তথ্য']
 ];
 return auditParagraphs(text).concat(text.split(/\n\s*\n/).flatMap((p,i)=>rules.filter(([r])=>r.test(p.normalize('NFC').replace(/য়/g,'য়'))).map(([,why])=>({paragraph:i+1,why}))));
}
