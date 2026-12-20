import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {spawn,spawnSync} from 'node:child_process';
const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'zea-browser-e2e-'));
const child=spawn(process.execPath,['node_modules/playwright/cli.js','test',...process.argv.slice(2)],{stdio:'inherit',env:{...process.env,E2E_SCRATCH:scratch}});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{
 if(child.exitCode!==null||!child.pid)return;
 if(process.platform==='win32')spawnSync('taskkill.exe',['/PID',String(child.pid),'/T','/F'],{stdio:'ignore'});else child.kill(signal);
});
const status=await new Promise(resolve=>{child.once('error',()=>resolve(1));child.once('exit',code=>resolve(code??1));});
// Playwright has stopped its owned proxy/Worker tree before returning. Cleanup
// is outside that tree so Windows force-termination cannot skip this step.
if(path.dirname(scratch)!==os.tmpdir()||!path.basename(scratch).startsWith('zea-browser-e2e-'))throw Error('Unexpected browser fixture directory');
if(process.platform==='win32'){
 const result=spawnSync('pwsh.exe',['-NoProfile','-File','e2e/cleanup.ps1','-Fixture',scratch],{encoding:'utf8'});
 if(result.status!==0)throw Error('Owned browser fixture cleanup failed: '+(result.stderr||result.error?.message||''));
}else fs.rmSync(scratch,{recursive:true,force:true,maxRetries:5,retryDelay:300});
process.exitCode=Number(status);
