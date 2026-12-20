import { isEditor,response,type MemoryEnv } from './memories';
import { backupTables } from '../lib/backup-contract.mjs';
// Owner-only read/export. Never accepts restore SQL or writes to production.
const tables=backupTables;
export async function handleBackup(request:Request,env:MemoryEnv) {
 if(!isEditor(request,env))return response(request,{error:'Forbidden'},403);
 return readBackup(request,env);
}
// Export transport shared by owner UI and the narrowly scoped automation route.
export async function readBackup(request:Request,env:MemoryEnv) {
 if(request.method!=='GET')return response(request,{error:'Method not allowed'},405);
 const url=new URL(request.url);
 if(url.searchParams.has('key')){
  const key=url.searchParams.get('key')!;if(!key || key.length>1024)return response(request,{error:'Invalid key'},400);
  const object=await env.BUCKET.get(key);if(!object)return response(request,{error:'Not found'},404);
  return new Response(object.body,{headers:{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="private-object.bin"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }
 if(url.searchParams.has('objects')){
  const options:R2ListOptions={limit:100,include:['httpMetadata','customMetadata'],cursor:url.searchParams.get('cursor')||undefined};
  const listing=await env.BUCKET.list(options);
  return response(request,{objects:listing.objects.map(o=>({key:o.key,size:o.size,etag:o.etag,uploaded:o.uploaded,httpMetadata:o.httpMetadata,customMetadata:o.customMetadata})),cursor:listing.truncated?listing.cursor:null});
 }
 // Each table is bounded. Refuse a partial export rather than label one a full backup.
 const results=await env.DB.batch<Record<string,unknown>>([env.DB.prepare("SELECT name,type,sql,tbl_name FROM sqlite_master WHERE type IN ('table','index') AND sql IS NOT NULL"),...tables.map(table=>env.DB.prepare(`SELECT * FROM "${table}" LIMIT 1001`))]);
 const schema=results[0].results.filter(row=>tables.includes(String(row.name)) || (row.type==='index' && tables.includes(String(row.tbl_name))));
 const data=Object.fromEntries(tables.map((name,i)=>[name,results[i+1].results]));
 if(Object.values(data).some(rows=>rows.length>1000))return response(request,{error:'Export requires paginated maintenance; table exceeds 1000 records'},409);
 const body=JSON.stringify({format:1,createdAt:new Date().toISOString(),expectedTables:tables,rowCounts:Object.fromEntries(Object.entries(data).map(([name,rows])=>[name,rows.length])),schema,tables:data});
 if(new TextEncoder().encode(body).length>24*1024*1024)return response(request,{error:'Export exceeds bounded size'},409);
 return new Response(body,{headers:{'Content-Type':'application/json','Content-Disposition':'attachment; filename="private-database-backup.json"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
