export type EventName='open'|'save'|'finish'|'empty'|'useful'|'miss'|'noanswer'|'noComparison'|'noPassage';
export function engage(event:EventName,slug=''){
 if(navigator.doNotTrack==='1'||(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl||!navigator.sendBeacon)return;
 try{navigator.sendBeacon('/api/maintenance/vitals',new Blob([JSON.stringify({event,slug,device:matchMedia('(max-width: 720px)').matches?'mobile':'desktop'})],{type:'application/json'}));}catch{/* Reading never depends on telemetry. */}
}
export function engagementRow(input:unknown,known:(slug:string)=>boolean){
 if(!input||typeof input!=='object')return null;
 const row=input as Record<string,unknown>;
 if(Object.keys(row).sort().join(',')!=='device,event,slug'||typeof row.slug!=='string'||typeof row.event!=='string'||(row.device!=='mobile'&&row.device!=='desktop'))return null;
 const article=['open','save','finish'].includes(row.event);
 if(article?!known(row.slug):!['empty','useful','miss','noanswer','noComparison','noPassage'].includes(row.event)||row.slug!=='')return null;
 return {page:'read/'+row.slug,metric:row.event,device:row.device,bucket:0};
}
