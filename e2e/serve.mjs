// Test-only loopback proxy and disposable local D1/R2. Never imported by production.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {spawn,spawnSync} from 'node:child_process';
const root=process.cwd(),scratch=process.env.E2E_SCRATCH;
if(!scratch)throw Error('Run npm run test:browser so fixture cleanup has an independent owner');
if(path.dirname(scratch)!==os.tmpdir()||!path.basename(scratch).startsWith('zea-browser-e2e-')||fs.readdirSync(scratch).length)throw Error('Browser fixture must use a new empty owned temporary directory');
const config=JSON.parse(fs.readFileSync('dist/server/wrangler.json','utf8'));
config.name='zea-browser-e2e';config.main=path.join(root,'dist/server/index.js');
config.assets.directory=path.join(root,'dist/client');
config.vars={MEMORY_EDITOR_EMAIL:'editor@example.org',MEMORY_PRIVACY_KEY:'isolated-e2e-receipt-key-not-production'};
config.d1_databases=[{binding:'DB',database_name:'e2e-db',database_id:'00000000-0000-4000-8000-000000000001',migrations_dir:path.join(root,'drizzle')}];
config.r2_buckets=[{binding:'BUCKET',bucket_name:'e2e-private-photos'}];
const file=path.join(scratch,'wrangler.json'),state=path.join(scratch,'state');fs.writeFileSync(file,JSON.stringify(config));
const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>!/(?:TOKEN|SECRET|PASSWORD|MEMORY_|BACKUP_|CLOUDFLARE_|OPENAI_|OAI_)/i.test(key)));
env.WRANGLER_SEND_METRICS='false';env.CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV='false';
const cli=path.join(root,'node_modules/wrangler/bin/wrangler.js');
const migrated=spawnSync(process.execPath,[cli,'d1','migrations','apply','DB','--local','--config',file,'--persist-to',state],{cwd:scratch,env,encoding:'utf8'});
if(migrated.status!==0){console.error('Isolated browser database initialization failed',migrated.stderr);process.exit(1);}
const worker=spawn(process.execPath,[cli,'dev','--config',file,'--local','--persist-to',state,'--ip','127.0.0.1','--port','4174','--inspector-port','0'],{cwd:scratch,env,stdio:['ignore','pipe','pipe']});
worker.stdout.on('data',b=>process.stdout.write(b));worker.stderr.on('data',b=>process.stderr.write(b));
let ready=false;
const proxy=http.createServer((request,response)=>{
 if(request.url==='/__e2e/ready'){response.writeHead(ready?200:503);response.end(ready?'isolated-e2e':'starting');return;}
 const headers={...request.headers,host:'127.0.0.1:4174'};
 for(const key of Object.keys(headers))if(key.startsWith('oai-')||key==='cf-connecting-ip'||key==='authorization')delete headers[key];
 // Synthetic network identity is scoped to disposable loopback tests, never app code.
 const network=/(?:^|;\s*)e2e_network=([a-f0-9]{32})(?:;|$)/.exec(request.headers.cookie||'')?.[1];
 if(network)headers['cf-connecting-ip']='2001:db8:'+network.slice(0,24).match(/.{4}/g).join(':');
 // Synthetic login is scoped to this test-only loopback proxy, never app code.
 if(/(?:^|;\s*)e2e_editor=1(?:;|$)/.test(request.headers.cookie||'')){
  headers['oai-authenticated-user-id']='synthetic-editor';headers['oai-authenticated-user-email']='editor@example.org';
 }
 if(headers.origin==='http://127.0.0.1:4173')headers.origin='http://127.0.0.1:4174';
 const target=http.request({hostname:'127.0.0.1',port:4174,path:request.url,method:request.method,headers},upstream=>{response.writeHead(upstream.statusCode||502,upstream.headers);upstream.pipe(response);});
 target.on('error',()=>{response.writeHead(502);response.end('Isolated worker unavailable');});request.pipe(target);
});
proxy.listen(4173,'127.0.0.1');
for(let attempt=0;attempt<120;attempt++){
 try{const r=await fetch('http://127.0.0.1:4174/catalog-version.json');if(r.ok){ready=true;console.log('Isolated browser fixture ready on http://127.0.0.1:4173');break;}}catch{}
 await new Promise(resolve=>setTimeout(resolve,500));
}
if(!ready){worker.kill();proxy.close();process.exit(1);}
let stopping=false;
async function stop(){
 if(stopping)return;stopping=true;ready=false;proxy.close();worker.kill();
 await new Promise(resolve=>setTimeout(resolve,1500));
 // The independent test wrapper cleans the owned directory after this tree exits.
 process.exit(0);
}
process.on('SIGINT',stop);process.on('SIGTERM',stop);worker.on('exit',()=>{if(!stopping){console.error('Isolated worker stopped unexpectedly');process.exitCode=1;proxy.close();}});
