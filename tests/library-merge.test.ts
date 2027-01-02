import test from 'node:test';
import assert from 'node:assert/strict';
import {applyLibrary,exportKey,libraryDigest,mergeLibrary} from '../lib/library-merge';
import {snapshot,pack,unpack,type Snapshot} from '../lib/portable';
import {parseShelf} from '../lib/shelf';
import {parseReaderState} from '../lib/reader-state';

const known=new Set(['a','b','c']);
const reader='zea-reader-v1',shelf='zea-shelf-v2',note='zea-notes-v1:a',searches='zea-searches-v1',copy='zea-copy:a';
const state=(saved:string[],extra:object={})=>JSON.stringify({theme:'paper',size:20,saved,...extra});
const rack=(extra:object={})=>JSON.stringify({history:[],folders:{},favorites:[],...extra});
const annotation=(memo:string,anchor='#p-1-1')=>({anchor,quote:'বাংলা',memo});
function storage(data:Snapshot){
 return Object.assign(Object.create({
  getItem(this:Snapshot,k:string){return this[k]??null;},
  setItem(this:Snapshot,k:string,v:string){this[k]=v;},
  removeItem(this:Snapshot,k:string){delete this[k];}
 }),data) as Storage;
}
test('saved items keep local order and append new items once',()=>{
 const p=mergeLibrary({[reader]:state(['b','a'])},{[reader]:state(['a','c'])},known);
 assert.deepEqual(parseReaderState(p.after[reader]).saved,['b','a','c']);
 assert.equal(p.additions,1);assert.equal(p.duplicates,1);
});
test('new stars merge independently of the older topic list',()=>{
 const p=mergeLibrary({[shelf]:rack({favorites:['শিক্ষা']})},{[shelf]:rack({favorites:['শিক্ষা','সমাজ'],starred:['b']})},known);
 assert.deepEqual(parseShelf(p.after[shelf]),{history:[],folders:{},favorites:['শিক্ষা','সমাজ'],starred:['b']});
});
test('merging preserves both explicit settings and unset local defaults',()=>{
 const p=mergeLibrary({[reader]:state([],{theme:'night'}),'zea-gap':'1'},{[reader]:state([],{width:540,spacing:2.1}),'zea-gap':'1.6','zea-easy':'on','zea-auto':'on'},known);
 assert.equal(p.after['zea-gap'],'1');assert.equal(p.after['zea-easy'],undefined);assert.equal(p.after['zea-auto'],undefined);
 assert.deepEqual(parseReaderState(p.after[reader]),{theme:'night',size:20,saved:[]});
});
test('deduplication preserves independent notes and all variants on one quotation',()=>{
 const a=annotation('পুরোনো'),b=annotation('নতুন'),c=annotation('নতুন','#p-1-3');
 const p=mergeLibrary({[note]:JSON.stringify([a])},{[note]:JSON.stringify([a,b,b,c])},known);
 assert.deepEqual(JSON.parse(p.after[note]),[a,b,c]);assert.equal(p.variants,1);
 assert.equal(p.duplicates,2);assert.equal(p.additions,2);
});
test('a conflicting position is selectable without changing the folder choice',()=>{
 const a={slug:'a',progress:.2,paragraph:'p-1-1',offset:.1},b={...a,progress:.6,paragraph:'p-1-5',offset:.8};
 const before={[shelf]:rack({folders:{a:'দৈনিক'},history:[a]}),[reader]:state(['a'],{last:{slug:'a',progress:.2,title:'নাম'}})};
 const file={[shelf]:rack({folders:{a:'পরে'},history:[b]})};
 const local=mergeLibrary(before,file,known),picked=mergeLibrary(before,file,known,new Set(['position:a']));
 assert.equal(local.conflicts.length,2);assert.deepEqual(parseShelf(local.after[shelf]).history,[a]);
 assert.deepEqual(parseShelf(picked.after[shelf]).history,[b]);assert.equal(parseReaderState(picked.after[reader]).last?.progress,.6);
 assert.equal(parseShelf(picked.after[shelf]).folders.a,'দৈনিক');
 assert.equal(parseShelf(mergeLibrary(before,file,known,new Set(['folder:a'])).after[shelf]).folders.a,'পরে');
});
test('older single-position information survives new multi-article history',()=>{
 const p=mergeLibrary({[reader]:state([],{last:{slug:'a',title:'প্রথম',progress:.3}})},{[shelf]:rack({history:[{slug:'b',progress:.7}]})},known);
 assert.deepEqual(parseShelf(p.after[shelf]).history.map(h=>[h.slug,h.progress]),[['a',.3],['b',.7]]);
});
test('identical reading positions keep the more recent day',()=>{
 const h=(readAt:string)=>rack({history:[{slug:'a',progress:.7,readAt}]});
 const p=mergeLibrary({[shelf]:h('2026-01-01')},{[shelf]:h('2026-02-01')},known);
 assert.deepEqual(p.conflicts,[]);assert.equal(parseShelf(p.after[shelf]).history[0].readAt,'2026-02-01');
});
test('newer imported reading comes first and supplies the resume link',()=>{
 const earlier={slug:'a',progress:.3,readAt:'2026-01-01'},later={slug:'b',progress:.7,readAt:'2026-10-31'};
 const before={[reader]:state([],{last:{...earlier,title:'আগে'}}),[shelf]:rack({history:[earlier]})};
 const file={[shelf]:rack({history:[later]})};
 const p=mergeLibrary(before,file,known,new Set(),new Map([['b','পরে']]));
 assert.deepEqual(parseShelf(p.after[shelf]).history.map(h=>h.slug),['b','a']);
 assert.deepEqual(parseReaderState(p.after[reader]).last,{slug:'b',title:'পরে',progress:.7});
});
test('same-day positions keep their order and undated history stays undated at the end',()=>{
 const first={slug:'a',progress:.3,readAt:'2026-10-31'},second={...first,slug:'b'};
 const legacy={slug:'c',progress:.4};
 const before={[shelf]:rack({history:[legacy,first]}),[reader]:state([],{last:{...first,title:'প্রথম'}})};
 const file={[shelf]:rack({history:[second]}),[reader]:state([],{last:{...second,title:'দ্বিতীয়'}})};
 const p=mergeLibrary(before,file,known);
 const history=parseShelf(p.after[shelf]).history;
 assert.deepEqual(history.map(h=>h.slug),['a','b','c']);
 assert.equal(history[2].readAt,undefined);
 assert.equal(parseReaderState(p.after[reader]).last?.slug,'a');
});
test('offline copies with different contents stay separate until the reader chooses',()=>{
 const offline=(v:string)=>JSON.stringify({title:'নাম',citation:'লেখক',body:[v]});
 const before={[copy]:offline('ক')},file={[copy]:offline('খ')};
 assert.equal(mergeLibrary(before,file,known).after[copy],before[copy]);
 assert.equal(mergeLibrary(before,file,known,new Set([copy])).after[copy],file[copy]);
});
test('saved searches merge once without modifying their parameters',()=>{
 const p=mergeLibrary({[searches]:'["/archive?q=test"]'},{[searches]:'["/archive?q=test","/archive?q=test&year=2019"]'},known);
 assert.deepEqual(JSON.parse(p.after[searches]),['/archive?q=test','/archive?q=test&year=2019']);
});
test('overlapping topic and search caps prevent partial import',()=>{
 const topics=Array.from({length:12},(_,i)=>String(i)),urls=Array.from({length:20},(_,i)=>'/archive?q='+i);
 const before={[shelf]:rack({favorites:topics}),[searches]:JSON.stringify(urls)};
 const p=mergeLibrary(before,{[shelf]:rack({favorites:['নতুন']}),[searches]:'["/archive?q=new"]'},known);
 const local=storage(before);
 assert.equal(p.limits.length,2);assert.throws(()=>applyLibrary(local,p,known));
 assert.deepEqual(snapshot(local),before);
});
test('bookmark overflow does not silently drop the 101st article',()=>{
 const ids=Array.from({length:101},(_,i)=>'slug-'+i);
 const p=mergeLibrary({[reader]:state(ids.slice(0,100))},{[reader]:state(ids.slice(100))},new Set(ids));
 assert.equal(p.limits.length,1);assert.equal(JSON.parse(p.after[reader]).saved.length,101);
});
test('unknown articles and unrelated storage keys are rejected',()=>{
 const invalid:Snapshot[]=[{[reader]:state(['unknown'])},{[exportKey]:'{}'},{editor:'private'}];
 for(const data of invalid){
  assert.throws(()=>mergeLibrary({},data,known));
 }
});
test('duplicate history for one work cannot overwrite a position silently',()=>{
 assert.throws(()=>mergeLibrary({},{[shelf]:rack({history:[{slug:'a',progress:.2},{slug:'a',progress:.7}]})},known));
});
test('undo returns exact previous bytes and preserves unrelated data',()=>{
 const before={[reader]:state(['a'])},s=storage({...before,editor:'private',[exportKey]:'timestamp'});
 const undo=applyLibrary(s,mergeLibrary(before,{[reader]:state(['b'])},known),known);
 assert.deepEqual(parseReaderState(s[reader]).saved,['a','b']);
 applyLibrary(s,undo,known);assert.deepEqual(snapshot(s),before);
 assert.equal(s.editor,'private');assert.equal(s[exportKey],'timestamp');
});
test('a concurrent change blocks a stale preview',()=>{
 const s=storage({}),p=mergeLibrary({},{[reader]:state(['a'])},known);
 s[note]='[]';assert.throws(()=>applyLibrary(s,p,known),/stale/);assert.deepEqual(snapshot(s),{[note]:'[]'});
});
test('undo refuses to overwrite a subsequent edit',()=>{
 const s=storage({}),undo=applyLibrary(s,{before:{},after:{[reader]:state(['b'])}},known);
 s[reader]=state(['b','c']);assert.throws(()=>applyLibrary(s,undo,known),/stale/);
 assert.equal(s[reader],state(['b','c']));
});
test('a failed merge rolls back all modified storage keys',()=>{
 const before={[reader]:state(['a'])},s=storage(before),write=s.setItem.bind(s);
 Object.defineProperty(s,'setItem',{value:(k:string,v:string)=>{if(k===note)throw Error('quota');write(k,v);}});
 assert.throws(()=>applyLibrary(s,mergeLibrary(before,{[reader]:state(['b']),[note]:'[]'},known),known),/quota/);
 assert.deepEqual(snapshot(s),before);
});
test('reminders ignore routine progress and detect deliberate changes',async()=>{
 const before={[reader]:state(['a'])};
 assert.equal(await libraryDigest({[reader]:state([])}),'');
 assert.equal(await libraryDigest(before),await libraryDigest({...before,[shelf]:rack({history:[{slug:'a',progress:.2}]})}));
 assert.notEqual(await libraryDigest(before),await libraryDigest({...before,[note]:JSON.stringify([annotation('ক')])}));
});
test('encrypted import goes through the same preview and keeps the original data untouched',async()=>{
 const source={[reader]:state(['a'])},file={[reader]:state(['b'])},secret='synthetic password';
 const p=mergeLibrary(source,await unpack(await pack(file,secret),secret,known),known);
 assert.deepEqual(parseReaderState(p.after[reader]).saved,['a','b']);
 assert.equal(source[reader],state(['a']));assert.equal(file[reader],state(['b']));
});
test('a note-only import leaves the original reader and shelf bytes intact',()=>{
 const before={[reader]:state(['a']),[shelf]:rack({history:[{slug:'a',progress:.35}]})};
 const file={[note]:JSON.stringify([annotation('নতুন')])};
 assert.deepEqual(mergeLibrary(before,file,known).after,{...before,...file});
});
test('a previous backup without a shelf keeps both last positions when combined',()=>{
 const prior=(slug:string)=>state([],{last:{slug,title:slug,progress:.5}});
 const plan=mergeLibrary({[reader]:prior('a')},{[reader]:prior('b')},known);
 assert.deepEqual(parseShelf(plan.after[shelf]).history.map(h=>h.slug),['a','b']);
 assert.equal(parseReaderState(plan.after[reader]).last?.slug,'a');
});

test('replacement refuses to overwrite a valid local note if retired items would break undo',()=>{
 const before={[reader]:state(['retired']),[note]:JSON.stringify([annotation('Keep this local note')])};
 const s=storage(before);
 assert.throws(()=>applyLibrary(s,{before,after:{[reader]:state(['a'])}},known),/Invalid library/);
 assert.deepEqual(snapshot(s),before);
});
