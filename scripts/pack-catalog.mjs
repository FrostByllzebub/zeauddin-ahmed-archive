// Runtime input only. The full editorial source remains available to all checks.
import {articles} from '../lib/articles.ts';
import {brotliCompressSync,brotliDecompressSync,constants} from 'node:zlib';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const dir='.sites-runtime/catalog-v1';
fs.mkdirSync(dir,{recursive:true});
const batches=[];
for(let i=0;i<articles.length;i+=24){
 const text=JSON.stringify(articles.slice(i,i+24));
 const file=dir+'/'+createHash('sha256').update(text).digest('hex');
 if(!fs.existsSync(file))fs.writeFileSync(file,brotliCompressSync(text,{params:{[constants.BROTLI_PARAM_QUALITY]:7}}));
 const data=fs.readFileSync(file);
 assert.equal(brotliDecompressSync(data).toString(),text);
 batches.push(data.toString('base64'));
}
fs.writeFileSync(dir+'/runtime.js',`import {brotliDecompressSync} from 'node:zlib';
import {Buffer} from 'node:buffer';
export const articles=${JSON.stringify(batches)}.flatMap(data=>JSON.parse(brotliDecompressSync(Buffer.from(data,'base64')).toString()));
const bySlug=new Map(articles.map(a=>[a.slug,a]));
export const getArticle=slug=>bySlug.get(slug);`);
console.log('Verified compressed catalog records',articles.length);
