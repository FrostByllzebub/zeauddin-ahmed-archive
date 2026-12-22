import { pngCRC, validPNG } from "../lib/png-integrity";
import type { MemoryEnv } from "./memories";

// This checksum identifies the already-documented synthetic 1x1 QA fixture,
// never a contributor photo. No submission identifiers or contact data here.
import {QA_ORIGINAL_SHA, QA_EVIDENCE_KEY} from "../lib/qa-photo-contract.mjs";
export {QA_ORIGINAL_SHA, QA_EVIDENCE_KEY};
export async function photoSHA(bytes: Uint8Array) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new Uint8Array(bytes))))
    .map(v=>v.toString(16).padStart(2,"0")).join("");
}
export function eligibleQA(row: Record<string, unknown>) {
  return row.status==="withdrawn" && row.title==="[QA — WITHDRAWN] Deployment validation" &&
    row.story==="This is a clearly labeled private deployment validation, not a real memory. It must remain unpublished and will be immediately withdrawn after storage checks." &&
    row.photo_type==="image/png" && typeof row.photo_key==="string" && !!row.photo_key;
}
export async function repairQAPNG(original: Uint8Array) {
  if (await photoSHA(original)!==QA_ORIGINAL_SHA) throw Error("Unexpected QA fixture");
  // Preserve IHDR and all eleven original compressed IDAT bytes verbatim.
  // Replace its truncated/malformed CRC field and append the original full IEND.
  const result=new Uint8Array(68);
  result.set(original.subarray(0,52));
  new DataView(result.buffer).setUint32(52,pngCRC(result.subarray(37,52)));
  result.set(original.subarray(-12),56);
  if (!validPNG(result)) throw Error("Invalid repaired container");
  const entry="@cf-wasm/photon/node";
  const {PhotonImage}=typeof HTMLRewriter==="undefined" ? await import(/* @vite-ignore */entry) : await import("@cf-wasm/photon/workerd");
  const image=PhotonImage.new_from_byteslice(result);
  try {
    if(image.get_width()!==1 || image.get_height()!==1 ||
      Array.from(image.get_raw_pixels()).join(",")!=="255,255,255,255") throw Error("Unexpected recovered pixels");
  } finally { image.free(); }
  return result;
}

/** Call only after editor authentication and same-origin POST validation. */
export async function recoverQA(env: MemoryEnv,row:Record<string,unknown>,actor:string,apply:boolean) {
  if(!eligibleQA(row)) return {status:409,body:{error:"Only the withdrawn deployment-test fixture is eligible."}};
  const key=String(row.photo_key),current=await env.BUCKET.get(key);
  if(!current || current.size>100) return {status:409,body:{error:"QA object missing or changed."}};
  const bytes=new Uint8Array(await current.arrayBuffer()),currentSHA=await photoSHA(bytes);
  let original:Uint8Array,repaired:Uint8Array;
  if(currentSHA===QA_ORIGINAL_SHA) { original=bytes; repaired=await repairQAPNG(original); }
  else {
    const evidence=await env.BUCKET.get(QA_EVIDENCE_KEY);
    if(!evidence || evidence.size!==67) return {status:409,body:{error:"Original evidence unavailable."}};
    original=new Uint8Array(await evidence.arrayBuffer());repaired=await repairQAPNG(original);
    if(currentSHA!==await photoSHA(repaired)) return {status:409,body:{error:"QA object changed; recovery refused."}};
  }
  const repairedSHA=await photoSHA(repaired);
  const report={originalBytes:67,recoveredBytes:68,pixelsUnchanged:true,withdrawn:true,originalSHA:QA_ORIGINAL_SHA,recoveredSHA:repairedSHA};
  if(!apply) return {status:200,body:{ok:true,dryRun:true,...report}};
  // Create evidence before touching the current object; never overwrite evidence.
  await env.BUCKET.put(QA_EVIDENCE_KEY,original,{onlyIf:{etagDoesNotMatch:"*"},
    httpMetadata:{contentType:"application/octet-stream",contentDisposition:'attachment; filename="damaged-qa-original.bin"'},
    customMetadata:{kind:"preserved-damaged-qa-png",sha256:QA_ORIGINAL_SHA,incident:"private-photo-recovery"}});
  const preserved=await env.BUCKET.get(QA_EVIDENCE_KEY);
  if(!preserved || preserved.size!==67 || await photoSHA(new Uint8Array(await preserved.arrayBuffer()))!==QA_ORIGINAL_SHA) throw Error("Evidence verification failed");
  const fresh=await env.DB.prepare("SELECT * FROM memory_submissions WHERE id=?").bind(row.id).first<Record<string,unknown>>();
  if(!fresh || !eligibleQA(fresh) || fresh.photo_key!==key) return {status:409,body:{error:"Submission changed; recovery refused."}};
  if(currentSHA===QA_ORIGINAL_SHA) {
    const written=await env.BUCKET.put(key,repaired,{onlyIf:{etagMatches:current.etag},httpMetadata:{contentType:"image/png"},
      customMetadata:{...current.customMetadata,recovery:"qa-png-container-only",originalSHA:QA_ORIGINAL_SHA}});
    if(!written) return {status:409,body:{error:"Object changed; evidence retained, retry after review."}};
  }
  const verified=await env.BUCKET.get(key);
  if(!verified || await photoSHA(new Uint8Array(await verified.arrayBuffer()))!==repairedSHA) throw Error("Recovered object verification failed");
  // Repeatable after an interrupted R2/D1 operation; no consent/status/story edits.
  await env.DB.batch([
    env.DB.prepare("UPDATE memory_submissions SET photo_bytes=? WHERE id=? AND status='withdrawn' AND photo_key=?").bind(68,row.id,key),
    env.DB.prepare("INSERT INTO memory_events(memory_id,action,actor,details) SELECT ?,'qa_photo_container_recovered',?,? WHERE EXISTS (SELECT 1 FROM memory_submissions WHERE id=? AND status='withdrawn') AND NOT EXISTS (SELECT 1 FROM memory_events WHERE memory_id=? AND action='qa_photo_container_recovered')")
      .bind(row.id,actor,JSON.stringify(report),row.id,row.id),
  ]);
  return {status:200,body:{ok:true,evidencePreserved:true,...report}};
}
