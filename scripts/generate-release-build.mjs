import fs from 'node:fs';
import {runtimeFingerprint} from './release-contract.mjs';
const result=runtimeFingerprint();
fs.writeFileSync('lib/release-build.json',JSON.stringify(result,null,2)+'\n');
console.log('Release source fingerprint: '+result.fingerprint);
