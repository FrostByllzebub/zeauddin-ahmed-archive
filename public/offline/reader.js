if('serviceWorker' in navigator)navigator.serviceWorker.register('/offline/sw.js').catch(()=>{});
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
   add(row,'p',book.citation);
   for(const p of book.body)add(row,'p',p);
   add(row,'a','মূল লেখা').href='/articles/'+key.slice(9);
   add(row,'button','অফলাইন কপি সরান').onclick=()=>{localStorage.removeItem(key);render();};
  }catch{continue;}
 }
 if(!root.querySelector("details"))add(root,'p','কোনো লেখা রাখা হয়নি। লেখার পাতায় “অফলাইনে রাখুন” চাপুন।');
}
render();
