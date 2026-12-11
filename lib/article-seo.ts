import type { ArchiveArticle } from './articles';

export function socialImage(image: string) {
 return image==='/articles/archive-editorial-default.svg'||image==='/articles/2021-03-01-al-jazeera-keno-proshner-shommukhin.svg'
  ? image.replace(/\.svg$/,'-social.png') : image;
}

// Bengali vowel signs and conjuncts must stay attached in search/share snippets.
// Do not manufacture a summary or alter the author's wording.
export function articleDescription(article: Pick<ArchiveArticle, 'title' | 'body'>) {
 const text=(article.body.find(section=>section.paragraphs.length)?.paragraphs[0]??article.title).replace(/\s+/g,' ').trim();
 const segments=[...new Intl.Segmenter('bn',{granularity:'grapheme'}).segment(text)];
 if(segments.length<=160)return text;
 const prefix=segments.slice(0,157).map(s=>s.segment).join('');
 const lastSpace=prefix.lastIndexOf(' ');
 return (lastSpace>prefix.length/2?prefix.slice(0,lastSpace):prefix).trimEnd()+'…';
}
