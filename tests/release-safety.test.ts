import test from 'node:test';
import assert from 'node:assert/strict';
import {assertPromotion,runtimeFingerprint,payloadFingerprint,sourceDigest} from '../scripts/release-contract.mjs';
import {isStaging,releaseInfo,releaseResponse} from '../server/release-policy';
import {allowed} from '../server/memories';
import {memoryApi} from '../lib/memory-client';
import config from '../release/environments.json' with {type:'json'};
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const hex='a'.repeat(64),sha='b'.repeat(40);
function evidence(){return {format:1,candidate:{githubCommit:sha,fingerprint:hex,payloadSHA256:hex,schema:hex},ci:{commit:sha,conclusion:'success',url:'https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/123'},production:{projectId:'prod',previousVersionId:'previous' as string | null},staging:{projectId:'stage',versionId:'candidate',ownerOnly:true,syntheticOnly:true,fingerprint:hex,payloadSHA256:hex,schema:hex,checksPassed:true},rollback:{rehearsed:true,dataPreserved:true,schema:hex,fromVersionId:'candidate',toVersionId:'baseline'},provenanceVerification:'postponed'};}
test('promotion refuses failed/stale CI, changed payload/schema, shared storage and unrehearsed rollback',()=>{
 assert.equal(assertPromotion(evidence()).allowed,true);
 const mutations=[(e:ReturnType<typeof evidence>)=>e.ci.commit='c'.repeat(40),(e:ReturnType<typeof evidence>)=>e.ci.conclusion='failure',(e:ReturnType<typeof evidence>)=>e.staging.payloadSHA256='d'.repeat(64),(e:ReturnType<typeof evidence>)=>e.staging.schema='d'.repeat(64),(e:ReturnType<typeof evidence>)=>e.staging.projectId='prod',(e:ReturnType<typeof evidence>)=>e.staging.ownerOnly=false,(e:ReturnType<typeof evidence>)=>e.rollback.dataPreserved=false,(e:ReturnType<typeof evidence>)=>e.rollback.rehearsed=false,(e:ReturnType<typeof evidence>)=>e.production.previousVersionId=null];
 for(const mutate of mutations){const e=evidence();mutate(e);assert.throws(()=>assertPromotion(e),/Release refused/);}
});
test('staging identification uses exact origin, blocks production-origin writes, and browser APIs stay same-origin',()=>{
 const stage=new Request(config.staging.origin+'/api/release',{headers:{Origin:config.staging.origin}});
 assert(isStaging(stage));assert(allowed(stage));assert(!allowed(new Request(stage,{headers:{Origin:config.production.origin}})));
 assert(!isStaging(new Request(config.production.origin+'/?staging=1')));assert(!isStaging(new Request(config.staging.origin+'.evil.test/')));
 assert.equal(releaseInfo(stage).environment,'staging');assert.equal(memoryApi(),'');
 const response=releaseResponse(stage,new Response('test'));assert.equal(response.headers.get('X-Robots-Tag'),'noindex, nofollow, noarchive');assert.equal(response.headers.get('Cache-Control'),'private, no-store');
 assert.equal(releaseResponse(new Request(config.production.origin),new Response('test')).headers.get('X-Robots-Tag'),null);
});
test('release fingerprint is reproducible; payload mutation is detected',t=>{
 assert.deepEqual(runtimeFingerprint(),runtimeFingerprint());
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'zea-release-test-'));t.after(()=>{assert(path.dirname(root)===os.tmpdir()&&path.basename(root).startsWith('zea-release-test-'));fs.rmSync(root,{recursive:true,force:true});});
 fs.writeFileSync(path.join(root,'worker.js'),'candidate');const a=payloadFingerprint(root);fs.writeFileSync(path.join(root,'worker.js'),'changed');assert.notEqual(payloadFingerprint(root).sha256,a.sha256);
 for(const name of ['source.ts','CNAME','LICENSE','vendor.LICENSE','reader.webmanifest','catalog.bib','catalog.ris']){const text=path.join(root,name);fs.writeFileSync(text,'same\r\nsource\r\n');const crlf=sourceDigest(text);fs.writeFileSync(text,'same\nsource\n');assert.equal(sourceDigest(text),crlf,name);}
 const binary=path.join(root,'evidence.png');fs.writeFileSync(binary,new Uint8Array([0,13,10,255]));const raw=sourceDigest(binary);fs.writeFileSync(binary,new Uint8Array([0,10,255]));assert.notEqual(sourceDigest(binary),raw,'Binary evidence remains byte-exact');
});
