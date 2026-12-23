import type {ArchiveArticle} from './articles';

// Explicit owner-requested presentation cleanup; source records remain intact.
const slug='2021-12-23-amerikake-tusht-rakha-kthin-samprotik-deshkal';
const removed:Record<number,string>={
 0:'বৃহস্পতিবার, ২৩ ডিসেম্বর, ২০২১; সাম্প্রতিক দেশকাল পত্রিকায় আমার লেখা:',
 1:'আমেরিকাকে তুষ্ট রাখা কঠিন',
 2:'জিয়াউদ্দীন আহমেদ',
 10:'লেখক বাংলাদেশ ব্যাংকের সাবেক নির্বাহী',
 11:'পরিচালক ও সিকিউরিটি প্রিন্টিং কর্পোরেশনের সাবেক ব্যবস্থাপনা পরিচালক',
 12:'ahmedzeauddin0@gmail.com',
};
export function applyCatalogCleanup(article:ArchiveArticle):ArchiveArticle{
 if(article.slug==='2021-09-25-taleban-shasne-shriya-ain'){
  const paragraphs=article.body[0]?.paragraphs;
  const removed:Record<number,string>={0:'প্রকাশ: ২৫ সেপ্টেম্বর ২০২১, ১১:৫৬ এএম',1:'তালেবান শাসনে শরিয়া আইন',2:'জিয়াউদ্দীন আহমেদ',12:'জিয়াউদ্দীন আহমেদ',13:'সাবেক নির্বাহী পরিচালক',14:'বাংলাদেশ ব্যাংক',15:article.originalUrl};
  if(article.body.length!==1||paragraphs?.length!==16||Object.entries(removed).some(([index,text])=>paragraphs[Number(index)]!==text))throw Error('Owner-requested cleanup source changed '+article.slug);
  return {...article,body:[{...article.body[0],paragraphs:paragraphs.slice(3,12)}]};
 }

 if(article.slug==='2021-06-18-atirikt-atirnjn'){
  const paragraphs=article.body[0]?.paragraphs;
  const opening=['আজ শুক্রবার, ১৮ জুন, ২০২১; সাপ্তাহিক ‘সাম্প্রতিক দেশকাল’ পত্রিকায় প্রকাশিত:','অতিরিক্ত-অতিরঞ্জন','জিয়াউদ্দীন আহমেদ'];
  if(article.body.length!==1||paragraphs?.length!==11||opening.some((text,index)=>paragraphs[index]!==text)||paragraphs[10]!==article.originalUrl)throw Error('Owner-requested cleanup source changed '+article.slug);
  return {...article,body:[{...article.body[0],paragraphs:paragraphs.slice(3,10)}]};
 }

 if(article.slug==='2020-02-16-jngner-opr-astha-nei'){
  const paragraphs=article.body[0]?.paragraphs;
  const duplicate='ক্ষমতায় থেকে কোনো দলই হারতে চায় না; এটা শুধু ক্ষমতার মোহ নয়, নির্বাচনের পর নির্যাতনের শিকার হওয়ার আশঙ্কাও। কারণ নির্বাচনে হেরে গেলেই দলীয় নেতা-কর্মীদের ওপর নির্যাতন নেমে আসে। ক্ষমতায় এসেই তাদের নেতা-কর্মীদের ওপর অতীতের নির্যাতনের প্রতিশোধ তুলতে থাকে। এই প্রতিশোধস্পৃহা চক্রাকারে আবর্তিত হয় বলে এর কোন শেষ নেই।';
  if(article.body.length!==1||paragraphs?.length!==9||paragraphs[1]!==duplicate||!paragraphs[2].startsWith(duplicate+' '))throw Error('Owner-approved duplicate cleanup source changed '+article.slug);
  return {...article,body:[{...article.body[0],paragraphs:paragraphs.filter((_,i)=>i!==1)}]};
 }
 if(article.slug==='2019-08-04-gune-ny-mane-alada'){
  const paragraphs=article.body[0]?.paragraphs;
  const removed:Record<number,string>={0:'আজকের (রোববার, ০৪ আগস্ট ২০১৯) দৈনিক সংবাদে প্রকাশিত উপসম্পাদকীয়।',1:'গুণে নয়, মানে আলাদা',2:'জিয়াউদ্দীন আহমেদ',9:'[লেখক: বাংলাদেশ ব্যাংকের সাবেক নির্বাহী পরিচালক ও সিকিউরিটি প্রিন্টিং করপোরেশনের সাবেক ব্যবস্থাপনা পরিচালক]',10:'zeauddinahmed@gmail.com'};
  if(article.body.length!==1||paragraphs.length!==11)throw Error('Owner-requested cleanup source changed '+article.slug);
  for(const [index,text] of Object.entries(removed))if(paragraphs[Number(index)]!==text)throw Error('Owner-requested cleanup paragraph changed '+article.slug+'/'+index);
  return {...article,body:[{...article.body[0],paragraphs:paragraphs.filter((_,i)=>!(i in removed))}]};
 }
 if(article.slug!==slug)return article;
 const paragraphs=article.body[0]?.paragraphs;
 if(article.body.length!==1||paragraphs.length!==13)throw Error('Owner-requested cleanup source changed '+slug);
 for(const [index,text] of Object.entries(removed))if(paragraphs[Number(index)]!==text)throw Error('Owner-requested cleanup paragraph changed '+slug+'/'+index);
 return {...article,body:[{...article.body[0],paragraphs:paragraphs.filter((_,i)=>!(i in removed))}]};
}

// Audit overlays retain source coordinates even after the approved presentation cleanup.
export function catalogSourceFieldToCurrentField(article:ArchiveArticle,field:string):string{
 if(article.slug==='2021-09-25-taleban-shasne-shriya-ain'){
  const match=/^body\.0\.paragraphs\.(\d+)$/.exec(field);
  if(!match)return field;
  const count=article.body[0]?.paragraphs.length;
  if(article.body.length!==1||(count!==16&&count!==9))throw Error('Unknown cleanup shape '+article.slug);
  if(count===16)return field;
  const index=Number(match[1]);
  if(index<3||index>11)throw Error('Copy edit targets removed source paragraph '+article.slug+'/'+index);
  return `body.0.paragraphs.${index-3}`;
 }

 if(article.slug==='2021-06-18-atirikt-atirnjn'){
  const match=/^body\.0\.paragraphs\.(\d+)$/.exec(field);
  if(!match)return field;
  const count=article.body[0]?.paragraphs.length;
  if(article.body.length!==1||(count!==11&&count!==7))throw Error('Unknown cleanup shape '+article.slug);
  if(count===11)return field;
  const index=Number(match[1]);
  if(index<3||index>9)throw Error('Copy edit targets removed source paragraph '+article.slug+'/'+index);
  return `body.0.paragraphs.${index-3}`;
 }

 if(article.slug==='2020-02-16-jngner-opr-astha-nei'){
  const match=/^body\.0\.paragraphs\.(\d+)$/.exec(field);
  if(!match)return field;
  const count=article.body[0]?.paragraphs.length;
  if(article.body.length!==1||(count!==9&&count!==8))throw Error('Unknown cleanup shape '+article.slug);
  if(count===9)return field;
  const index=Number(match[1]);
  if(index===1)throw Error('Copy edit targets removed source paragraph '+article.slug+'/'+index);
  return `body.0.paragraphs.${index>1?index-1:index}`;
 }
 if(article.slug==='2019-08-04-gune-ny-mane-alada'){
  const match=/^body\.0\.paragraphs\.(\d+)$/.exec(field);
  if(!match)return field;
  const count=article.body[0]?.paragraphs.length;
  if(article.body.length!==1||(count!==11&&count!==6))throw Error('Unknown cleanup shape '+article.slug);
  if(count===11)return field;
  const index=Number(match[1]);
  if(index<3||index>8)throw Error('Copy edit targets removed source paragraph '+article.slug+'/'+index);
  return `body.0.paragraphs.${index-3}`;
 }
 if(article.slug!==slug)return field;
 const match=/^body\.0\.paragraphs\.(\d+)$/.exec(field);
 if(!match)return field;
 const count=article.body[0]?.paragraphs.length;
 if(article.body.length!==1||(count!==13&&count!==7))throw Error('Unknown cleanup shape '+slug);
 if(count===13)return field;
 const index=Number(match[1]);
 if(index<3||index>9)throw Error('Copy edit targets removed source paragraph '+slug+'/'+index);
 return `body.0.paragraphs.${index-3}`;
}
