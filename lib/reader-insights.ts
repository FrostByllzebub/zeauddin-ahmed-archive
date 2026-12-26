export type Total={page:string;metric:string;device:string;count:number};
export function priorities(rows:Total[]){
 const sum=(...keys:string[])=>rows.reduce((n,r)=>r.count>=10&&keys.includes(r.metric)?n+r.count:n,0);
 const actions:[string,number][]=[['লিংক পরীক্ষা',sum('broken')],['খোঁজের শব্দ পর্যালোচনা',sum('zero')],['উত্তর ও উদ্ধৃতি পরীক্ষা',sum('miss','noanswer')]];
 return actions.filter(([,count])=>count>0).sort((a,b)=>b[1]-a[1]);
}
export function totals(rows:Total[]){
 const byPage=new Map<string,Record<string,number>>();
 for(const row of rows){
  if(row.page==='read/'||row.page.startsWith('read/search/')||!row.page.startsWith('read/')||row.count<10)continue;
  const slug=row.page.slice(5),item=byPage.get(slug)||{};
  item[row.metric]=(item[row.metric]||0)+row.count;byPage.set(slug,item);
 }
 return [...byPage].map(([slug,metrics])=>({slug,metrics}));
}
