import {READER_KEY,parseReaderState} from './reader-state';
import {parseShelf} from './shelf';

export type Snapshot=Record<string,string>;
export type Memo={quote:string;anchor:string;memo:string};
export const notesPrefix='zea-notes-v1:';
const shelfKey='zea-shelf-v2', searches='zea-searches-v1';
const choices:Record<string,string[]>={'zea-gap':['0.65','1','1.6'],'zea-auto':['on','off'],'zea-easy':['on','off']};
const fixed=[READER_KEY,shelfKey,searches,...Object.keys(choices)];
const owned=(k:string)=>fixed.includes(k)||/^(zea-notes-v1:|zea-copy:)[a-z0-9-]+$/.test(k);
export function snapshot(storage:Storage):Snapshot{
 return Object.fromEntries(Object.keys(storage).filter(owned).map(k=>[k,storage.getItem(k)!]));
}
function ensure(ok:unknown):asserts ok{if(!ok)throw Error('Invalid library');}
export function validate(data:Snapshot,known:Set<string>){
 ensure(data&&typeof data==='object'&&!Array.isArray(data));
 const text=(s:unknown)=>typeof s==='string';
 for(const [k,raw] of Object.entries(data)){
  ensure(owned(k)&&text(raw));
  if(fixed.includes(k)&&choices[k]){ensure(choices[k].includes(raw));continue;}
  const d=JSON.parse(raw);
  if(k===READER_KEY){
   const r=parseReaderState(raw);
   ensure(Array.isArray(d.saved)&&d.saved.length===r.saved.length&&r.saved.every(v=>known.has(v))&&(!d.last||r.last&&known.has(r.last.slug)));
   ensure(d.theme===r.theme&&d.size===r.size&&d.width===r.width&&d.spacing===r.spacing);
  }else if(k===shelfKey){
   const s=parseShelf(raw);
   if(d.starred!==undefined)ensure(Array.isArray(d.starred)&&s.starred?.length===d.starred.length&&s.starred!.every(v=>known.has(v)));
   ensure(s.history.length===d.history.length&&s.history.every(v=>known.has(v.slug))&&s.favorites.length===d.favorites.length);
   ensure(Object.keys(s.folders).length===Object.keys(d.folders).length&&Object.keys(s.folders).every(v=>known.has(v)));
  }else if(k===searches){
   ensure(Array.isArray(d)&&d.length<=20&&d.every(x=>text(x)&&x.startsWith('/archive?')));
  }else if(k.startsWith(notesPrefix)){
   ensure(known.has(k.slice(notesPrefix.length))&&Array.isArray(d)&&d.every(x=>text(x?.quote)&&text(x.memo)&&text(x.anchor)&&/^#[a-z0-9-]+$/i.test(x.anchor)));
  }else{
   ensure(known.has(k.slice(9))&&text(d.title)&&text(d.citation)&&Array.isArray(d.body)&&d.body.every(text));
  }
 }
 return data;
}
export function replaceLibrary(storage:Storage,next:Snapshot,known:Set<string>){
 validate(next,known);
 const old=snapshot(storage);
 function apply(data:Snapshot){
  for(const key of Object.keys(storage).filter(owned))storage.removeItem(key);
  for(const [key,value] of Object.entries(data))storage.setItem(key,value);
 }
 try{apply(next);}catch(error){apply(old);throw error;}
}
const encoder=new TextEncoder();
async function keyFor(secret:string,salt:Uint8Array<ArrayBuffer>){
 ensure(secret.length>=12);
 const k=await crypto.subtle.importKey('raw',encoder.encode(secret),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
function encode(buf:ArrayBuffer){
 const a=new Uint8Array(buf);let s='';
 for(let i=0;i<a.length;i+=16384)s+=String.fromCharCode(...a.subarray(i,i+16384));
 return btoa(s);
}
const decode=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export async function pack(data:Snapshot,password:string){
 const raw=JSON.stringify({format:'zea-library-1',data});
 if(!password)return raw;
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await keyFor(password,salt),encoder.encode(raw));
 return JSON.stringify({format:'zea-locked-1',salt:encode(salt.buffer),iv:encode(iv.buffer),cipher:encode(cipher)});
}
export async function unpack(raw:string,password:string,known:Set<string>){
 let file=JSON.parse(raw);
 if(file.format==='zea-locked-1'){
  const iv=decode(file.iv),salt=decode(file.salt);
  ensure(iv.length===12&&salt.length===16);
  file=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},await keyFor(password,salt),decode(file.cipher))));
 }
 ensure(file.format==='zea-library-1'&&Object.keys(file.data).length);
 return validate(file.data,known);
}
