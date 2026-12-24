import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
export function register(body,old,decisions={}){
 const rows=body.map(s=>s.paragraphs.map(p=>createHash('sha256').update(p.normalize()).digest('hex')));
 const previous=old?.rows.flat()??[];
 const reserved=new Set([...previous.map(x=>x.id),...(old?.retired??[])]);
 const used=new Set();
 const pending=new Set(Object.keys(decisions));
 let next=old?.next??1;
 const updated=rows.map((section,i)=>section.map((hash,j)=>{
  const key=(i+1)+'-'+(j+1),decision=decisions[key];
  const matches=previous.filter(r=>r.hash===hash);
  const same=old?.rows[i]?.[j];
  let id;
  if(decision!==undefined){
   pending.delete(key);
   if(decision!=='new'){
    assert(previous.some(r=>r.id===decision),'Unknown or retired ID '+decision);
    id=decision;
   }
  }else if(!old)id='p-'+key;
  else if(matches.length===1)id=matches[0].id;
  else if(matches.length>1&&same?.hash===hash&&JSON.stringify(rows)===JSON.stringify(old.rows.map(s=>s.map(r=>r.hash))))id=same.id;
  else throw Error('Explicit decision required for '+key+' (prior ID or new)');
  if(!id){do{id='p-0-'+next++;}while(reserved.has(id));}
  assert(!used.has(id)&&/^p-\d+-\d+$/.test(id),'Duplicate or invalid ID '+id);
  used.add(id);
  return {id,hash};
 }));
 const retired=[...(old?.retired??[])];
 for(const {id} of previous)if(!used.has(id)){
  assert.equal(decisions[id],'retire','Confirm removal of '+id);
  pending.delete(id);retired.push(id);
 }
 assert.equal(pending.size,0,'Unused paragraph decisions');
 return {next,rows:updated,retired};
}
