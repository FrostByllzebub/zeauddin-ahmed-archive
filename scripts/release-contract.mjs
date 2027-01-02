import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
// Git checkouts on Windows may use CRLF; source identity must agree with Linux CI.
export const sourceDigest=(file)=>{
 const bytes=fs.readFileSync(file),name=path.basename(file),text=/\.(?:[cm]?[jt]sx?|json|css|svg|xml|txt|webmanifest|bib|ris|md|sql|toml|ya?ml|py|ps1|sh|html)$/.test(file)||name.startsWith('_')||name==='CNAME'||name==='LICENSE'||name.endsWith('.LICENSE');
 return digest(text?bytes.toString('utf8').replace(/\r\n/g,'\n'):bytes);
};
const walk=(directory,prefix='')=>fs.readdirSync(directory,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en')).flatMap(entry=>{
 if(entry.isSymbolicLink())throw Error('Release inputs cannot contain symlinks');
 const relative=prefix+entry.name;
 return entry.isDirectory()?walk(path.join(directory,entry.name),relative+'/'):[relative];
});
export function runtimeFingerprint(root=process.cwd()) {
 const directories=['app','components','hooks','lib','server','scripts','build','db','drizzle','e2e','tests','public','release','.github/workflows'];
 const roots=['eslint.config.mjs','package.json','package-lock.json','vite.config.ts','next.config.ts','tsconfig.json','tsconfig.publication.json','playwright.config.ts'];
 const files=[...directories.flatMap(dir=>fs.existsSync(path.join(root,dir))?walk(path.join(root,dir)).map(p=>dir+'/'+p):[]),...roots.filter(p=>fs.existsSync(path.join(root,p)))].filter(p=>!['lib/release-build.json','public/release-build.json'].includes(p)&&!p.endsWith('.pyc')&&!p.includes('/__pycache__/')).sort();
 return {format:1,fingerprint:digest(files.map(p=>p+'\0'+sourceDigest(path.join(root,p))).join('\n')),files:files.length,
  schema:digest(walk(path.join(root,'drizzle')).map(p=>p+'\0'+sourceDigest(path.join(root,'drizzle',p))).join('\n'))};
}
export function payloadFingerprint(directory) {
 const files=walk(directory).filter(p=>p!=='.openai/hosting.json');
 return {format:1,sha256:digest(files.map(p=>p+'\0'+digest(fs.readFileSync(path.join(directory,p)))).join('\n')),files:files.length};
}
export function assertPromotion(e) {
 const fail=message=>{throw Error('Release refused: '+message);};
 if(e.format!==1||!e.candidate||!e.production||!e.staging||!e.ci||!e.rollback)fail('incomplete evidence');
 const c=e.candidate;
 if(!/^[a-f0-9]{40}$/.test(c.githubCommit)||!/^[a-f0-9]{64}$/.test(c.fingerprint)||!/^[a-f0-9]{64}$/.test(c.payloadSHA256))fail('invalid candidate identity');
 if(e.ci.commit!==c.githubCommit||e.ci.conclusion!=='success'||!/^https:\/\/github.com\/FrostByllzebub\/zeauddin-ahmed-archive\/actions\/runs\/\d+$/.test(e.ci.url))fail('exact-commit CI required');
 if(e.production.projectId===e.staging.projectId||e.staging.ownerOnly!==true||e.staging.syntheticOnly!==true)fail('storage/audience isolation required');
 if(e.staging.fingerprint!==c.fingerprint||e.staging.payloadSHA256!==c.payloadSHA256||e.staging.schema!==c.schema||e.staging.checksPassed!==true||!e.staging.versionId)fail('candidate not verified in staging');
 if(!e.production.previousVersionId||e.rollback.dataPreserved!==true||e.rollback.rehearsed!==true||e.rollback.schema!==c.schema||!e.rollback.fromVersionId||!e.rollback.toVersionId)fail('compatible rehearsed rollback required');
 if(e.provenanceVerification!=='postponed')fail('scope changed');
 return {allowed:true,fingerprint:c.fingerprint,payloadSHA256:c.payloadSHA256,githubCommit:c.githubCommit};
}
