import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
const [origin='https://zeauddinahmed.com',output]=process.argv.slice(2);
if(!output||fs.existsSync(output))throw Error('Choose a new output report; preserve baseline evidence.');
const routes=['/','/archive','/memories','/policies','/about','/articles/2026-12-13-shotto-bola-kintu-baron'];
const pages=[];
for(const route of routes){
 const started=performance.now();const r=await fetch(origin+route);const html=await r.text();
 if(r.status!==200)throw Error('Unexpected page status '+route+': '+r.status);
 pages.push({route,status:r.status,htmlBytes:Buffer.byteLength(html),gzipHtmlBytes:gzipSync(html).length,archiveRows:[...html.matchAll(/class="archive-article-link"/g)].length,images:[...html.matchAll(/<img\b[^>]*>/g)].map(m=>({sized:/\bwidth=/.test(m[0])&&/\bheight=/.test(m[0]),lazy:/loading="lazy"/.test(m[0])})),elapsedMs:Math.round(performance.now()-started)});
}
fs.mkdirSync(new URL('../reports/mobile-accessibility-performance/',import.meta.url),{recursive:true});
fs.writeFileSync(output,JSON.stringify({checkedAt:new Date().toISOString(),origin,pages,scope:'HTML response and deterministic gzip-size measurement, not network-transfer or Core Web Vitals certification. Timings are single unthrottled observations and not a benchmark.'},null,2)+'\n');
console.log(JSON.stringify(pages.map(({route,htmlBytes,gzipHtmlBytes,archiveRows})=>({route,htmlBytes,gzipHtmlBytes,archiveRows}))));
