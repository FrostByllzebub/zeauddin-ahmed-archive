import type { MemoryEnv } from './memories';

// Fixed categories only: never log URLs, query strings, identifiers, bodies or errors.
export function routeCategory(request: Request) {
  const path = new URL(request.url).pathname;
  if (path === '/api/health') return 'health';
  if (path === '/api/archive-assistant') return 'archive_assistant';
  if (path === '/api/memories' && request.method === 'POST') return 'memory_submission';
  if (path.startsWith('/api/memories')) return 'memory_service';
  if (path.startsWith('/api/editorial-requests')) return 'editorial_service';
  if (path.startsWith('/api/maintenance')) return 'maintenance';
  if (path.startsWith('/api/')) return 'public_api';
  return 'document';
}

export async function observeRequest(request: Request, handle: () => Promise<Response>, log: (event: string) => void = console.error) {
  let response: Response;
  try { response = await handle(); }
  catch { response = new Response(JSON.stringify({error:'Service temporarily unavailable'}), {status:503,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}}); }
  if (response.status >= 500) log(JSON.stringify({event:'production_failure',route:routeCategory(request),status:response.status,method:['GET','POST','HEAD'].includes(request.method)?request.method:'OTHER'}));
  return response;
}

export async function healthResponse(request: Request, env: MemoryEnv) {
  if(request.method !== 'GET') return new Response(null,{status:405,headers:{Allow:'GET','Cache-Control':'no-store'}});
  let ok=false;
  try {
    if(env.MEMORY_PRIVACY_KEY && env.MEMORY_EDITOR_EMAIL) {
      await Promise.all([env.DB.prepare('SELECT 1 AS ok').first(),env.BUCKET.list({limit:1})]);
      ok=true;
    }
  } catch { /* no private storage details in the public response or logs */ }
  return new Response(JSON.stringify({ok,service:'archive',checkedAt:new Date().toISOString()}),{status:ok?200:503,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
}
