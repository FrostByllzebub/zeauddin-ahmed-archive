import {normalizeSearchText as normalize,searchTokens} from './search-normalization';
import {parseLookup} from './discovery';

export type Span = {start:number; end:number};
export type Paragraph = {id:string; text:string};
export type Hit = Paragraph & Span;

export function hasQuotedTerms(input:string){
  return /["“]/.test(input)&&parseLookup(input).phrases.length>0;
}

export function searchPhrase(input:string) {
  const parsed=parseLookup(input);
  return normalize(parsed.phrases.length===1 ? parsed.phrases[0] : parsed.text);
}

// The indices used for the DOM must refer to the original spelling. The normalized
// spelling can have a different length, for example after folding a Bengali nukta.
function wordsOf(text:string) {
  const words:{from:number;to:number;offset:number;raw:string}[]=[];
  let folded='';
  for(const {0:raw,index} of text.matchAll(/[\p{L}\p{M}\p{N}\u200c\u200d]+/gu)){
    const word=normalize(raw);
    if(!word) continue;
    if(folded) folded+=' ';
    const from=folded.length;
    folded+=word;
    words.push({from,to:folded.length,offset:index,raw});
  }
  return {words,folded};
}

const segments=typeof Intl.Segmenter==='function'?new Intl.Segmenter('bn',{granularity:'grapheme'}):null;
function boundary(raw:string,position:number,right:boolean){
  if(position<=0)return 0;
  if(position>=normalize(raw).length)return raw.length;
  if(!segments)return right?raw.length:0;
  let previous=0;
  for(const {index} of segments.segment(raw)){
    if(!index)continue;
    const length=normalize(raw.slice(0,index)).length;
    if(length===position)return index;
    if(length>position)return right?index:previous;
    previous=index;
  }
  return right?raw.length:previous;
}

// Match a contiguous phrase first. Only a multi-term archive lookup may fall
// back to separate terms when the server found them apart in a paragraph.
export function passageSpans(text:string,phrase:string,separate=false,whole=false):Span[]{
  if(!phrase)return [];
  const foldedText=normalize(text);
  if(!foldedText.includes(phrase)&&!separate)return [];
  const {words,folded}=wordsOf(text);
  const terms=separate&&!folded.includes(phrase)?[...new Set(phrase.split(' '))]:[phrase];
  // Pad both sides so only whole-word candidates advance the word cursor.
  // The leading spaces cancel out, keeping offsets relative to folded.
  const haystack=whole?' '+folded+' ':folded;
  const hits:Span[]=[];
  for(const term of terms){
    if(!term)continue;
    const needle=whole?' '+term+' ':term;
    let i=0;
    for(let at=haystack.indexOf(needle);at>=0;at=haystack.indexOf(needle,at+term.length)){
      while(i<words.length&&words[i].to<=at)i++;
      const first=words[i];
      if(!first)break;
      const end=at+term.length;
      while(i+1<words.length&&words[i].to<end)i++;
      const last=words[i];
      const start=first.offset+boundary(first.raw,at-first.from,false);
      const stop=last.offset+boundary(last.raw,end-last.from,true);
      if(stop>start)hits.push({start,end:stop});
    }
  }
  const result:Span[]=[];
  for(const hit of hits.sort((a,b)=>a.start-b.start||b.end-a.end)){
    if(!result.length||hit.start>=result[result.length-1].end)result.push(hit);
  }
  return result;
}

// Preserve the boundaries of each quoted group, even if the reader also
// entered unquoted terms or the matching groups are in different paragraphs.
export function quotedGroups(query:string){
  const groups:string[]=[];
  const rest=query.replace(/(^|\s)-(?:"[^"]+"|“[^”]+”|\S+)/gu,' ')
    .replace(/["“]([^"”]+)["”]/gu,(_,phrase)=>{groups.push(normalize(phrase));return ' ';});
  return [...new Set(groups.filter(Boolean))].map(term=>({term,whole:true})).concat(
    [...new Set(searchTokens(rest))].map(term=>({term,whole:false})));
}

export function quotedMatches(text:string,query:string){
  const spans:Span[]=[];
  for(const {term,whole} of quotedGroups(query)){
    for(const hit of passageSpans(text,term,false,whole)){
      if(!spans.some(s=>s.start<hit.end&&hit.start<s.end))spans.push(hit);
    }
  }
  return spans.sort((a,b)=>a.start-b.start);
}

export function findHits(rows:Paragraph[],phrase:string,archive=false):Hit[]{
  return rows.flatMap(row=>passageSpans(row.text,phrase,archive).map(span=>({...row,...span})));
}

export function previewMatch({text,start,end}:Hit){
  const head=text.slice(0,start),tail=text.slice(end);
  let before=head.slice(-56),after=tail.slice(0,56);
  if(before.length<head.length)before='…'+before.replace(/^\S*\s+/u,'').replace(/^[\uDC00-\uDFFF]/,'');
  if(after.length<tail.length)after=after.replace(/\s+\S*$/u,'').replace(/[\uD800-\uDBFF]$/,'')+'…';
  return {before,match:text.slice(start,end),after};
}
