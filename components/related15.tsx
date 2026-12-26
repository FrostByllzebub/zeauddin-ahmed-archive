export type Choice={slug:string;title:string;publication:string;publishedDateLabel:string;direction:number};

// Reserve earlier and later perspectives if possible. Remove each pick
// from the pool before filling gaps, so a work can appear only once.
export function readingPicks(choices:Choice[],seen:string[]){
 const pool=choices.slice().sort((a,b)=>Number(seen.includes(a.slug))-Number(seen.includes(b.slug)));
 function take(direction:number){
  const index=pool.findIndex(a=>a.direction===direction);
  return index<0?undefined:pool.splice(index,1)[0];
 }
 const earlier=take(-1),later=take(1);
 return [pool.shift(),earlier||pool.shift(),later||pool.shift()].filter((a):a is Choice=>!!a);
}
