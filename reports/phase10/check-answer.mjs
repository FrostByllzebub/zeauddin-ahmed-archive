// Independently check every displayed attribution and its underlying archive paragraph.
export function checkAnswer({answer,sources},catalog){
 const lines=answer.split('\n\n');
 const ids=new Set(sources.map(s=>s.id));
 const citations=lines.map(line=>{
  const match=/^(.+?)-এ লেখা আছে: “([\s\S]+)” \[(\d+)\]$/u.exec(line);
  if(!match)return null;
  const id=Number(match[3]),source=sources.find(s=>s.id===id);
  if(!source||line!==`${source.title} (${source.date})-এ লেখা আছে: “${match[2]}” [${id}]`)return null;
  return {id,text:match[2]};
 });
 const refs=sources.map(s=>{
  const article=catalog.get(s.slug),match=/^p-([1-9]\d*)-([1-9]\d*)$/.exec(s.anchor);
  const text=match&&article?.body[Number(match[1])-1]?.paragraphs[Number(match[2])-1];
  const cited=citations.filter(q=>q?.id===s.id);
  const exact=!!text&&!!s.excerpt&&text.includes(s.excerpt)&&cited.every(q=>s.excerpt.includes(q.text));
  const metadata=!!article&&article.title===s.title&&article.publishedDateLabel===s.date&&article.publication===s.publication;
  return {id:s.id,slug:s.slug,anchor:s.anchor,quoted:!!cited.length,exact,metadata};
 });
 const support=lines.length<=2&&ids.size===sources.length&&sources.every((s,i)=>s.id===i+1)
  &&citations.every(Boolean)&&new Set(citations.map(q=>q.text.normalize())).size===lines.length
  &&refs.every(r=>r.exact&&r.metadata);
 return {refs,support};
}
