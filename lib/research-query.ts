export function researchQuery(text:string,papers:string[]){
 let q=text.trim().replace(/[০-৯]/g,n=>String('০১২৩৪৫৬৭৮৯'.indexOf(n)));
 if(/["“”]/.test(q)||!/(?:দেখান|খুঁজুন|পড়তে চাই|প্রকাশিত লেখা|কী কী লিখেছেন)/.test(q))return null;
 const span=q.match(/((?:19|20)\d{2})\s*(?:সাল\s*)?(?:থেকে|[-–])\s*((?:19|20)\d{2})/);
 const year=q.match(/((?:19|20)\d{2})\s*সালে/);
 const paper=papers.slice().sort((a,b)=>b.length-a.length).find(p=>q.normalize().includes(p.normalize()+' পত্রিকায়'.normalize())||q.normalize().includes(p.normalize()+'ে প্রকাশিত'.normalize()));
 q=q.normalize();
 if(paper)q=q.replace(paper.normalize()+' পত্রিকায়'.normalize(),' ').replace(paper.normalize()+'ে প্রকাশিত'.normalize(),' ');
 if(span)q=q.replace(span[0],' ');
 else if(year)q=q.replace(year[0],' ');
 q=q.replaceAll('য়','য়').replaceAll('ড়','ড়').replace(/(?:সালের মধ্যে|সালের|সম্পর্কে|বিষয়ে|নিয়ে|প্রকাশিত|লেখাগুলো|লেখা|কলামগুলো|কলাম|দেখান|খুঁজুন|পড়তে চাই|কী কী লিখেছেন|[?।])/gu,' ').replace(/\s+/g,' ').trim();
 return {q,paper,from:span?span[1]+'-01-01':year?year[1]+'-01-01':'',to:span?span[2]+'-12-31':year?year[1]+'-12-31':''};
}
