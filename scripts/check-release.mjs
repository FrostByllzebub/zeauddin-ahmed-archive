import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {assertPromotion,runtimeFingerprint,payloadFingerprint} from './release-contract.mjs';
const [evidenceFile,directory='dist']=process.argv.slice(2);
if(!evidenceFile)throw Error('Usage: node scripts/check-release.mjs <evidence.json> [dist]');
const evidence=JSON.parse(fs.readFileSync(evidenceFile,'utf8'));
assertPromotion(evidence);
const source=runtimeFingerprint(),payload=payloadFingerprint(directory);
if(source.fingerprint!==evidence.candidate.fingerprint||source.schema!==evidence.candidate.schema||payload.sha256!==evidence.candidate.payloadSHA256)throw Error('Release refused: source, schema or payload changed');
const config=JSON.parse(fs.readFileSync('release/environments.json','utf8'));
for(const kind of ['production','staging'])if(evidence[kind].projectId!==config[kind].projectId)throw Error('Release refused: unexpected project');
const runId=evidence.ci.url.split('/').at(-1);
const run=JSON.parse(execFileSync('gh',['api',`repos/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/${runId}`],{encoding:'utf8'}));
if(run.head_sha!==evidence.candidate.githubCommit||run.status!=='completed'||run.conclusion!=='success'||run.path!=='.github/workflows/deploy-pages.yml')throw Error('Release refused: GitHub did not confirm exact-code CI');
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'zea-release-attestation-'));
try{
 execFileSync('gh',['run','download',runId,'--repo','FrostByllzebub/zeauddin-ahmed-archive','--name',`release-candidate-${runId}-${run.run_attempt}`,'--dir',temporary],{stdio:'pipe'});
 const proof=JSON.parse(fs.readFileSync(path.join(temporary,'ci-attestation.json'),'utf8'));
 if(proof.commit!==evidence.candidate.githubCommit||proof.fingerprint!==source.fingerprint||proof.schema!==source.schema||!['lint','repository','dependencies','buildTestsTypes','browser'].every(k=>proof.checks[k]===true))throw Error('Release refused: exact-code CI artifact does not match');
}finally{
 if(path.dirname(temporary)!==os.tmpdir()||!path.basename(temporary).startsWith('zea-release-attestation-'))throw Error('Unsafe temporary path');
 fs.rmSync(temporary,{recursive:true,force:true});
}
console.log(JSON.stringify({allowed:true,...source,payloadSHA256:payload.sha256,ciRun:Number(runId),scope:'Validated exact source/payload, recorded hosted staging and rollback evidence, and live GitHub CI. Publish only this packaged payload through Sites.'}));
