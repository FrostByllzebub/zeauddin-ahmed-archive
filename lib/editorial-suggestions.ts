// Suggestions only. Keep the manuscript immutable and require per-paragraph decisions.
export const dictionary=[
 ['সিণ্ডিকেট','সিন্ডিকেট'],['সহযোগীতা','সহযোগিতা'],['মুল্যস্ফীতি','মূল্যস্ফীতি'],
 ['বিপনন','বিপণন'],['খেলাপী','খেলাপি'],['যাচাই বাছাই','যাচাই-বাছাই']
] as const;
export function propose(text:string){
 return text.split(/(\n\s*\n)/).map((p,i)=>{
 if(i%2)return p;
 let next=p.replace(/[ \t]+([।,!?])/g,'$1').replace(/।(?=[\u0980-\u09ff])/g,'। ').replace(/[ \t]{2,}/g,' ');
 for(const [word,term] of dictionary)next=next.replace(new RegExp('(^|[\\s(])'+word+'(?=[\\s),।!?]|$)','gu'),'$1'+term);
 return next;
 }).join('');
}
export function auditParagraphs(body:string){
 const seen=new Map<string,number>(),notes:{paragraph:number;why:string}[]=[];
 const paragraphs=body.split(/\n\s*\n/);
 paragraphs.forEach((p,i)=>{
 const t=p.normalize().trim(),paragraph=i+1,add=(why:string)=>notes.push({paragraph,why});
 const prev=seen.get(t);if(prev)add('একই অনুচ্ছেদ '+prev+' নম্বরেও আছে');seen.set(t,paragraph);
 if(i<3&&/(আমার লেখা|প্রকাশিত উপসম্পাদকীয়|^প্রকাশ:|^জিয\u09bcাউদ্দ[ীি]ন আহমেদ$)/u.test(t))add('শিরোনাম বা পরিচিতি পরীক্ষা');
 if(i>=paragraphs.length-2&&/(সাবেক নির্বাহী পরিচালক|^লেখক[ :])/u.test(t))add('শেষের লেখক পরিচিতি');
 if(/[\u0980-\u09ff]$/u.test(t)&&t.length>90)add('শেষের বাক্যটি সম্পূর্ণ কি না দেখুন');
 if(/\d|[০-৯]/u.test(t)&&/(সাল|শতাংশ|কোটি|লক্ষ|টাকা)/.test(t))add('সংখ্যা ও বক্তব্য অপরিবর্তিত রাখুন');
 if(/বাংলাদেশ ব্যংক|জিয\u09bcাউদ্দিন আহমেদ|সিকিউরিটি প্রিন্টিং কর্পোরেশন/.test(t))add('ব্যক্তি বা প্রতিষ্ঠানের নাম যাচাই করুন');
 if(propose(p)!==p)add('প্রস্তাবিত বানান বা বিরামচিহ্ন');
 });
 return notes;
}
