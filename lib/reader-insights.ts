export type Total={page:string;metric:string;device:string;count:number};
export function totals(rows:Total[]){
 const byPage=new Map<string,Record<string,number>>();
 for(const row of rows){
  if(row.page==='read/'||row.page.startsWith('read/search/')||!row.page.startsWith('read/')||row.count<10)continue;
  const slug=row.page.slice(5),item=byPage.get(slug)||{};
  item[row.metric]=(item[row.metric]||0)+row.count;byPage.set(slug,item);
 }
 return [...byPage].map(([slug,metrics])=>({slug,metrics}));
}
