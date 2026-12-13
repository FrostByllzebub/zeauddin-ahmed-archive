import type {ArchiveArticle} from './articles';

const ordinals:Record<string,number>={প্রথম:1,দ্বিতীয়:2,দ্বিতীয়:2,তৃতীয়:3,তৃতীয়:3,চতুর্থ:4,পঞ্চম:5,ষষ্ঠ:6,সপ্তম:7,অষ্টম:8,নবম:9,দশম:10};
const bengaliDigits='০১২৩৪৫৬৭৮৯';

/** Normalize an explicit instalment suffix; four-digit years and prose stay intact. */
export function normalizeArticleSeriesTitle(title:string):string{
 const numeric=/^(.*?)(?:\s*\(([0-9০-৯]{1,2})\)|\s+([0-9০-৯]{1,2}))$/.exec(title);
 const ordinal=/^(.*?)(?:[,،]\s*|\s+)(প্রথম|দ্বিতীয়|দ্বিতীয়|তৃতীয়|তৃতীয়|চতুর্থ|পঞ্চম|ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম)\s+পর্ব$/.exec(title);
 if(!numeric&&!ordinal)return title;
 const number=numeric?Number((numeric[2]??numeric[3]).replace(/[০-৯]/g,d=>String(bengaliDigits.indexOf(d)))):ordinals[ordinal![2]];
 if(!number)return title;
 const base=(numeric?.[1]??ordinal![1]).replace(/[,،]\s*$/,'').trim();
 if(!base)return title;
 return `${base} (${String(number).replace(/[0-9]/g,d=>bengaliDigits[Number(d)])})`;
}

export function applyArticleSeriesTitle(article:ArchiveArticle):ArchiveArticle{
 const title=normalizeArticleSeriesTitle(article.title);
 return title===article.title?article:{...article,title};
}
