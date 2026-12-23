import {admit, admissionResponse, AdmissionError, boundedBytes, requireSlot, privateActor, abuseLimits, reservePhotoStorage} from './abuse-policy';
import { sanitizePhoto } from "./photo-sanitizer";
import { recoverQA } from "./qa-photo-recovery";
import {isStaging} from './release-policy';
import {
  publicMemory,
  normalizePhone,
  validateMemory,
  validPhotoBytes,
  transition,
} from "../lib/memory-policy";
export type MemoryEnv = {
  DB: D1Database;
  CSP_REPORT_ONLY?: string;
  BUCKET: R2Bucket;
  MEMORY_EDITOR_EMAIL?: string;
  MEMORY_PRIVACY_KEY?: string;
  BACKUP_AUTOMATION_TOKEN?: string;
};
const MAX_FILE = 5 * 1024 * 1024,
  MAX_BODY = 6 * 1024 * 1024;
const origins = new Set([
  "https://zeauddinahmed.com",
  "https://www.zeauddinahmed.com",
  "https://zeas-bengali-column-archive.tanvir1990.chatgpt.site",
]);
export function allowed(request: Request) {
  const u = new URL(request.url),
    o = request.headers.get("origin");
  if (isStaging(request)) return o === u.origin;
  return !!o && (origins.has(o) || o === u.origin);
}
export function response(request: Request, data: unknown, status = 200) {
  const origin = request.headers.get("origin");
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      ...(origin && allowed(request)
        ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" }
        : {}),
    },
  });
}
export function isEditor(request: Request, env: MemoryEnv) {
  return (
    !!env.MEMORY_EDITOR_EMAIL &&
    !!request.headers.get("oai-authenticated-user-id") &&
    request.headers.get("oai-authenticated-user-email")?.toLowerCase() ===
      env.MEMORY_EDITOR_EMAIL.toLowerCase()
  );
}
async function digest(value: string) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
    ),
  )
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
}
async function receiptCode(key: string, id: string) {
  const k = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return Array.from(
    new Uint8Array(
      await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(id)),
    ),
  )
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
}
async function boundedBody(request: Request, max = MAX_BODY) {
  return new Request(request.url, {method:'POST', headers:request.headers, body:await boundedBytes(request,max) as BodyInit});
}
// Existing callers (editorial requests and vitals) retain independent legacy buckets.
export async function rate(request: Request, env: MemoryEnv, category: string) {
  const hour=Math.floor(Date.now()/3600000), cap=category==='submit'?10:30;
  const key=await digest(`${env.MEMORY_PRIVACY_KEY}:${request.headers.get('CF-Connecting-IP')||'unknown'}:${category}:${hour}`);
  const count=await env.DB.prepare('INSERT INTO memory_rate_limits(key,count,expires_at) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 WHERE count < ? RETURNING count').bind(key,(hour+2)*3600,cap).first<{count:number}>();
  await env.DB.prepare('DELETE FROM memory_rate_limits WHERE expires_at < ?').bind(Math.floor(Date.now()/1000)).run();
  return !!count && count.count<=cap;
}
const formFields = new Set(['name','publicName','email','phone','relationship','title','story','photoCaption','photoDate','attribution','consentStory','consentPhoto','consentContact','submissionKey','website','photo']);
async function event(
  env: MemoryEnv,
  id: string,
  action: string,
  actor: string,
  details: unknown = {},
) {
  return env.DB.prepare(
    "INSERT INTO memory_events (memory_id,action,actor,details) VALUES (?,?,?,?)",
  ).bind(id, action, actor, JSON.stringify(details));
}
async function photo(
  request: Request,
  env: MemoryEnv,
  id: string,
  editor: boolean,
) {
  const row = await env.DB.prepare(
    "SELECT photo_key,photo_type,status,consent_photo,consent_story FROM memory_submissions WHERE id=?",
  )
    .bind(id)
    .first<Record<string, unknown>>();
  if (
    !row?.photo_key ||
    (!editor &&
      (row.status !== "published" || !row.consent_photo || !row.consent_story))
  )
    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  const obj = await env.BUCKET.get(String(row.photo_key));
  if (!obj) return new Response("Not found", { status: 404 });
  let body: BodyInit = obj.body;
  if (!editor) {
    try { body=await sanitizePhoto(new Uint8Array(await obj.arrayBuffer()),String(row.photo_type)) as BodyInit; }
    catch { return new Response("Image unavailable",{status:422,headers:{"Cache-Control":"no-store"}}); }
  }
  return new Response(body, {
    headers: {
      "Content-Type": editor ? String(row.photo_type) : "image/webp",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
export async function handleMemoryRequest(
  request: Request,
  env: MemoryEnv,
): Promise<Response> {
  const path = new URL(request.url).pathname;
  try {
    if (request.method === "OPTIONS")
      return new Response(null, {
        status: allowed(request) ? 204 : 403,
        headers: allowed(request)
          ? {
              "Access-Control-Allow-Origin": request.headers.get("origin")!,
              "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
              "Access-Control-Allow-Headers": "Content-Type",
            }
          : undefined,
      });
    if (request.method === "POST" && !allowed(request))
      return response(
        request,
        { error: "এই ওয়েবসাইট থেকে ফর্মটি জমা দিন।" },
        403,
      );
    if (path === "/api/memories" && request.method === "GET") {
      const rows = await env.DB.prepare(
        "SELECT id,title,story,public_name,anonymous,relationship,photo_key,photo_caption,photo_date,consent_photo,published_at FROM memory_submissions WHERE status='published' AND consent_story=1 ORDER BY published_at DESC LIMIT 100",
      ).all();
      return response(request, { memories: rows.results.map(publicMemory) });
    }
    if (path.startsWith("/api/memories/photo/") && request.method === "GET")
      return photo(request, env, path.split("/").pop()!, false);
    if (path === "/api/memories" && request.method === "POST") {
      if (!env.MEMORY_PRIVACY_KEY)
        return response(
          request,
          { error: "স্মৃতি জমাদান সাময়িকভাবে বন্ধ আছে। পরে চেষ্টা করুন।" },
          503,
        );
      try { await admit(request,env,'memory'); } catch(error) { return admissionResponse(error); }
      if (!/^multipart\/form-data\s*;/i.test(request.headers.get('content-type') || ''))
        return response(request,{error:'ফর্মটি এই পৃষ্ঠা থেকে জমা দিন।'},415);
      let form: FormData;
      try { form = await (await boundedBody(request)).formData(); }
      catch(error) { return error instanceof AdmissionError ? admissionResponse(error) : response(request,{error:'ফর্মটি পড়া যায়নি। আবার চেষ্টা করুন।'},400); }
      const seen = new Set<string>();
      for (const [name,value] of form) {
        if (!formFields.has(name) || seen.has(name) || (name !== 'photo' && typeof value !== 'string') || (name === 'photo' && !(value instanceof File)) || (typeof value === 'string' && value.length > 6000))
          return response(request,{error:'ফর্মের ঘরগুলো ঠিক করে আবার চেষ্টা করুন।'},400);
        seen.add(name);
      }
      if (form.get("website"))
        return response(
          request,
          { ok: true, id: "", code: "", message: "জমা হয়েছে।" },
          201,
        );
      const input = Object.fromEntries(
        Array.from(form.entries()).filter(([, v]) => typeof v === "string"),
      ) as Record<string, string>;
      const file = form.get("photo");
      const hasPhoto = file instanceof File && file.size > 0;
      const errors = validateMemory(input, hasPhoto);
      if (Object.keys(errors).length)
        return response(
          request,
          { error: "চিহ্নিত ঘরগুলো ঠিক করুন।", errors },
          400,
        );
      if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test((input.submissionKey || "").toLowerCase()))
        return response(
          request,
          { error: "পৃষ্ঠাটি আবার খুলে চেষ্টা করুন।" },
          400,
        );
      const submissionKey = await digest(input.submissionKey);
      const duplicate = await env.DB.prepare(
        "SELECT id FROM memory_submissions WHERE submission_key=?",
      )
        .bind(submissionKey)
        .first<{ id: string }>();
      if (duplicate)
        return response(
          request,
          {
            ok: true,
            id: duplicate.id,
            code: await receiptCode(env.MEMORY_PRIVACY_KEY, duplicate.id),
          },
          200,
        );
      const day=Math.floor(Date.now()/86400000), expires=(day+2)*86400;
      const contentKey=await privateActor(env,'memory-content',JSON.stringify([input.email.trim().toLowerCase(),input.story.trim()]),day);
      const contentLock=`abuse:memory:content:${day}:${contentKey}`;
      const duplicateContent=await env.DB.prepare('SELECT count FROM memory_rate_limits WHERE key=?').bind(contentLock).first();
      if(duplicateContent) return response(request,{error:'এই স্মৃতিটি ইতিমধ্যে জমা হয়েছে। প্রথম জমার রসিদ দেখুন।'},409);
      // Existing receipt retries above remain safe even when accepted-submission quotas are full.
      try {
        const network=await privateActor(env,'memory-accepted',request.headers.get('CF-Connecting-IP')||'shared-unknown-network',day);
        const hour=Math.floor(Date.now()/3600000);
        await requireSlot(env,`abuse:memory:accepted:hour:${hour}:${network}`,10,(hour+2)*3600,'memory');
        const contact=await privateActor(env,'memory-contact',input.email.trim().toLowerCase(),day);
        await requireSlot(env,`abuse:memory:contact:${day}:${contact}`,abuseLimits.contactSubmissions,expires,'memory');
        await requireSlot(env,`abuse:memory:accepted:${day}`,abuseLimits.submissions,expires,'memory');
        if(hasPhoto) {
          await requireSlot(env,`abuse:memory:photos:${day}`,abuseLimits.photos,expires,'memory');
        }
      } catch(error) { return admissionResponse(error); }
      let bytes: Uint8Array | undefined;
      if (hasPhoto) {
        if (file.size > MAX_FILE)
          return response(
            request,
            { errors: { photo: "ছবি সর্বোচ্চ ৫ MB হতে পারে।" } },
            400,
          );
        bytes = new Uint8Array(await file.arrayBuffer());
        if (!validPhotoBytes(bytes, file.type))
          return response(
            request,
            { errors: { photo: "সঠিক JPG, PNG বা WebP ছবি দিন।" } },
            400,
          );
        try { await reservePhotoStorage(env); } catch(error) { return admissionResponse(error); }
        try { bytes=await sanitizePhoto(bytes,file.type); } catch { return response(request,{errors:{photo:"ছবিটি পড়া যায়নি। সর্বোচ্চ ৪ মেগাপিক্সেলের JPG, PNG বা WebP ছবি দিন।"}},400); }
      }
      const id = crypto.randomUUID(),
        code = await receiptCode(env.MEMORY_PRIVACY_KEY, id),
        photoKey = hasPhoto ? `memories-v2/${id}/photo` : null,
        now = new Date().toISOString();
      if (photoKey && bytes)
        await env.BUCKET.put(photoKey, bytes, {
          httpMetadata: { contentType: "image/webp" },
        });
      try {
        await env.DB.batch([
          // D1 batch is transactional: concurrent copies commit one content lock and one submission.
          env.DB.prepare('INSERT INTO memory_rate_limits(key,count,expires_at) VALUES (?,1,?)').bind(contentLock,expires),
          env.DB.prepare(
            "INSERT INTO memory_submissions (id,name,public_name,anonymous,email,phone,relationship,title,story,photo_key,photo_type,photo_bytes,photo_caption,photo_date,consent_story,consent_photo,consent_contact,status,token_hash,submission_key,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'pending',?,?,?,?)",
          ).bind(
            id,
            input.name.trim(),
            input.attribution === "anonymous" ? "" : input.publicName.trim(),
            input.attribution === "anonymous" ? 1 : 0,
            input.email.trim().toLowerCase(),
            input.phone ? normalizePhone(input.phone.trim()) : null,
            input.relationship,
            input.title?.trim() || "একটি স্মৃতি",
            input.story.trim(),
            photoKey,
            hasPhoto ? "image/webp" : null,
            hasPhoto ? bytes!.byteLength : 0,
            input.photoCaption?.trim() || null,
            input.photoDate?.trim() || null,
            1,
            hasPhoto ? 1 : 0,
            input.consentContact === "true" ? 1 : 0,
            await digest(code),
            submissionKey,
            now,
            now,
          ),
          await event(env, id, "submitted", "contributor"),
        ]);
      } catch (error) {
        if (photoKey) await env.BUCKET.delete(photoKey);
        const old = await env.DB.prepare(
          "SELECT id FROM memory_submissions WHERE submission_key=?",
        )
          .bind(submissionKey)
          .first<{ id: string }>();
        if (old)
          return response(
            request,
            {
              ok: true,
              id: old.id,
              code: await receiptCode(env.MEMORY_PRIVACY_KEY, old.id),
            },
            200,
          );
        if(await env.DB.prepare('SELECT count FROM memory_rate_limits WHERE key=?').bind(contentLock).first())
          return response(request,{error:'এই স্মৃতিটি ইতিমধ্যে জমা হয়েছে। প্রথম জমার রসিদ দেখুন।'},409);
        throw error;
      }
      return response(
        request,
        {
          ok: true,
          id,
          code,
          message: "আপনার স্মৃতি পর্যালোচনার জন্য জমা হয়েছে।",
        },
        201,
      );
    }
    if (path === "/api/memories/manage" && request.method === "POST") {
      try { await admit(request,env,'manage'); } catch(error) { return admissionResponse(error); }
      if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))return response(request,{error:'সঠিক ফরম্যাটে অনুরোধ পাঠান।'},415);
      let data: Record<string,string>;
      try {
        const input=await (await boundedBody(request,8192)).json();
        if(!input||typeof input!=='object'||Array.isArray(input)||Object.entries(input).some(([k,v])=>['id','code','action','message'].includes(k)&&typeof v!=='string'))throw Error('shape');
        data=input as Record<string,string>;
      } catch(error) { return error instanceof AdmissionError ? admissionResponse(error) : response(request,{error:'অনুরোধটি পড়া যায়নি। আবার চেষ্টা করুন।'},400); }
      const row = await env.DB.prepare(
        "SELECT id,status,token_hash FROM memory_submissions WHERE id=?",
      )
        .bind(String(data.id || ""))
        .first<Record<string, unknown>>();
      if (!row || (await digest(String(data.code || ""))) !== row.token_hash)
        return response(
          request,
          { error: "জমার নম্বর বা গোপন কোড সঠিক নয়।" },
          403,
        );
      if (data.action === "status")
        return response(request, { id: row.id, status: row.status });
      if (data.action === "withdraw") {
        await env.DB.batch([
          env.DB.prepare(
            "UPDATE memory_submissions SET status='withdrawn',updated_at=? WHERE id=?",
          ).bind(new Date().toISOString(), row.id),
          await event(env, String(row.id), "withdrawn", "contributor"),
        ]);
        return response(request, {
          ok: true,
          message: "গল্প ও ছবি প্রকাশ থেকে প্রত্যাহার করা হয়েছে।",
          status: "withdrawn",
        });
      }
      if (
        data.action === "correct" &&
        data.message?.trim().length >= 10 &&
        data.message.length <= 2000
      ) {
        await env.DB.batch([
          env.DB.prepare(
            "INSERT INTO memory_requests (id,memory_id,message) VALUES (?,?,?)",
          ).bind(crypto.randomUUID(), row.id, data.message.trim()),
          await event(
            env,
            String(row.id),
            "correction_requested",
            "contributor",
          ),
        ]);
        return response(request, {
          ok: true,
          message: "সংশোধনের অনুরোধ সম্পাদকীয় তালিকায় জমা হয়েছে।",
        });
      }
      return response(
        request,
        { error: "সংশোধনের বিবরণ ১০ থেকে ২০০০ অক্ষরে লিখুন।" },
        400,
      );
    }
    if (path.startsWith("/api/memories/admin")) {
      if (!isEditor(request, env))
        return response(request, { error: "সম্পাদকের সাইন-ইন প্রয়োজন।" }, 401);
      const actor = request.headers.get("oai-authenticated-user-email")!;
      if (path === "/api/memories/admin" && request.method === "GET") {
        const status =
          new URL(request.url).searchParams.get("status") || "pending";
        const rows = await env.DB.prepare(
          "SELECT * FROM memory_submissions WHERE status=? ORDER BY created_at DESC LIMIT 100",
        )
          .bind(status)
          .all();
        const requests = await env.DB.prepare(
          "SELECT r.id,r.memory_id,r.message,r.status,r.created_at,s.title FROM memory_requests r JOIN memory_submissions s ON s.id=r.memory_id WHERE r.status='pending' ORDER BY r.created_at DESC LIMIT 100",
        ).all();
        return response(request, {
          memories: rows.results.map(
            (record) => {
              const row = { ...record };
              delete row.token_hash;
              delete row.submission_key;
              return row;
            },
          ),
          requests: requests.results,
        });
      }
      const m = path.match(
        /^\/api\/memories\/admin\/([a-f0-9-]+)(?:\/(photo|events))?$/i,
      );
      if (!m) return response(request, { error: "Not found" }, 404);
      const id = m[1];
      if (m[2] === "photo" && request.method === "GET")
        return photo(request, env, id, true);
      if (m[2] === "events" && request.method === "GET") {
        const rows = await env.DB.prepare(
          "SELECT action,actor,details,created_at FROM memory_events WHERE memory_id=? ORDER BY id DESC LIMIT 50",
        )
          .bind(id)
          .all();
        return response(request, { events: rows.results });
      }
      if (request.method === "POST") {
        const data = (await (await boundedBody(request, 32768)).json()) as Record<
          string,
          string
        >;
        const row = await env.DB.prepare(
          "SELECT * FROM memory_submissions WHERE id=?",
        )
          .bind(id)
          .first<Record<string, unknown>>();
        if (!row) return response(request, { error: "Not found" }, 404);
        if (data.action === "check_qa_photo" || data.action === "recover_qa_photo") {
          const result = await recoverQA(env, row, actor, data.action === "recover_qa_photo");
          return response(request, result.body, result.status);
        }
        const now = new Date().toISOString();
        if (data.action === "edit") {
          if (
            !data.story ||
            data.story.length < 20 ||
            data.story.length > 6000 ||
            !data.title?.trim() ||
            data.title.length > 160
          )
            return response(
              request,
              { error: "শিরোনাম ও গল্পের দৈর্ঘ্য ঠিক করুন।" },
              400,
            );
          await env.DB.batch([
            env.DB.prepare(
              "UPDATE memory_submissions SET title=?,story=?,note=?,status=CASE WHEN status='published' THEN 'reviewed' ELSE status END,updated_at=? WHERE id=?",
            ).bind(
              data.title.trim(),
              data.story.trim(),
              (data.note || "").slice(0, 1000),
              now,
              id,
            ),
            await event(env, id, "edited", actor, {
              before: { title: row.title, story: row.story },
              after: { title: data.title, story: data.story },
            }),
          ]);
        } else if (data.action === "resolve_request") {
          await env.DB.batch([
            env.DB.prepare(
              "UPDATE memory_requests SET status='resolved' WHERE id=? AND memory_id=?",
            ).bind(data.requestId, id),
            await event(env, id, "request_resolved", actor),
          ]);
        } else {
          const next = transition(
            String(row.status),
            data.action,
            !!row.consent_story,
          );
          if (!next)
            return response(
              request,
              { error: "এই অবস্থায় কাজটি করা যায় না।" },
              409,
            );
          await env.DB.batch([
            env.DB.prepare(
              "UPDATE memory_submissions SET status=?,note=?,published_at=CASE WHEN ?='published' THEN ? ELSE published_at END,updated_at=? WHERE id=? AND status=?",
            ).bind(
              next,
              (data.note || "").slice(0, 1000),
              next,
              now,
              now,
              id,
              row.status,
            ),
            await event(env, id, next, actor, {
              note: (data.note || "").slice(0, 1000),
            }),
          ]);
        }
        return response(request, { ok: true });
      }
    }
    return response(request, { error: "Not found" }, 404);
  } catch (error) {
    if(error instanceof AdmissionError) return admissionResponse(error);
    // The Worker records only a fixed route category/status, never error data.
    return response(
      request,
      {
        error:
          "এই মুহূর্তে সংরক্ষণ করা যায়নি। আপনার লেখা রেখে পরে আবার চেষ্টা করুন।",
      },
      500,
    );
  }
}
