const name='zea-offline-v5';
const files=['/offline/bengali.woff2','/offline/read','/offline/reader.js','/offline/reader.css','/offline/pen-192.png','/offline/pen-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(cache=>cache.addAll(files))));
self.addEventListener('activate',e=>e.waitUntil(Promise.all(['zea-offline-v2','zea-offline-v3'].map(old=>caches.delete(old))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(url.origin===location.origin&&event.request.method==='GET'&&!url.search&&/^\/offline\/art\/[a-z0-9-]+$/.test(url.pathname)){
  event.respondWith(caches.open('zea-art-1').then(async c=>await c.match(url.pathname)||new Response('',{status:404})));return;
 }
 if(url.origin!==location.origin||event.request.method!=='GET'||!files.includes(url.pathname)||url.search)return;
 event.respondWith(caches.open(name).then(async cache=>(await cache.match(url.pathname))||fetch(event.request)));
});
