export const metricSteps={LCP:250,INP:50,CLS:.05};
export function validateVital(value:unknown) {
 if(!value || typeof value!=='object')return null;
 const d=value as Record<string,unknown>;
 if(!['home','archive','article'].includes(String(d.page)) || !['mobile','desktop'].includes(String(d.device)) || !Object.hasOwn(metricSteps,String(d.metric)) || typeof d.value!=='number' || !Number.isFinite(d.value) || d.value<0)return null;
 const metric=d.metric as keyof typeof metricSteps;
 const maximum=metric==='CLS'?5:60000;if(d.value>maximum)return null;
 return {page:String(d.page),device:String(d.device),metric,bucket:Math.ceil(d.value/metricSteps[metric])};
}
export function percentile75(rows:Array<{bucket:number;count:number}>,step:number) {
 const total=rows.reduce((n,r)=>n+r.count,0);if(total<20)return {samples:total,p75UpperBound:null};
 const target=Math.ceil(total*.75);let cumulative=0;
 for(const row of [...rows].sort((a,b)=>a.bucket-b.bucket)){cumulative+=row.count;if(cumulative>=target)return {samples:total,p75UpperBound:Number((row.bucket*step).toFixed(3))};}
 return {samples:total,p75UpperBound:null};
}
