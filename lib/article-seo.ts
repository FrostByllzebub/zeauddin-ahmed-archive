import {subjects} from './topics';
import type { ArchiveArticle } from './articles';
import {exactPublicationDate} from './publication-dates';

export function structuredDataJson(value:unknown){return JSON.stringify(value).replace(/</g,'\\u003c');}

export function isRepresentativeArticleImage(image:string){
 return !/^\/articles\/(?:archive-editorial-default|2021-03-01-al-jazeera-keno-proshner-shommukhin)(?:-social)?\.(?:svg|png)$/.test(image);
}

export function articleStructuredData(article:ArchiveArticle,heroImage:string){
 const origin='https://zeauddinahmed.com';
 const date=exactPublicationDate(article);
 const info=subjects[article.slug];
 return {'@context':'https://schema.org','@type':'Article',headline:article.title,wordCount:article.body.flatMap(b=>b.paragraphs).join(' ').trim().split(/\s+/u).length,url:origin+'/articles/'+article.slug,'@id':origin+'/articles/'+article.slug+'#article',articleSection:article.section,
  ...(info?{keywords:info.keywords,about:info.topics.map(name=>({'@type':'Thing',name}))}:{}),description:articleDescription(article),
  ...(isRepresentativeArticleImage(heroImage)?{image:origin+heroImage}:{}),...(date?{datePublished:date}:{}),inLanguage:'bn-BD',
  author:{'@type':'Person',name:article.author,alternateName:'Zeauddin Ahmed','@id':origin+'/about#author',url:origin+'/about'},publisher:{'@type':'Organization',name:'জিয়ার দৃষ্টিতে',url:origin},
  isPartOf:{'@type':'WebSite','@id':origin+'/#website',name:'জিয়ার দৃষ্টিতে',url:origin},mainEntityOfPage:origin+'/articles/'+article.slug};
}

export function socialImage(image: string) {
 return image==='/articles/archive-editorial-default.svg'||image==='/articles/2021-03-01-al-jazeera-keno-proshner-shommukhin.svg'
  ? image.replace(/\.svg$/,'-social.png') : image;
}

// Bengali vowel signs and conjuncts must stay attached in search/share snippets.
// Do not manufacture a summary or alter the author's wording.
export function isArticleBoilerplate(text:string,article:Pick<ArchiveArticle,'title'>&Partial<Pick<ArchiveArticle,'author'>>){
 const clean=text.replace(/\s+/g,' ').trim();
 const identity=(s:string)=>s.normalize('NFC').replace(/[\p{P}\s]+/gu,'');
 if(!clean||identity(clean)===identity(article.title)||(article.author&&identity(clean)===identity(article.author)))return true;
 if(/^[（(]?(?:প্রথম|দ্বিতীয়|দ্বিতীয়|তৃতীয়|তৃতীয়|চতুর্থ|শেষ|১ম|২য়|২য়|৩য়|৩য়)[\s-]*(?:পর্ব|অংশ)[)）]?[:ঃ।]?$/u.test(clean))return true;
 if(/^(?:উপসম্পাদকীয়|উপসম্পাদকীয়)(?:\s*\(দৈনিক সংবাদ\))?[:ঃ।]?$/u.test(clean))return true;
 return clean.length<220&&/আমার\s*(?:লেখা|কলাম|আজকের|আজ)/u.test(clean)&&/(?:সংবাদ|দেশকাল|পত্রিকা|উপসম্পাদকীয়|উপসম্পাদকীয়|দৈনিক)/u.test(clean);
}

export function articleDescription(article: Pick<ArchiveArticle, 'title' | 'body'>&Partial<Pick<ArchiveArticle,'author'>>) {
 const text=(article.body.flatMap(section=>section.paragraphs).find(p=>!isArticleBoilerplate(p,article))??article.title).replace(/\s+/g,' ').trim();
 const segments=[...new Intl.Segmenter('bn',{granularity:'grapheme'}).segment(text)];
 if(segments.length<=160)return text;
 const prefix=segments.slice(0,157).map(s=>s.segment).join('');
 const lastSpace=prefix.lastIndexOf(' ');
 return (lastSpace>prefix.length/2?prefix.slice(0,lastSpace):prefix).trimEnd()+'…';
}
