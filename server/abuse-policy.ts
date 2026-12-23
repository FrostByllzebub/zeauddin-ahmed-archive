/** Public endpoint admission. Uses the existing D1 ledger; no IPs or content are stored. */
export class AdmissionError extends Error {
  status: number;
  retryAfter: number;
  constructor(status: number, message: string, retryAfter = 0) { super(message); this.status=status; this.retryAfter=retryAfter; }
}
type Env = {DB: D1Database; MEMORY_PRIVACY_KEY?: string};
export const abuseLimits = Object.freeze({
  memory: {hour: 30, day: 60, global: 1000},
  assistant: {hour: 30, day: 100, global: 3000},
  manage: {hour: 30, day: 100, global: 2000},
  submissions: 100, contactSubmissions: 5, photos: 25,
  photoBytes: 5 * 1024 * 1024, storageBytes: 9 * 1024 * 1024 * 1024,
  bodyTimeoutMs: 10000,
});
export async function privateActor(env: Env, scope: string, value: string, day: number) {
  if (!env.MEMORY_PRIVACY_KEY) throw new AdmissionError(503, 'সেবা সাময়িকভাবে বন্ধ আছে। পরে চেষ্টা করুন।');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.MEMORY_PRIVACY_KEY), {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(JSON.stringify([scope, value, day])));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('');
}
export async function reserve(db: D1Database, key: string, cap: number, expires: number) {
  const row = await db.prepare('INSERT INTO memory_rate_limits(key,count,expires_at) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 WHERE count < ? RETURNING count')
    .bind(key, expires, cap).first<{count:number}>();
  return !!row && row.count <= cap;
}
async function blocked(env: Env, route: string, now: number) {
  const day = Math.floor(now / 86400000);
  const row = await env.DB.prepare('INSERT INTO memory_rate_limits(key,count,expires_at) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 WHERE count < 1000000 RETURNING count')
    .bind(`abuse:blocked:${route}:${day}`, (day+2)*86400).first<{count:number}>();
  if (row && [1,10,100,1000,10000,100000].includes(row.count))
    console.warn(JSON.stringify({event:'public_abuse_limited', route, count:row.count}));
}
export async function requireSlot(env: Env, key: string, cap: number, expires: number, route: string, now = Date.now()) {
  if (await reserve(env.DB, key, cap, expires)) return;
  await blocked(env, route, now);
  throw new AdmissionError(429, 'ব্যবহারের সীমা পূর্ণ হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।', Math.max(1, expires - Math.floor(now/1000) - (key.includes(':hour:') ? 3600 : 86400)));
}
export async function admit(request: Request, env: Env, route: 'memory'|'assistant'|'manage', now = Date.now()) {
  if (!env.MEMORY_PRIVACY_KEY) throw new AdmissionError(503, 'সেবা সাময়িকভাবে বন্ধ আছে। পরে চেষ্টা করুন।');
  const day = Math.floor(now/86400000), hour = Math.floor(now/3600000), limits = abuseLimits[route];
  // Global reservation first bounds ledger cardinality, including rotating/missing IPs.
  await requireSlot(env, `abuse:ingress:${route}:${day}`, limits.global, (day+2)*86400, route, now);
  const actor = await privateActor(env, route, request.headers.get('CF-Connecting-IP') || 'shared-unknown-network', day);
  await requireSlot(env, `abuse:${route}:hour:${hour}:${actor}`, limits.hour, (hour+2)*3600, route, now);
  await requireSlot(env, `abuse:${route}:day:${day}:${actor}`, limits.day, (day+2)*86400, route, now);
  await env.DB.prepare('DELETE FROM memory_rate_limits WHERE key IN (SELECT key FROM memory_rate_limits WHERE expires_at < ? LIMIT 1000)').bind(Math.floor(now/1000)).run();
}
export function admissionResponse(error: unknown): Response {
  const known = error instanceof AdmissionError;
  if (!known) console.error(JSON.stringify({event:'public_abuse_unavailable'}));
  return Response.json({error: known ? error.message : 'সেবা সাময়িকভাবে পাওয়া যাচ্ছে না। আপনার লেখা রেখে পরে চেষ্টা করুন।'}, {
    status: known ? error.status : 503,
    headers: {'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff', ...((known && error.retryAfter) ? {'Retry-After': String(error.retryAfter)} : {})},
  });
}
export async function boundedBytes(request: Request | Response, max: number, timeoutMs: number = abuseLimits.bodyTimeoutMs) {
  const length = request.headers.get('content-length'), encoding = request.headers.get('content-encoding');
  if (request instanceof Request && encoding && encoding !== 'identity') throw new AdmissionError(415, 'এই অনুরোধের ফরম্যাট গ্রহণ করা যায়নি।');
  if (length && (!/^\d+$/.test(length) || Number(length) > max)) throw new AdmissionError(413, 'অনুরোধটি বেশি বড়। লেখা ছোট করুন বা সর্বোচ্চ ৫ MB ছবি দিন।');
  const reader = request.body?.getReader(); if (!reader) return new Uint8Array();
  let timer: ReturnType<typeof setTimeout> | undefined, size = 0;
  const parts: Uint8Array[] = [];
  const timeout = new Promise<never>((_, reject) => {timer = setTimeout(() => {reject(new AdmissionError(408, 'অনুরোধ আসতে দেরি হয়েছে। আপনার লেখা রেখে আবার চেষ্টা করুন।')); void reader.cancel().catch(() => {});}, timeoutMs);});
  try {
    while (true) {
      const {value, done} = await Promise.race([reader.read(), timeout]); if (done) break;
      size += value.length;
      if (size > max) {void reader.cancel().catch(() => {}); throw new AdmissionError(413, 'অনুরোধটি বেশি বড়। সর্বোচ্চ ৫ MB ছবি দিন।');}
      parts.push(value);
    }
    const bytes = new Uint8Array(size); let offset=0; for (const part of parts) {bytes.set(part,offset); offset+=part.length;} return bytes;
  } finally {clearTimeout(timer); reader.releaseLock();}
}
export async function reservePhotoStorage(env: Env) {
  // Conservative permanent high-water reservation, including failed writes. Never refund blindly.
  const row = await env.DB.prepare('INSERT INTO memory_rate_limits(key,count,expires_at) SELECT ?, COALESCE(SUM(photo_bytes),0)+?, 253402300799 FROM memory_submissions HAVING COALESCE(SUM(photo_bytes),0)+? <= ? ON CONFLICT(key) DO UPDATE SET count=MAX(count,(SELECT COALESCE(SUM(photo_bytes),0) FROM memory_submissions))+? WHERE MAX(count,(SELECT COALESCE(SUM(photo_bytes),0) FROM memory_submissions))+? <= ? RETURNING count')
    .bind('abuse:memory:storage:v1', abuseLimits.photoBytes, abuseLimits.photoBytes, abuseLimits.storageBytes, abuseLimits.photoBytes, abuseLimits.photoBytes, abuseLimits.storageBytes).first();
  if (!row) throw new AdmissionError(507, 'ছবি সংরক্ষণের সীমা পূর্ণ। ছবি ছাড়া জমা দিন।');
}
