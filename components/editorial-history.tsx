import {useState} from 'react';
export function History(){
 const [entries,set]=useState<string[]>([]),[query,search]=useState('');
 async function load(files:File[]){
  const lines:string[]=[];
  for(const file of files){
   try{
    if(file.size>2000000)throw Error();
    const data=JSON.parse(await file.text());
    if(data.checkedAt&&Array.isArray(data.pending)){
     for(const h of data.health)lines.push([data.checkedAt,h.source,h.status,h.checked].join(' · '));
     lines.push('অপেক্ষায় · '+data.pending.length);
     for(const code of data.pending){
      const item=data.details?.find((d:{code:string})=>d.code===code);
      lines.push([code,item?.source,item?.title,item?.kind,item?.capture,item?.matches?.join(', ')].filter(Boolean).join(' · '));
     }
    }else if(data.reviewedAt&&Array.isArray(data.changes)){
     for(const c of data.changes)lines.push([data.title,data.reviewedAt,data.reason,c.paragraph,c.accepted?'গৃহীত':'বাতিল',c.before,'→',c.proposed??c.after].join(' · '));
    }else throw Error();
   }catch{lines.push(file.name+' · ফাইলটি পড়া যায়নি।');}
  }
  set(lines);
 }
 return <details><summary>প্রকাশনার খোঁজ ও সংশোধনের ইতিহাস</summary>
 <p>এই পাতাতেই খুলুন queue.json বা একাধিক intake-review.json। কোনো ফাইল আপলোড হবে না।</p>
 <input aria-label="স্থানীয় নথি" type="file" accept=".json" multiple onChange={e=>void load(Array.from(e.target.files||[]))}/>
 <label>নথিতে খুঁজুন<input value={query} onChange={e=>search(e.target.value)}/></label>
 <ul>{entries.filter(line=>line.normalize().includes(query.normalize())).map((line,i)=><li key={i}>{line}</li>)}</ul></details>;
}

