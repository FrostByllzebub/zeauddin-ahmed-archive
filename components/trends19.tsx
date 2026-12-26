import {popularTerms} from '../lib/engage';
import {archiveMetadata} from '../lib/archiveMetadata';
type Count={page:string;metric:string;device:string;count:number};
export function Trends({counts}:{counts:Count[]}){
 // Only aggregate already released groups. Do not reconstruct suppressed counts.
 const rows=counts.filter(c=>c.count>=10);
 const total=(key:string,device?:string)=>rows.filter(r=>r.metric===key&&(!device||device===r.device)).reduce((s,r)=>s+r.count,0);
 const terms=popularTerms.map((term,i)=>({term,empty:rows.filter(r=>r.metric==='zero'&&r.page==='read/search/'+i).reduce((s,r)=>s+r.count,0)})).filter(r=>r.empty).sort((a,b)=>b.empty-a.empty);
 const list=rows.filter(r=>r.metric==='open').map(r=>({work:archiveMetadata.find(a=>a.slug===r.page.slice(5)),count:r.count}));
 const n=(value:number)=>value?value.toLocaleString('bn'):'—';
 if(!rows.length)return null;
 return <details className="fold16"><summary>পাঠ, অনুসন্ধান ও সহায়কের ব্যবহার</summary>
 <p>এগুলো ঘটনার সংখ্যা। একই পাঠকের একাধিক ঘটনা থাকতে পারে। পর্যাপ্ত তথ্য না থাকলে ড্যাশ দেখানো হয়।</p>
 <p>লেখা খোলা · মোবাইল {n(total('open','mobile'))} · ডেস্কটপ {n(total('open','desktop'))}</p>
 <p>শেষ পর্যন্ত পড়া {n(total('finish'))} · সংরক্ষণ {n(total('save'))} · তুলনা {n(total('compare'))}</p>
 <p>সহায়কের উত্তর কাজে লেগেছে {n(total('useful'))} · কাজে লাগেনি {n(total('miss'))} · উত্তর মেলেনি {n(total('noanswer'))}</p>
 {!!terms.length&&<><h3>ফল পাওয়া যায়নি</h3><ul>{terms.map(t=><li key={t.term}>{t.term} · {n(t.empty)}</li>)}</ul></>}
 <p>গণনায় অন্তর্ভুক্ত আলাদা লেখা · {n(new Set(list.flatMap(r=>r.work?[r.work.slug]:[])).size)}</p></details>;
}
