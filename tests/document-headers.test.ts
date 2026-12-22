import assert from 'node:assert/strict';import test from 'node:test';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL} from 'node:url';
import {prepareDocumentHeaders} from '../scripts/prepare-document-headers';import {secureStaticHtml} from '../scripts/prepare-security';
test('static-first hosting serves exact prerendered documents through protected Worker routes',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'archive-header-route-'));
 try {
  fs.mkdirSync(path.join(root,'dist/client'),{recursive:true});fs.mkdirSync(path.join(root,'dist/server'),{recursive:true});fs.writeFileSync(path.join(root,'package.json'),'{"type":"module"}');
  fs.mkdirSync(path.join(root,'lib'));fs.mkdirSync(path.join(root,'release'));
  fs.writeFileSync(path.join(root,'lib/release-build.json'),JSON.stringify({fingerprint:'a'.repeat(64)}));
  fs.writeFileSync(path.join(root,'release/environments.json'),JSON.stringify({staging:{origin:'https://staging.example.org'}}));
  const body=secureStaticHtml('<html><head><script>window.ready=true;</script></head><body>Article</body></html>');
  fs.writeFileSync(path.join(root,'dist/client/index.html'),body);fs.writeFileSync(path.join(root,'dist/client/feed.xml'),'<rss/>');fs.writeFileSync(path.join(root,'dist/server/index.js'),'export default {fetch:()=>new Response("fallback",{status:418})};');
  fs.writeFileSync(path.join(root,'dist/client/robots.txt'),'User-agent: *\nAllow: /\n');
  const result=prepareDocumentHeaders(root);assert.equal(result.documents,3);assert(!fs.existsSync(path.join(root,'dist/client/index.html')));assert(!fs.existsSync(path.join(root,'dist/client/robots.txt')));
  const worker=(await import(pathToFileURL(path.join(root,'dist/server/index.js')).href)).default;
  const response=await worker.fetch(new Request('https://zeauddinahmed.com/'),{},{});assert.equal(await response.text(),body);assert.equal(response.headers.get('X-Content-Type-Options'),'nosniff');assert(response.headers.get('Content-Security-Policy').includes("script-src 'self' 'sha256-"));assert(response.headers.get('Content-Security-Policy').includes('frame-ancestors'));assert(response.headers.get('Strict-Transport-Security'));
  const head=await worker.fetch(new Request('https://zeauddinahmed.com/',{method:'HEAD'}),{},{});assert.equal(await head.text(),'');
  assert.equal((await worker.fetch(new Request('https://zeauddinahmed.com/',{headers:{'If-None-Match':head.headers.get('ETag')}}),{},{})).status,304);
  assert.equal((await worker.fetch(new Request('https://zeauddinahmed.com/index.html?q=test'),{},{})).headers.get('Location'),'/?q=test');
  assert.equal((await worker.fetch(new Request('https://zeauddinahmed.com/feed.xml'),{},{})).headers.get('Content-Type'),'application/rss+xml; charset=utf-8');
  assert.equal((await worker.fetch(new Request('https://zeauddinahmed.com/missing'),{},{})).status,418);
  assert.equal((await worker.fetch(new Request('https://zeauddinahmed.com/',{headers:{RSC:'1'}}),{},{})).status,418);
  const stage=await worker.fetch(new Request('https://staging.example.org/'),{},{});assert.equal(await stage.text(),body);assert.equal(stage.headers.get('X-Archive-Environment'),'staging');assert.equal(stage.headers.get('X-Release-Fingerprint'),'a'.repeat(64));assert.equal(stage.headers.get('X-Robots-Tag'),'noindex, nofollow, noarchive');assert.equal(stage.headers.get('Cache-Control'),'private, no-store');
  assert.equal((await worker.fetch(new Request('https://staging.example.org/',{headers:{'If-None-Match':head.headers.get('ETag')}}),{},{})).status,200);
  assert((await (await worker.fetch(new Request('https://staging.example.org/robots.txt'),{},{})).text()).includes('Disallow: /'));
  assert((await (await worker.fetch(new Request('https://zeauddinahmed.com/robots.txt'),{},{})).text()).includes('Allow: /'));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
