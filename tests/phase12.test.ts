import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {snapshot,pack,unpack,replaceLibrary,validate} from '../lib/portable';
import {reviewPacket} from '../lib/review-twelve';
import {archiveMetadata} from '../lib/archiveMetadata';
import {parseShelf} from '../lib/shelf';
const slug=archiveMetadata[0].slug;
const known=new Set<string>(archiveMetadata.map(a=>a.slug));
const state={'zea-reader-v1':JSON.stringify({saved:[slug],theme:'night',size:20}),'zea-shelf-v2':JSON.stringify({history:[{slug,readAt:'2026-12-01',progress:.5,paragraph:'p-1-1'}],folders:{[slug]:'প্রথম'},favorites:['সমাজ']}),'zea-auto':'on','zea-gap':'1','zea-easy':'off','zea-searches-v1':'["/archive?q=test"]',['zea-notes-v1:'+slug]:JSON.stringify([{quote:'বাংলা',memo:'নোট',anchor:'#p-1-1'}]),['zea-copy:'+slug]:JSON.stringify({title:'নাম',citation:'১২',body:['পাঠ']})};
const password='synthetic round trip';
for(const pass of ['',password])test('portable recovery '+(pass?'locked':'plain'),async()=>{
 const raw=await pack(state,pass);
 if(pass){assert(!raw.includes('বাংলা'));await assert.rejects(unpack(raw,pass+'!',known));}
 assert.deepEqual(await unpack(raw,pass,known),state);
 assert.equal(parseShelf(state['zea-shelf-v2']).history[0].readAt,'2026-12-01');
});
for(const [name,value] of Object.entries({other:'true','zea-notes-v1:unknown':'[]','zea-searches-v1':'["//test"]','zea-easy':'maybe','zea-reader-v1':'{}','zea-shelf-v2':'{}',['zea-copy:'+slug]:'{}'}))test('reject '+name,()=>assert.throws(()=>validate({[name]:value},known)));
test('quota restores previous state, erasure respects nonreader keys',()=>{
 const storage=Object.assign(Object.create({getItem(this:Record<string,string>,k:string){return this[k];},setItem(this:Record<string,string>,k:string,v:string){if(v==='off')throw Error();this[k]=v;},removeItem(this:Record<string,string>,k:string){delete this[k];}}),{'zea-auto':'on',editor:'safe'});
 assert.throws(()=>replaceLibrary(storage,{'zea-gap':'1','zea-auto':'off'},known));
 assert.deepEqual(snapshot(storage),{'zea-auto':'on'});
 replaceLibrary(storage,{},known);assert.deepEqual(snapshot(storage),{});assert.equal(storage.editor,'safe');
});
test('review journal retains previous choices and excludes retained text',()=>{
 const source=JSON.parse(fs.readFileSync('reports/phase10/context.json','utf8'));
 const {rows}=reviewPacket(JSON.stringify({source,entries:[]}),known);
 assert(rows.length>=10);assert(!rows.some(r=>r.before==='তুল্য'));
 const row=rows[0],at=new Date().toISOString();
 const entries=[{id:row.id,at,action:'accept',after:row.proposal},{id:row.id,at,action:'undo',after:row.before}];
 assert.deepEqual(reviewPacket(JSON.stringify({source,entries}),known).entries,entries);
 assert.throws(()=>reviewPacket(JSON.stringify({source,entries:[{...entries[0],after:'changed'}]}),known));
});
