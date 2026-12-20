import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {PhotonImage} from '@cf-wasm/photon';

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
