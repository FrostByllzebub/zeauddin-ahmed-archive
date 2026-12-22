import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {validateBackupSnapshot} from '../lib/backup-contract.mjs';
import {preservedQAEvidence,QA_EVIDENCE_KEY} from '../lib/qa-photo-contract.mjs';

const [manifestFile,root,hashFile,snapshotFile]=process.argv.slice(2);
assert(manifestFile&&root&&hashFile,'Usage: node scripts/verify-private-objects.mjs <complete-manifest.json> <objects-directory> <expected-sha256-inventory.json>');
const read=file=>{assert(fs.statSync(file).size<=24*1024*1024,'Inventory exceeds limit');try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch{throw Error('Invalid private inventory JSON');}};
const manifest=read(manifestFile),inventory=read(hashFile);
const referenced=new Set(snapshotFile ? Object.values(validateBackupSnapshot(read(snapshotFile)).tables).flat().map(row=>row.photo_key).filter(key=>typeof key==='string'&&key) : []);
assert(manifest.format===1&&manifest.complete===true&&Array.isArray(manifest.objects),'Object listing is incomplete');
assert(Array.isArray(inventory.objects),'Expected checksum inventory is required');
const objects=manifest.objects,hashes=new Map(inventory.objects.map(o=>[o.key,o]));
assert(hashes.size===inventory.objects.length&&new Set(objects.map(o=>o.key)).size===objects.length,'Duplicate object inventory keys');
assert(objects.length===hashes.size&&objects.every(o=>hashes.has(o.key)),'Object/checksum inventories differ');
assert([...referenced].every(key=>hashes.has(key)),'Referenced photo missing from inventory');
const base=fs.realpathSync(root);let bytes=0,verified=0,imageCount=0,preservedDamagedEvidence=0;const failures=[];
for(const [index,object] of objects.entries()){
  const key=object.key;
  assert(typeof key==='string'&&key.length>0&&!key.includes('\\')&&!key.includes(':')&&!key.startsWith('/')&&key.split('/').every(part=>part&&part!=='.'&&part!=='..'),'Unsafe object path');
  const expected=hashes.get(key);assert(/^[a-f0-9]{64}$/i.test(expected.sha256),'Missing expected SHA-256');
  const file=path.join(base,key);
  if(!fs.existsSync(file)){failures.push({index,kind:'missing-file'});continue;}
  const relative=path.relative(base,fs.realpathSync(file));assert(relative&&!relative.startsWith('..')&&!path.isAbsolute(relative),'Object escapes backup directory');
  const stat=fs.statSync(file);assert(stat.isFile()&&stat.size<=32*1024*1024,'Unsupported object size/type');
  const data=fs.readFileSync(file);bytes+=data.length;
  if(data.length!==object.size||data.length!==expected.size||createHash('sha256').update(data).digest('hex')!==expected.sha256.toLowerCase()){failures.push({index,kind:'size-or-checksum'});continue;}
  verified++;
  if((key===QA_EVIDENCE_KEY||object.customMetadata?.kind==='preserved-damaged-qa-png')&&!preservedQAEvidence(object,expected.sha256.toLowerCase())) {
    failures.push({index,kind:'evidence-contract'});continue;
  }
  if(preservedQAEvidence(object,expected.sha256.toLowerCase())) {
    if(referenced.has(key)) { failures.push({index,kind:'evidence-used-as-photo'});continue; }
    preservedDamagedEvidence++;
  }
  if(referenced.has(key)||object.httpMetadata?.contentType?.startsWith('image/')){
    imageCount++;
    try{const {PhotonImage}=await import('@cf-wasm/photon');const image=PhotonImage.new_from_byteslice(data);try{assert(image.get_width()>0&&image.get_height()>0);}finally{image.free();}}catch{failures.push({index,kind:'image-decode'});}
  }
}
console.log(JSON.stringify({objects:objects.length,bytes,checksumVerified:verified,imagesChecked:imageCount,preservedDamagedEvidence,photoReferencesChecked:snapshotFile?referenced.size:null,failures,complete:failures.length===0,scope:'Local bytes compared with the supplied inventory; not a fresh remote bucket census. ETags are not treated as SHA-256. Preserved damaged evidence is byte-verified, never declared a valid image. Private object keys are omitted from this report.'}));
if(failures.length)process.exitCode=1;
