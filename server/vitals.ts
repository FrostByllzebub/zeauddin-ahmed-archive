import quality from './quality17.json' with {type:'json'};
import {engagementRow} from '../lib/engage';
import {getArticle} from '../lib/articles';
import { allowed,isEditor,rate,response,type MemoryEnv } from './memories';
import { validateVital,metricSteps,percentile75 } from '../lib/performance-policy';
export async function handleVitals(request:Request,env:MemoryEnv) {
 if(request.method==='GET'){
  if(!isEditor(request,env))return response(request,{error:'Forbidden'},403);
  const rows=await env.DB.prepare("SELECT page,device,metric,bucket,SUM(count) AS count FROM performance_counts WHERE page NOT LIKE 'read/%' AND day>=? GROUP BY page,device,metric,bucket").bind(new Date(Date.now()-28*86400000).toISOString().slice(0,10)).all<{page:string;device:string;metric:keyof typeof metricSteps;bucket:number;count:number}>();
  const groups=new Map<string,typeof rows.results>();for(const row of rows.results){const key=[row.page,row.device,row.metric].join(':');groups.set(key,[...(groups.get(key)||[]),row]);}
  const month=new URL(request.url).searchParams.get('period')==='month',now=new Date();
  const start=month?Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-1,1):Date.now()-27*86400000;
  const end=month?Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),1):Date.now()+86400000;
  const engagement=await env.DB.prepare("SELECT page,device,metric,SUM(count) AS count FROM performance_counts WHERE page LIKE 'read/%' AND day>=? AND day<? GROUP BY page,device,metric HAVING SUM(count)>=10 ORDER BY count DESC").bind(new Date(start).toISOString().slice(0,10),new Date(end).toISOString().slice(0,10)).all();
  return response(request,{quality:month?undefined:quality,engagement:engagement.results,periodDays:28,minimumSamples:20,method:'histogram upper bound at the 75th percentile',reports:[...groups].map(([group,values])=>({group,...percentile75(values,metricSteps[values[0].metric])}))});
 }
 if(request.method!=='POST')return response(request,{error:'Method not allowed'},405);
 if(!allowed(request) || !env.MEMORY_PRIVACY_KEY)return response(request,{error:'Forbidden'},403);
 if(Number(request.headers.get('content-length')||0)>1024)return response(request,{error:'Too large'},413);
 let body='';const reader=request.body?.getReader();if(reader){while(true){const {done,value}=await reader.read();if(done)break;body+=new TextDecoder().decode(value);if(body.length>1024){await reader.cancel();return response(request,{error:'Too large'},413);}}}
 let value;try{const input=JSON.parse(body);value=engagementRow(input,slug=>!!getArticle(slug))??validateVital(input);}catch{return response(request,{error:'Invalid'},400);}if(!value)return response(request,{error:'Invalid'},400);
 if(!await rate(request,env,'vitals'))return response(request,{error:'Rate limit'},429);
 const day=new Date().toISOString().slice(0,10);
 await env.DB.prepare('INSERT INTO performance_counts(day,page,device,metric,bucket,count) VALUES(?,?,?,?,?,1) ON CONFLICT(day,page,device,metric,bucket) DO UPDATE SET count=count+1').bind(day,value.page,value.device,value.metric,value.bucket).run();
 await env.DB.prepare('DELETE FROM performance_counts WHERE day<?').bind(new Date(Date.now()-90*86400000).toISOString().slice(0,10)).run();
 return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});
}
