import {notesPrefix,replaceLibrary,snapshot,validate,type Memo,type Snapshot} from './portable';
import {parseReaderState,READER_KEY} from './reader-state';
import {parseShelf,type Position} from './shelf';

const shelfKey='zea-shelf-v2', searches='zea-searches-v1';
export const exportKey='zea-library-export-v1';
type Conflict={id:string;slug:string;label:string;local:string;incoming:string};
type Decision={before:Snapshot;after:Snapshot};

function same(a:Snapshot,b:Snapshot){
 return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k]);
}

// Recheck the entire snapshot, including notes changed in another tab, at apply and undo time.
export function applyLibrary(storage:Storage,{before,after}:Decision,known:Set<string>):Decision{
 if(!same(snapshot(storage),before))throw Error('stale');
 // Never offer an undo that cannot restore the reader's previous snapshot.
 validate(before,known);
 replaceLibrary(storage,after,known);
 return {before:after,after:before};
}

function positionLabel(p:Position){
 const part=p.paragraph?.slice(2).split('-').map(n=>Number(n).toLocaleString('bn')).join('.');
 return [p.progress.toLocaleString('bn',{style:'percent'}),part&&'অনুচ্ছেদ '+part,p.character!=null&&'অক্ষর '+(p.character+1).toLocaleString('bn'),p.readAt].filter(Boolean).join(' · ');
}

// Old reader backups can contain a last position without any shelf history.
function read(data:Snapshot){
 const reader=parseReaderState(data[READER_KEY]), shelf=parseShelf(data[shelfKey]);
 const last=reader.last;
 if(last&&!shelf.history.some(h=>h.slug===last.slug)){
  const {slug,progress}=last;
  shelf.history.unshift({slug,progress});
 }
 if(new Set(shelf.history.map(p=>p.slug)).size!==shelf.history.length)throw Error('duplicate history');
 return {reader,shelf};
}

export function mergeLibrary(before:Snapshot,file:Snapshot,known:Set<string>,useFile:ReadonlySet<string>=new Set(),titles?:ReadonlyMap<string,string>){
 validate(before,known);validate(file,known);
 const current=read(before), imported=read(file);
 const conflicts:Conflict[]=[],after={...file,...before};
 // Absent local preferences mean the default is in use. Only a full
 // replacement should turn on auto-resume or change reading preferences.
 for(const key of ['zea-auto','zea-easy','zea-gap'])if(!(key in before))delete after[key];
 let additions=0,duplicates=0,variants=0;
 function union(local:string[],incoming:string[]){
  const set=new Set(local);
  for(const item of incoming){
   if(set.has(item))duplicates++;
   else{set.add(item);additions++;}
  }
  return [...set];
 }
 function choose(item:Conflict){
  conflicts.push(item);
  return useFile.has(item.id);
 }
 const saved=union(current.reader.saved,imported.reader.saved);
 const favorites=union(current.shelf.favorites,imported.shelf.favorites);
 const starred=union(current.shelf.starred||[],imported.shelf.starred||[]);
 const queries=union(JSON.parse(before[searches]||'[]'),JSON.parse(file[searches]||'[]'));
 if(file[searches])after[searches]=JSON.stringify(queries);

 const folders={...current.shelf.folders};
 for(const [slug,incoming] of Object.entries(imported.shelf.folders)){
  const local=folders[slug];
  if(!incoming)continue;
  if(!local){folders[slug]=incoming;additions++;}
  else if(local===incoming)duplicates++;
  else if(choose({id:'folder:'+slug,slug,label:'সংগ্রহ',local,incoming}))folders[slug]=incoming;
 }

 const positions=new Map(current.shelf.history.map(h=>[h.slug,h]));
 for(const h of imported.shelf.history){
  const {slug}=h, prior=positions.get(slug);
  if(!prior){positions.set(slug,h);additions++;}
  else if(prior.progress===h.progress&&prior.paragraph===h.paragraph&&prior.character===h.character&&(prior.offset||0)===(h.offset||0)){
   duplicates++;
   if((h.readAt||'')>(prior.readAt||''))positions.set(slug,h);
  }else if(choose({id:'position:'+slug,slug,label:'পড়ার অবস্থান',local:positionLabel(prior),incoming:positionLabel(h)})){
   positions.set(slug,h);
  }
 }
 // The stored Dhaka dates are ISO days. Stable sorting keeps local order on
 // ties and groups legacy positions with no date at the end.
 const history=[...positions.values()].sort((a,b)=>(b.readAt??'').localeCompare(a.readAt??''));
 if(file[shelfKey]||imported.reader.last&&(before[shelfKey]||history.length>1)){
  after[shelfKey]=JSON.stringify({history,folders,favorites,...(starred.length?{starred}:{})});
 }
 const latest=history[0];
 const title=latest&&(titles?.get(latest.slug)??[current.reader.last,imported.reader.last].find(last=>last?.slug===latest.slug)?.title);
 if(file[READER_KEY]||file[shelfKey]&&(before[READER_KEY]||title!==undefined)){
  const reader={...current.reader,saved};
  if(latest&&title!==undefined)reader.last={slug:latest.slug,title,progress:latest.progress};
  after[READER_KEY]=JSON.stringify(reader);
 }

 for(const [key,value] of Object.entries(file)){
  if(key.startsWith(notesPrefix)){
   const notes:Memo[]=JSON.parse(before[key]||'[]');
   const passage=(m:Memo)=>JSON.stringify([m.anchor,m.quote]);
   const identity=(m:Memo)=>JSON.stringify([m.anchor,m.quote,m.memo]);
   const passages=new Set(notes.map(passage)),ids=new Set(notes.map(identity));
   for(const item of JSON.parse(value) as Memo[]){
    if(ids.has(identity(item))){duplicates++;continue;}
    if(passages.has(passage(item)))variants++;
    notes.push(item);ids.add(identity(item));passages.add(passage(item));additions++;
   }
   after[key]=JSON.stringify(notes);
  }else if(key.startsWith('zea-copy:')){
   if(!before[key])additions++;
   else if(before[key]===value)duplicates++;
   else{
    const describe=(raw:string)=>JSON.parse(raw).body.length.toLocaleString('bn')+'টি অনুচ্ছেদ';
    if(choose({id:key,slug:key.slice(9),label:'অফলাইনের কপি',local:describe(before[key]),incoming:describe(value)}))after[key]=value;
   }
  }
 }
 // Refuse a too-large union instead of letting the reader parsers truncate it.
 const limits=[
  saved.length>100&&'সংরক্ষিত লেখা ১০০টি',Object.keys(folders).length>100&&'সংগ্রহে লেখা ১০০টি',
  favorites.length>12&&'প্রিয় বিষয় ১২টি',queries.length>20&&'সংরক্ষিত খোঁজ ২০টি',
  history.length>1250&&'ইতিহাস ১,২৫০টি',starred.length>1250&&'পছন্দের লেখা ১,২৫০টি'
 ].filter(Boolean);
 if(!limits.length)validate(after,known);
 return {before,after,additions,duplicates,variants,conflicts,limits};
}

// Only deliberate library edits trigger a reminder. Reading another paragraph should not.
export async function libraryDigest(data:Snapshot){
 const {saved}=parseReaderState(data[READER_KEY]);
 const {folders,favorites,starred=[]}=parseShelf(data[shelfKey]);
 const extra=Object.keys(data).filter(k=>k===searches||k.startsWith(notesPrefix)||k.startsWith('zea-copy:')).sort()
  .filter(k=>data[k]!=='[]').map(k=>[k,data[k]]);
 if(!(saved.length||Object.keys(folders).length||favorites.length||starred.length||extra.length))return '';
 const bytes=new TextEncoder().encode(JSON.stringify([saved,folders,favorites,starred,extra]));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
}
