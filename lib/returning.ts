export type Entry={slug:string;publishedAt:string;publication:string;title:string;publishedDateLabel:string};
export function additions(entries:readonly Entry[],previous:string|null){
 if(!previous)return [];
 try{
  const values=JSON.parse(previous);
  if(!Array.isArray(values)||!values.length||!values.every(x=>typeof x==='string'))return [];
  const known=new Set(values);
  return entries.filter(a=>!known.has(a.slug));
 }catch{return [];}
}
export function digest(entries:readonly Entry[],days:number,now:number){
 const date=(d:number)=>new Date(now+21600000-d*86400000).toISOString().slice(0,10);
 const start=date(days-1),end=date(0);
 return entries.filter(a=>a.publishedAt>=start&&a.publishedAt<=end);
}
