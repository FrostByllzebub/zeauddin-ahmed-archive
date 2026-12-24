import changes from './paragraph-map.json' with {type:'json'};
export type ParagraphMap={ids:string[][];retired:string[]};
const maps:Record<string,ParagraphMap>=changes;
export const paragraphId=(slug:string,i:number,j:number)=>maps[slug]?.ids[i]?.[j]??('p-'+(i+1)+'-'+(j+1));
export const retiredIds=(slug:string)=>maps[slug]?.retired??[];

export function locateQuote(rows:{id:string;text:string}[],anchor:string,quote:string){
 const needle=quote.normalize().replace(/\s+/gu,' ').trim();
 if(!needle)return null;
 const hits=rows.filter(r=>r.text.normalize().replace(/\s+/gu,' ').includes(needle));
 return hits.find(r=>r.id===anchor)?.id??(hits.length===1?hits[0].id:null);
}
