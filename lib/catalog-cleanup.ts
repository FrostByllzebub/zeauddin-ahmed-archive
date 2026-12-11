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
 if(article.slug!==slug)return article;
 const paragraphs=article.body[0]?.paragraphs;
 if(article.body.length!==1||paragraphs.length!==13)throw Error('Owner-requested cleanup source changed '+slug);
 for(const [index,text] of Object.entries(removed))if(paragraphs[Number(index)]!==text)throw Error('Owner-requested cleanup paragraph changed '+slug+'/'+index);
 return {...article,body:[{...article.body[0],paragraphs:paragraphs.filter((_,i)=>!(i in removed))}]};
}
