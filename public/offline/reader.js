if('serviceWorker' in navigator)navigator.serviceWorker.register('/offline/sw.js').catch(()=>{});
const themeButton=document.querySelector('.day-switch');
function applyTheme(theme){
 const night=theme==='night';
 document.documentElement.dataset.readerTheme=night?'night':theme==='sepia'?'sepia':'paper';
 themeButton.textContent=night?'☀ দিন':'☾ রাত';
 themeButton.setAttribute('aria-label',night?'দিনের মোড চালু করুন':'রাতের মোড চালু করুন');
}
function themeSync(){
 try{applyTheme(JSON.parse(localStorage.getItem('zea-reader-v1')||'{}').theme);}catch{applyTheme('paper');}
}
themeSync();
window.addEventListener('storage',themeSync);
themeButton.onclick=()=>{
 const theme=document.documentElement.dataset.readerTheme==='night'?'paper':'night';
 applyTheme(theme);
 try{
  const state=JSON.parse(localStorage.getItem('zea-reader-v1')||'{}');
  localStorage.setItem('zea-reader-v1',JSON.stringify({saved:[],size:20,...state,theme}));
 }catch{themeButton.title='শুধু এই পাতায় রং বদলেছে';}
};
const root=document.getElementById('books');
const add=(parent,tag,text)=>{const element=document.createElement(tag);element.textContent=text;parent.append(element);return element;};
function render(){
 root.replaceChildren();
 const search=add(root,'input','');search.type='search';search.placeholder='শিরোনাম বা লেখা খুঁজুন';search.setAttribute('aria-label',search.placeholder);
 search.addEventListener('input',()=>{for(const row of root.querySelectorAll('details'))row.hidden=!row.textContent.normalize().includes(search.value.trim().normalize());});
 for(const key of Object.keys(localStorage).filter(k=>/^zea-copy:[a-z0-9-]+$/.test(k)).sort().reverse()){
  try{
   const book=JSON.parse(localStorage.getItem(key));
   const row=add(root,'details','');
   add(row,'summary',book.title);
   const art='/offline/art/'+key.slice(9);
   if('caches' in window)caches.open('zea-art-1').then(c=>c.match(art)).then(hit=>{
    if(hit&&navigator.serviceWorker?.controller){const img=document.createElement('img');img.alt='';img.src=art;row.querySelector('summary').after(img);}
   }).catch(()=>{});
   add(row,'p',book.citation);
   for(const p of book.body)add(row,'p',p);
   add(row,'a','মূল লেখা').href='/articles/'+key.slice(9);
   add(row,'button','অফলাইন কপি সরান').onclick=()=>{localStorage.removeItem(key);if('caches' in window)caches.open('zea-art-1').then(c=>c.delete(art)).catch(()=>{});render();usage('এই যন্ত্রে');};
  }catch{continue;}
 }
 if(!root.querySelector("details"))add(root,'p','কোনো লেখা রাখা হয়নি। লেখার পাতায় “অফলাইনে রাখুন” চাপুন।');
}
render();

const meter=document.getElementById('storage'),refresh=document.getElementById('refresh');
const keys=()=>Object.keys(localStorage).filter(k=>/^zea-copy:[a-z0-9-]+$/.test(k));
async function usage(message=''){
 const mb=n=>(n/1048576).toLocaleString('bn',{maximumFractionDigits:2})+' মেগাবাইট';
 let text=message+' · '+keys().length.toLocaleString('bn')+'টি কপি · পাঠের আকার '+mb(new Blob(keys().map(k=>localStorage.getItem(k))).size);
 try{const {quota,usage}=await navigator.storage.estimate();if(quota)text+=' · ব্রাউজারে আনুমানিক খালি জায়গা '+mb(quota-usage);}catch{}
 meter.textContent=text;
}
usage('এই যন্ত্রে');
refresh.onclick=async()=>{
 refresh.disabled=true;let updated=0,failed=0,missing=0;
 try{
 for(const key of keys()){
  const slug=key.slice(9),raw=localStorage.getItem(key);
  try{
   const r=await fetch('/articles/'+slug,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw Error();
   const template=document.createElement('template');template.innerHTML=await r.text();
   const doc=template.content;
   const title=doc.querySelector('h1')?.textContent?.trim();
   const body=Array.from(doc.querySelectorAll('.article-body p[id]'),p=>p.textContent);
   if(!title||!body.length||localStorage.getItem(key)!==raw)throw Error();
   const book=JSON.parse(raw);
   localStorage.setItem(key,JSON.stringify({title,citation:book.citation.replace(book.title,title),body}));updated++;
   try{
    const src=doc.querySelector('.article-hero img')?.getAttribute('src')||'';
    if(!/^\/articles\/[a-zA-Z0-9_/-]+\.(webp|png|jpg|jpeg)$/.test(src))throw Error();
    const art=await fetch(src,{cache:'reload',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!art.ok||!art.headers.get('content-type')?.startsWith('image/')||!localStorage.getItem(key))throw Error();
    await (await caches.open('zea-art-1')).put('/offline/art/'+slug,art);
   }catch{missing++;}
  }catch{failed++;if(!navigator.onLine)break;}
 }
 render();await usage('হালনাগাদ হয়েছে '+updated.toLocaleString('bn')+'টি · ব্যর্থ '+failed.toLocaleString('bn')+'টি · প্রচ্ছদ পাওয়া যায়নি '+missing.toLocaleString('bn')+'টি');
 }finally{refresh.disabled=false;}
};
