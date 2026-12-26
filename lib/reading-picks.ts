export type Choice={slug:string;title:string;publication:string;publishedDateLabel:string;direction:number};

// Start with the strongest unread match. Only diversify among nearby ranks.
export function readingPicks(choices:Choice[],seen:string[]){
 const read=new Set(seen);
 const pool=choices.slice().sort((a,b)=>Number(read.has(a.slug))-Number(read.has(b.slug)));
 const picks:Choice[]=[];
 while(pool.length&&picks.length<3){
  const candidates=pool.slice(0,3).filter(a=>read.has(a.slug)===read.has(pool[0].slug));
  const index=picks.length?candidates.findIndex(c=>c.direction!==0&&!picks.some(p=>p.direction===c.direction)):0;
  picks.push(pool.splice(Math.max(index,0),1)[0]);
 }
 return picks;
}
