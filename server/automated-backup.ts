import {readBackup} from './backup';
import {response,type MemoryEnv} from './memories';

// A dedicated export-only credential. Never authorizes admin actions or restores.
export async function handleAutomatedBackup(request:Request,env:MemoryEnv){
 const expected=env.BACKUP_AUTOMATION_TOKEN;
 const supplied=request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
 if(!expected||!/^[a-f0-9]{64}$/.test(expected)||!supplied)return response(request,{error:'Forbidden'},403);
 const hash=async(s:string)=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
 const [a,b]=await Promise.all([hash(expected),hash(supplied)]);let difference=0;
 for(let i=0;i<a.length;i++)difference|=a[i]^b[i];
 if(difference)return response(request,{error:'Forbidden'},403);
 return readBackup(request,env);
}
