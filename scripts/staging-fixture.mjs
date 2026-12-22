// Hosted synthetic contributor journey and read-only stage storage verification.
// No production target override and no platform/editor identity impersonation.
import fs from 'node:fs';import path from 'node:path';import {once} from 'node:events';import {randomUUID,createHash} from 'node:crypto';
import {PhotonImage} from '@cf-wasm/photon';
const config=JSON.parse(fs.readFileSync('release/environments.json','utf8')),origin=config.staging.origin;
const [operation,directory]=process.argv.slice(2);if(!['create','withdraw','inspect'].includes(operation)||!directory||path.resolve(directory).startsWith(process.cwd()+path.sep))throw Error('Choose an external private fixture directory and create/withdraw/inspect');
let input='';process.stdin.setEncoding('utf8');process.stdin.on('data',v=>{input+=v;if(input.length>16384)throw Error('Oversized private input');});await once(process.stdin,'end');const {accessToken,backupToken}=JSON.parse(input);input='';
const request=async(route,options={},backup=false)=>{const url=new URL(route,origin);if(url.origin!==origin)throw Error('Cross-environment request refused');const r=await fetch(url,{...options,redirect:'error',headers:{Origin:origin,'OAI-Sites-Authorization':`Bearer ${accessToken}`,...(backup?{Authorization:`Bearer ${backupToken}`} : {}),...options.headers},signal:AbortSignal.timeout(30000)});if(!r.ok||r.headers.get('x-archive-environment')!=='staging')throw Error('Staging fixture request failed: '+r.status);return r;};
const receiptFile=path.join(directory,'synthetic-receipt.json');
if(operation==='create'){
 fs.mkdirSync(directory,{mode:0o700});const form=new FormData();
 for(const [k,v]of Object.entries({name:'STAGING QA — synthetic contributor',publicName:'STAGING QA',email:'staging-qa@example.invalid',relationship:'পাঠক',title:'[STAGING QA] Synthetic release fixture',story:'This is a synthetic staging release test. It is not a real memory and must never enter production.',attribution:'named',consentStory:'true',consentPhoto:'true',consentContact:'false',submissionKey:randomUUID()}))form.set(k,v);
 const image=new PhotonImage(new Uint8Array([25,50,75,255]),1,1);try{form.set('photo',new Blob([image.get_bytes()],{type:'image/png'}),'synthetic.png');}finally{image.free();}
 const r=await request('/api/memories',{method:'POST',body:form}),receipt=await r.json();if(!receipt.code||!receipt.id)throw Error('No fixture receipt');fs.writeFileSync(receiptFile,JSON.stringify(receipt),{flag:'wx',mode:0o600});console.log(JSON.stringify({created:true,syntheticOnly:true}));
}else if(operation==='withdraw'){
 const receipt=JSON.parse(fs.readFileSync(receiptFile,'utf8'));const r=await request('/api/memories/manage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:receipt.id,code:receipt.code,action:'withdraw'})});if((await r.json()).status!=='withdrawn')throw Error('Withdrawal failed');console.log(JSON.stringify({withdrawn:true}));
}else{
 if(!backupToken)throw Error('Staging-only export credential required');const base='/api/maintenance/automated-backup';
 const snapshot=await (await request(base,{},true)).json(),rows=snapshot.tables.memory_submissions;
 if(rows.length!==1||rows.some(r=>r.title!=='[STAGING QA] Synthetic release fixture'||r.email!=='staging-qa@example.invalid'))throw Error('Unexpected staging records; stop');
 const listing=await (await request(base+'?objects=1',{},true)).json();if(listing.truncated||listing.objects.length!==1)throw Error('Unexpected stage object inventory');
 const objects=[];for(const o of listing.objects){const bytes=new Uint8Array(await (await request(base+'?key='+encodeURIComponent(o.key),{},true)).arrayBuffer());const image=PhotonImage.new_from_byteslice(bytes);try{if(image.get_width()!==1||image.get_height()!==1)throw Error('Wrong fixture dimensions');}finally{image.free();}objects.push({bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});}
 const publicRows=await (await request('/api/memories')).json();if(publicRows.memories.length)throw Error('Fixture unexpectedly public');
 const info=await (await request('/api/release')).json();
 const report={checkedAt:new Date().toISOString(),environment:info.environment,fingerprint:info.fingerprint,rows:rows.length,status:rows[0].status,objects,publicMemories:0,syntheticOnly:true};
 fs.writeFileSync(path.join(directory,'inspection-'+Date.now()+'.json'),JSON.stringify(report,null,2),{flag:'wx',mode:0o600});console.log(JSON.stringify(report));
}
