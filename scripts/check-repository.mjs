import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';

const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const forbidden=files.filter(file=>/(^|\/)(?:node_modules|dist|out|\.next|\.vinext|\.wrangler|\.sites-runtime|private-backups|\.private-backups)(?:\/|$)/.test(file)||/(?:^|\/)(?:\.env(?:\..*)?|\.dev\.vars(?:\..*)?)$/.test(file)&&!file.endsWith('.example')||/\.(?:sqlite3?|db)(?:-(?:wal|shm|journal))?$/.test(file)||/(?:^|\/)(?:private-database-backup|private-object-manifest).*\.json$/.test(file));
for(const file of files)assert(!/(?:^|\/)(?:__pycache__\/|(?:recovery|verification)-identity[^/]*\.txt$)|\.(?:pyc|agekey)$/.test(file),'Private key/generated Python file tracked: '+file);
for(const file of files)assert(!/(?:^|\/)(?:test-results|playwright-report)(?:\/|$)/.test(file)&&!file.startsWith('output/playwright/'),'Generated browser artifact tracked: '+file);
assert.equal(forbidden.length,0,'Generated/private files tracked: '+forbidden.join(', '));
for(const file of files){
  if(fs.existsSync(file)&&fs.statSync(file).isFile())assert(fs.statSync(file).size<50*1024*1024,'Oversized tracked file requires review: '+file);
  if(file.startsWith('.github/workflows/')&&/\.ya?ml$/.test(file)){
    for(const match of fs.readFileSync(file,'utf8').matchAll(/\buses:\s+([^\s#]+)/g))assert(/^[\w.-]+\/[\w./-]+@[a-f0-9]{40}$/.test(match[1]),'Pin workflow actions to reviewed full SHAs: '+file);
  }
}
const manifest=JSON.parse(fs.readFileSync('package.json','utf8'));
const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
for(const group of ['dependencies','devDependencies'])assert.deepEqual(lock.packages[''][group],manifest[group],'Lockfile root differs: '+group);
console.log(JSON.stringify({trackedFiles:files.length,privateAndGeneratedFiles:'none tracked',largeFiles:'within review limit',workflowActions:'full SHA pins',lockfile:'matches manifest'}));
