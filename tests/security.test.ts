import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { secureStaticHtml } from '../scripts/prepare-security';
import { secureResponse } from '../server/security';
test('prerender CSP permits exact framework scripts while rejecting injected inline scripts',()=>{
 const code='window.frameworkReady=true;';const html=secureStaticHtml('<html><head><script>'+code+'</script></head><body></body></html>');
 assert(html.includes("'sha256-"+createHash('sha256').update(code).digest('base64')+"'"));
 assert(!html.includes("script-src 'self' 'unsafe-inline'"));assert(!html.includes(createHash('sha256').update('alert(1)').digest('base64')));
 assert(html.indexOf('Content-Security-Policy')<html.indexOf('<script>'));
});
test('API security headers preserve private response status and no-store',async()=>{
 const response=secureResponse(new Request('https://zeauddinahmed.com/api/memories/admin'),new Response('{}',{status:403,headers:{'content-type':'application/json','Cache-Control':'private, no-store'}}));
 assert.equal(response.status,403);assert.equal(response.headers.get('X-Content-Type-Options'),'nosniff');assert.equal(response.headers.get('Strict-Transport-Security'),'max-age=31536000');assert.equal(response.headers.get('Cache-Control'),'private, no-store');
});
