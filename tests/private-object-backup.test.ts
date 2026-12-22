import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {PhotonImage} from '@cf-wasm/photon';
import {backupTables} from '../lib/backup-contract.mjs';
import {QA_EVIDENCE_KEY,QA_ORIGINAL_SHA} from '../lib/qa-photo-contract.mjs';

test('object recovery verifies bytes and decodability; rejects partial manifests, corruption and unsafe paths',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'zea-object-test-'));t.after(()=>{assert(path.resolve(dir).startsWith(path.resolve(os.tmpdir())+path.sep));assert(path.basename(dir).startsWith('zea-object-test-'));fs.rmSync(dir,{recursive:true,force:true});});
  const objects=path.join(dir,'objects');fs.mkdirSync(objects);const file=path.join(objects,'sample.png'),manifest=path.join(dir,'manifest.json'),hashes=path.join(dir,'hashes.json');
  const image=new PhotonImage(new Uint8Array([25,50,75,255]),1,1);let bytes:Uint8Array;try{bytes=image.get_bytes();}finally{image.free();}
  const write=(data:Uint8Array,key='sample.png',complete=true)=>{fs.writeFileSync(file,data);fs.writeFileSync(manifest,JSON.stringify({format:1,complete,objects:[{key,size:data.length,httpMetadata:{contentType:'image/png'}}]}));fs.writeFileSync(hashes,JSON.stringify({objects:[{key,size:data.length,sha256:createHash('sha256').update(data).digest('hex')}]}));};
  const run=()=>spawnSync(process.execPath,['--no-warnings','scripts/verify-private-objects.mjs',manifest,objects,hashes],{encoding:'utf8'});
  write(bytes);let result=run();assert.equal(result.status,0,result.stderr);assert.equal(JSON.parse(result.stdout).checksumVerified,1);
  fs.writeFileSync(file,bytes.subarray(0,12));result=run();assert.notEqual(result.status,0);assert.equal(JSON.parse(result.stdout).failures[0].kind,'size-or-checksum');
  write(Buffer.from('broken image'));result=run();assert.notEqual(result.status,0);assert.equal(JSON.parse(result.stdout).failures[0].kind,'image-decode');assert.equal(JSON.parse(result.stdout).checksumVerified,1);
  write(bytes,'sample.png',false);assert.notEqual(run().status,0);
  write(bytes,'../sample.png');assert.notEqual(run().status,0);
});

test('a referenced photo cannot evade decoding by changing MIME; damaged evidence is retained explicitly and cannot serve as a photo',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'zea-object-test-'));t.after(()=>{assert(path.resolve(dir).startsWith(path.resolve(os.tmpdir())+path.sep));assert(path.basename(dir).startsWith('zea-object-test-'));fs.rmSync(dir,{recursive:true,force:true});});
 const root=path.join(dir,'objects');fs.mkdirSync(root);const manifest=path.join(dir,'manifest.json'),hashes=path.join(dir,'hashes.json'),snapshot=path.join(dir,'snapshot.json');
 const broken=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQAAAABJRU5ErkJggg==','base64');
 const write=(key:string,referenced:boolean)=>{
  const file=path.join(root,key);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,broken);
  const objects=[{key,size:broken.length,httpMetadata:{contentType:'application/octet-stream'},customMetadata:key===QA_EVIDENCE_KEY?{kind:'preserved-damaged-qa-png',sha256:QA_ORIGINAL_SHA,incident:'private-photo-recovery'}:{}}];
  fs.writeFileSync(manifest,JSON.stringify({format:1,complete:true,objects}));fs.writeFileSync(hashes,JSON.stringify({objects:[{key,size:67,sha256:QA_ORIGINAL_SHA}]}));
  const tables=Object.fromEntries(backupTables.map(n=>[n,[] as object[]]));if(referenced)tables.memory_submissions=[{photo_key:key}];fs.writeFileSync(snapshot,JSON.stringify({format:1,expectedTables:backupTables,tables}));
 };
 const run=()=>spawnSync(process.execPath,['--no-warnings','scripts/verify-private-objects.mjs',manifest,root,hashes,snapshot],{encoding:'utf8'});
 write('ordinary-photo.bin',true);assert.notEqual(run().status,0);assert.equal(JSON.parse(run().stdout).failures[0].kind,'image-decode');
 write(QA_EVIDENCE_KEY,false);let r=run();assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).preservedDamagedEvidence,1);assert.equal(JSON.parse(r.stdout).imagesChecked,0);
 write(QA_EVIDENCE_KEY,true);r=run();assert.notEqual(r.status,0);assert.equal(JSON.parse(r.stdout).failures[0].kind,'evidence-used-as-photo');
 fs.writeFileSync(path.join(root,QA_EVIDENCE_KEY),Buffer.alloc(67));assert.equal(JSON.parse(run().stdout).failures[0].kind,'size-or-checksum');
});
