const name='zea-offline-v1';
const files=['/offline/read','/offline/reader.js','/offline/reader.css','/offline/pen-192.png','/offline/pen-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(cache=>cache.addAll(files))));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(url.origin!==location.origin||event.request.method!=='GET'||!files.includes(url.pathname)||url.search)return;
 event.respondWith(caches.open(name).then(async cache=>(await cache.match(url.pathname))||fetch(event.request)));
});
