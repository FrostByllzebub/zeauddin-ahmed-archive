import {normalizeSearchText as normalize} from './search-normalization';

export const issueLabels = {
 duplicate:'একই লেখা', overlap:'অনেকটা মিলে যায়', body:'শিরোনাম, নাম বা লিংক',
 punctuation:'যতিচিহ্ন ও অক্ষর', image:'প্রচ্ছদের মাপ', series:'ধারাবাহিকের পর্ব',
 links:'লিংক', metadata:'প্রকাশের তথ্য', weak:'সুপারিশের মিল কম'
};
export type IssueKind=keyof typeof issueLabels;
export type QualityIssue={slug:string;other:string;kind:IssueKind;paragraph:number;revision:string};
export const priorities = ['জরুরি','সাধারণ','ঐচ্ছিক'] as const;
export function priority(kind:IssueKind){
 if(kind==='duplicate'||kind==='body'||kind==='metadata')return priorities[0];
 return kind==='weak'?priorities[2]:priorities[1];
}
export const states = {suggested:'যাচাই বাকি',confirmed:'সমস্যা নিশ্চিত',dismissed:'সমস্যা নেই'};
export type ReviewState=keyof typeof states;
export type Resolution={id:string;status:ReviewState;at:string};
export function issueId(r:QualityIssue){
 return JSON.stringify([r.kind,r.slug,r.other,r.paragraph,r.revision]);
}
export function readResolutions(raw:string,issues:QualityIssue[]):Resolution[]{
 if(raw.length>4000000)throw Error();
 const data=JSON.parse(raw);
 if(data?.format!=='quality-24'||!Array.isArray(data.entries)||data.entries.length>10000)throw Error();
 // Unversioned flags can be reviewed on screen, but never inherit an old decision.
 const active=new Set(issues.filter(r=>/^[a-f0-9]{64}$/.test(r.revision)).map(issueId));
 const result:Resolution[]=[];
 for(const item of data.entries){
  const {id,status,at}=item;
  if(typeof id!=='string'||typeof status!=='string'||!Object.hasOwn(states,status)||
     typeof at!=='string'||new Date(at).toISOString()!==at)throw Error();
  if(active.has(id))result.push({id,status:status as ReviewState,at});
 }
 return result;
}

export const warnings = {
 heading:'শিরোনামটি লেখার ভেতরেও আছে',byline:'লেখকের নাম বা পরিচিতি',
 contact:'শেষে যোগাযোগের তথ্য',url:'লেখার ভেতরে ওয়েবসাইটের ঠিকানা'
};
type ManuscriptFlag={paragraph:number;kind:keyof typeof warnings};
const author=/^(?:জিয়াউদ্দ[ীি]ন আহমেদ|zeauddin ahmed)$/iu;
const contact=/(?:[\w.+-]+@[\w.-]+\.\w{2,}|(?:ফোন|মোবাইল|ইমেইল|ই-মেইল|phone|email)\s*[:ঃ]|\+?(?:88|৮৮)?[0০][1১][3-9৩-৯](?:[ -]?[0-9০-৯]){8}(?![0-9০-৯]))/iu;
const address=/(?:https?:\/\/|www\.|(?:^|[\s([])(?:[a-z\d-]+\.)+(?:com|net|org|bd)(?:\/|\s|$))/iu;
export function screenManuscript(body:string,title:string):ManuscriptFlag[]{
 const name=normalize(title);
 const paragraphs=body.trim().split(/\n\s*\n/u);
 return paragraphs.flatMap((p,index)=>{
  const kinds=new Set<keyof typeof warnings>();
  for(const row of p.split(/\r?\n/u)){
   const line=row.trim(),plain=normalize(line);
   if(name&&plain===name)kinds.add('heading');
   if(author.test(plain.replaceAll('য়','য়'))||/^(?:লেখক|লিখেছেন|কলাম লেখক|রচনা|by)\s*[:ঃ]/iu.test(line))kinds.add('byline');
   if(index>=paragraphs.length-2&&contact.test(line))kinds.add('contact');
   if(address.test(line))kinds.add('url');
  }
  return Array.from(kinds,kind=>({paragraph:index+1,kind}));
 });
}
export function reviewManuscript(original:string[],draft:string[],decisions:Record<number,boolean>,title:string){
 const review=draft.map((p,i)=>p===original[i]||decisions[i]?p:original[i]);
 const ready=original.length>0&&draft.length===original.length&&draft.every((p,i)=>p===original[i]||i in decisions);
 const screening=screenManuscript((ready?review:draft).join('\n\n'),title);
 return {review,ready,screening};
}
export function correctionReason(specific?:string,shared?:string){
 return specific?.trim()||shared?.trim()||'';
}
