import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseReaderState } from '../lib/reader-state';
test('reader storage tolerates unavailable, corrupt and untrusted stored values',()=>{
 assert.deepEqual(parseReaderState('{'),{saved:[],size:20,theme:'paper'});
 assert.deepEqual(parseReaderState(JSON.stringify({saved:['valid-slug','//evil','valid-slug',42],size:999,theme:'x',last:{slug:'../../bad',title:'bad',progress:1}})),{saved:['valid-slug'],size:20,theme:'paper'});
 assert.equal(parseReaderState(JSON.stringify({last:{slug:'article',title:'Title',progress:5}})).last?.progress,1);
 assert.equal(parseReaderState(JSON.stringify({saved:Array.from({length:120},(_,i)=>'article-'+i)})).saved.length,100);
});
