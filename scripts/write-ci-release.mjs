import fs from 'node:fs';
import {runtimeFingerprint,payloadFingerprint} from './release-contract.mjs';
const commit=process.env.GITHUB_SHA;if(!/^[a-f0-9]{40}$/.test(commit??''))throw Error('CI commit identity required');
const source=runtimeFingerprint(),generated=JSON.parse(fs.readFileSync('lib/release-build.json','utf8'));
if(source.fingerprint!==generated.fingerprint||source.schema!==generated.schema)throw Error('Build/source identity drift');
const report={format:1,commit,...source,ciPayloadSHA256:payloadFingerprint('dist').sha256,checks:{lint:true,repository:true,dependencies:true,buildTestsTypes:true,browser:true}};
fs.mkdirSync('output/release',{recursive:true});fs.writeFileSync('output/release/ci-attestation.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
