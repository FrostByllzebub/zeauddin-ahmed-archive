'use client';
import {useState} from 'react';
type Row={title:string;slug:string;publication:string;publishedAt:string;publishedDateLabel:string};
const url=(r:Row)=>'https://zeauddinahmed.com/articles/'+r.slug;
const citation=(r:Row)=>'আহমেদ, জিয়াউদ্দীন। “'+r.title+'।” '+r.publication+', '+r.publishedDateLabel+'। '+url(r);
export function ExportSelection({rows}:{rows:Row[]}){
 const [message,set]=useState('');
 const ris=rows.map(r=>['TY  - NEWS','AU  - Ahmed, Zeauddin','TI  - '+r.title,'T2  - '+r.publication,'DA  - '+r.publishedAt.replaceAll('-','/'),'UR  - '+url(r),'ER  - '].join('\r\n')).join('\r\n\r\n');
 return <details className="export19"><summary>উদ্ধৃতির তথ্য ও পাঠতালিকা</summary>
 <ol>{rows.map(r=><li key={r.slug}>{citation(r)}</li>)}</ol>
 <div className="room-controls"><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(rows.map(citation).join('\n'));set('কপি হয়েছে।')}catch{set('ওপরের তথ্য নির্বাচন করে কপি করুন।')}}}>তথ্য কপি করুন</button>
 <a download="selected-columns.ris" href={'data:application/x-research-info-systems;charset=utf-8,'+encodeURIComponent(ris)}>RIS নামান</a>
 <button type="button" onClick={()=>window.print()}>তালিকা প্রিন্ট করুন</button></div>
 <p role="status">{message}</p></details>;
}
