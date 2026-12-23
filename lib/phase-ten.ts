import type {ArchiveArticle} from './articles';
export const fixes=[
 {slug:'2019-12-15-angg-prtyngg-sngyojne-ain',paragraph:7,before:'অগ্নাশয়',after:'অগ্ন্যাশয়',reason:'অঙ্গপ্রত্যঙ্গের তালিকা'},
 {slug:'2018-01-01-ye-deshe-amuslim-bhotar-ny',paragraph:5,before:'মালয়েশীয়ায়',after:'মালয়েশিয়ায়',reason:'১৯৮৯ সালের কোর্সের স্থান'}
];
export function copyTen(a:ArchiveArticle,undo=false):ArchiveArticle{
 const change=fixes.find(x=>x.slug===a.slug);
 if(!change)return a;
 const [from,to]=undo?[change.after,change.before]:[change.before,change.after];
 let index=0,found=false;
 const body=a.body.map(b=>({...b,paragraphs:b.paragraphs.map(p=>{
  if(++index!==change.paragraph)return p;
  if(p.split(from).length!==2)throw Error('Unexpected reading copy '+a.slug);
  found=true;return p.replace(from,to);
 })}));
 if(!found)throw Error('Missing paragraph '+a.slug);
 return {...a,body};
}
export function bookSize(n:number){return (n/1048576).toLocaleString('bn',{minimumFractionDigits:1,maximumFractionDigits:2})+' মেগাবাইট';}
export function simplify(s:string|null){return s==='on';}
