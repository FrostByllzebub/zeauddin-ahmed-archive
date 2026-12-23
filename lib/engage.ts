export const popularTerms=['ব্যাংক','অর্থনীতি','মূল্যস্ফীতি','মুক্তিযুদ্ধ','ধর্ম','রাজনীতি','নির্বাচন','সমাজ','বাংলাদেশ','শিক্ষা','ইতিহাস','রোহিঙ্গা','দুর্নীতি','টাকা','বাজেট','সংস্কৃতি'];
const categories=['compare','summary','passage','lookup','broken'];
export type EventName='compare'|'summary'|'passage'|'lookup'|'broken'|'search'|'zero'|'open'|'save'|'finish'|'empty'|'useful'|'miss'|'noanswer'|'noComparison'|'noPassage'|'bookDownload'|'compareRead';
export function engage(event:EventName,slug=''){
 if(navigator.doNotTrack==='1'||(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl||!navigator.sendBeacon)return;
 try{navigator.sendBeacon('/api/maintenance/vitals',new Blob([JSON.stringify({event,slug,device:matchMedia('(max-width: 720px)').matches?'mobile':'desktop'})],{type:'application/json'}));}catch{/* Reading never depends on telemetry. */}
}
export function engagementRow(input:unknown,known:(slug:string)=>boolean){
 if(!input||typeof input!=='object')return null;
 const row=input as Record<string,unknown>;
 if(Object.keys(row).sort().join(',')!=='device,event,slug'||typeof row.slug!=='string'||typeof row.event!=='string'||(row.device!=='mobile'&&row.device!=='desktop'))return null;
 const article=['open','save','finish'].includes(row.event);
 if((row.event==='search'||row.event==='zero')&&popularTerms.some((_,i)=>String(i)===row.slug))return {page:'read/search/'+row.slug,metric:row.event,device:row.device,bucket:0};
 if(article?!known(row.slug):![...categories,'empty','useful','miss','noanswer','noComparison','noPassage','bookDownload','compareRead'].includes(row.event)||row.slug!=='')return null;
 return {page:'read/'+row.slug,metric:row.event,device:row.device,bucket:0};
}
