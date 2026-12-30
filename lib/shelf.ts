import {parseReaderState} from './reader-state';
export type Position={slug:string;progress:number;readAt?:string;paragraph?:string;offset?:number;character?:number};
export type Shelf={starred?:string[];history:Position[];folders:Record<string,string>;favorites:string[]};
const key='zea-shelf-v2';
export function parseShelf(value:string|null):Shelf{
 const empty={history:[],folders:{},favorites:[]};
 try{
 const s=JSON.parse(value||'{}');
 const valid=(x:unknown):x is string=>typeof x==='string'&&/^[a-z0-9-]{1,180}$/.test(x);
 const history:Position[]=Array.isArray(s.history)?s.history.filter((x:Position)=>valid(x?.slug)&&Number.isFinite(x.progress)&&x.progress>=0&&x.progress<=1).slice(0,1250).map((x:Position)=>({slug:x.slug,...(typeof x.readAt==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x.readAt)?{readAt:x.readAt}:{}),progress:x.progress,...(Number.isSafeInteger(x.character)&&x.character!>=0?{character:x.character}:{}),paragraph:/^p-\d+-\d+$/.test(x.paragraph||'')?x.paragraph:undefined,offset:Number.isFinite(x.offset)?Math.max(0,Math.min(1,x.offset!)):0})):[];
 const folders=Object.fromEntries(Object.entries(s.folders||{}).filter(([k,v])=>valid(k)&&typeof v==='string'&&v.length<=40).slice(0,100));
 const favorites=Array.isArray(s.favorites)?s.favorites.filter((v:unknown)=>typeof v==='string'&&v.length<60).slice(0,12):[];
 return { ...(Array.isArray(s.starred)?{starred:[...new Set<string>(s.starred.filter(valid))].slice(0,1250)}:{}),history,folders:folders as Record<string,string>,favorites};
 }catch{return empty;}
}
export function shelf(){try{return parseShelf(localStorage.getItem(key));}catch{return parseShelf(null);}}
export function storeShelf(s:Shelf){try{localStorage.setItem(key,JSON.stringify(s));return true;}catch{return false;}}
export function remember(item:Position){
 const s=shelf();s.history=[{...item,readAt:new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Dhaka"})},...s.history.filter(x=>x.slug!==item.slug)].slice(0,1250);return storeShelf(s);
}
export function importBookmarks(raw:string,known:Set<string>,current:string[]){
 if(raw.length>64000)throw Error();
 const data=JSON.parse(raw);
 if(!Array.isArray(data?.saved)||data.saved.length>100||data.saved.some((x:unknown)=>typeof x!=='string'||!known.has(x)))throw Error();
 const saved=[...new Set([...current,...parseReaderState(raw).saved])];
 if(saved.length>100)throw Error();
 return {saved,folders:Object.fromEntries(Object.entries(parseShelf(raw).folders).filter(([k])=>saved.includes(k)))};
}
