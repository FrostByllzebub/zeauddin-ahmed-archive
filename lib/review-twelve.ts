export type Row={slug:string;paragraph:number;context:string;before:string;proposal:string;reason:string;id:string};
export type Decision={id:string;action:'accept'|'reject'|'custom'|'later'|'undo';after:string;at:string;reason?:string};
export const reviewByteLimit=4_000_000;
export function reviewPacket(raw:string,known:Set<string>){
 // Match the UTF-8 bytes of the downloaded file, including Bengali reasons.
 if(raw.length>reviewByteLimit||new Blob([raw]).size>reviewByteLimit)throw new RangeError('Review file too large');
 const data=JSON.parse(raw);
 const rows:Row[]=[];
 const entries:Decision[]=[];
 if(!Array.isArray(data.source)||!Array.isArray(data.entries))throw Error();
 for(const a of data.source){
  if(!known.has(a.slug)||!Array.isArray(a.notes))throw Error();
  for(const [i,n] of a.notes.entries()){
   if(!['review','author review','style suggestion only'].includes(n.kind||n.type))continue;
   const proposal=n.proposed||n.candidate||n.after,reason=n.question||n.reason||'';
   if(!Number.isInteger(n.paragraph)||n.paragraph<1||![proposal,n.context,n.before,reason].every(v=>typeof v==='string'&&v.length<8192))throw Error();
   const id=a.slug+':'+n.paragraph+':'+i;
   if(rows.some(x=>x.id===id))throw Error();
   rows.push({id,slug:a.slug,paragraph:n.paragraph,context:n.context,before:n.before,proposal,reason});
  }
 }
 if(!rows.length)throw Error();
 for(const e of data.entries){
  const row=rows.find(r=>r.id===e.id);
  if(!row||!['accept','reject','custom','later','undo'].includes(e.action)||typeof e.after!=='string'||e.after.length>8192||typeof e.at!=='string'||new Date(e.at).toISOString()!==e.at)throw Error();
  if(e.action==='custom'?!e.after.trim():e.after!==(e.action==='accept'?row.proposal:row.before))throw Error();
  // Earlier exports contain no reason. Preserve the original record when importing them.
  if(e.reason!==undefined&&(typeof e.reason!=='string'||!e.reason.trim()||e.reason.length>500))throw Error();
  entries.push(e);
 }
 return {rows,entries};
}
