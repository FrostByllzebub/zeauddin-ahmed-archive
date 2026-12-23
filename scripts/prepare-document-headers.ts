import {brotliCompressSync,constants} from 'node:zlib';
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
import {baselineSecurityHeaders,contentPolicy} from '../server/security';
// Sites' static-first router ignores _headers. Serve documents through the Worker,
// retaining the exact prerendered bytes and per-page CSP instead of rendering again.
export function prepareDocumentHeaders(root=process.cwd()){
 const client=path.join(root,'dist/client'),server=path.join(root,'dist/server');
 assert(!fs.existsSync(path.join(server,'site-application.js')),'Rebuild before preparing document headers again');
 const documents:Array<{file:string;route:string;type:string;status:number}>=[];
 function walk(dir:string){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,item.name);if(item.isDirectory())walk(file);else if(item.name.endsWith('.html')){const relative=path.relative(client,file).replaceAll('\\','/');documents.push({file,route:relative==='index.html'?'/':'/'+relative.slice(0,-5),type:'text/html; charset=utf-8',status:relative==='404.html'?404:200});}}}
 walk(client);
 for(const name of ['catalog-version.json','search-manifest.json','feed.xml','robots.txt'])if(fs.existsSync(path.join(client,name)))documents.push({file:path.join(client,name),route:'/'+name,type:name.endsWith('.xml')?'application/rss+xml; charset=utf-8':name.endsWith('.txt')?'text/plain; charset=utf-8':'application/json; charset=utf-8',status:200});
 const modules=path.join(server,'protected-documents');fs.mkdirSync(modules,{recursive:true});
 const runtime=path.join(root,'.sites-runtime');fs.mkdirSync(runtime,{recursive:true});const stash=fs.mkdtempSync(path.join(runtime,'document-build-originals-'));
 const entries:string[]=[];let originalBytes=0,moduleBytes=0;
 for(const document of documents){const body=fs.readFileSync(document.file,'utf8');const digest=createHash('sha256').update(body).digest('hex');const name=createHash('sha256').update(document.route).update('\0').update(body).digest('hex').slice(0,24)+'.js';
  if(document.route.startsWith('/articles/')){
    // The application already contains the canonical text. Use its nonce-protected
    // renderer after the static snapshot passed the complete publication gate.
    entries.push(JSON.stringify(document.route)+':null');
    fs.renameSync(document.file,path.join(stash,name+'.original'));
    continue;
  }
  const metaTag=body.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/);
  const meta=metaTag?.[1];
  if(document.type.startsWith('text/html'))assert(meta,'Document has no exact-script CSP: '+document.route);
  const csp=meta?meta.replaceAll('&quot;','"').replaceAll('&amp;','&'):contentPolicy('');
  const payload={body:brotliCompressSync(Buffer.from(metaTag?body.replace(metaTag[0],''):body),{params:{[constants.BROTLI_PARAM_QUALITY]:10}}).toString("base64"),csp,meta:!!meta,type:document.type,status:document.status,etag:'"'+digest+'"'};
  const source='export default '+JSON.stringify(payload)+';\n';fs.writeFileSync(path.join(modules,name),source);moduleBytes+=Buffer.byteLength(source);originalBytes+=Buffer.byteLength(body);
  entries.push(JSON.stringify(document.route)+':()=>import("./protected-documents/'+name+'")');
  fs.renameSync(document.file,path.join(stash,name+'.original'));
 }
 fs.renameSync(path.join(server,'index.js'),path.join(server,'site-application.js'));
 const identity=JSON.parse(fs.readFileSync(path.join(root,'lib/release-build.json'),'utf8'));
 const stagingOrigin=JSON.parse(fs.readFileSync(path.join(root,'release/environments.json'),'utf8')).staging.origin;
 const wrapper=`import {brotliDecompressSync} from 'node:zlib';
import {Buffer} from 'node:buffer';
import application from './site-application.js';
const documents={${entries.join(',')}};
const baseline=${JSON.stringify(baselineSecurityHeaders)};
const identity=${JSON.stringify(identity)},stagingOrigin=${JSON.stringify(stagingOrigin)};
function protect(values,url){
 const headers=new Headers(values),staging=url.origin===stagingOrigin;
 headers.set('X-Archive-Environment',staging?'staging':'production');headers.set('X-Release-Fingerprint',identity.fingerprint);
 if(staging){headers.set('X-Robots-Tag','noindex, nofollow, noarchive');headers.set('Cache-Control','private, no-store');}
 if(url.protocol!=='https:')headers.delete('Strict-Transport-Security');return headers;
}
export default {async fetch(request,env,ctx){
 const url=new URL(request.url),staging=url.origin===stagingOrigin;
 const clean=url.pathname==='/index.html'?'/':url.pathname.endsWith('.html')?url.pathname.slice(0,-5):null;
 if(clean!==null&&clean&&Object.hasOwn(documents,clean))return new Response(null,{status:301,headers:protect({...baseline,Location:clean+url.search},url)});
 if(staging&&url.pathname==='/robots.txt')return new Response(request.method==='HEAD'?null:'User-agent: *\\nDisallow: /\\n',{status:['GET','HEAD'].includes(request.method)?200:405,headers:protect({...baseline,'Content-Type':'text/plain; charset=utf-8','Allow':'GET, HEAD'},url)});
 const load=Object.hasOwn(documents,url.pathname)?documents[url.pathname]:null;
 if(!load||request.headers.has('RSC')||request.headers.get('Accept')?.includes('text/x-component'))return application.fetch(request,env,ctx);
 const data=(await load()).default;
 const headers=protect({...baseline,'Content-Type':data.type,'Content-Security-Policy':data.csp+(data.meta?"; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com":''),'Cache-Control':url.pathname==='/admin'?'private, no-store':'public, must-revalidate, max-age=0','ETag':data.etag,'Vary':'RSC, Accept'},url);
 if(!['GET','HEAD'].includes(request.method)){headers.set('Allow','GET, HEAD');return new Response(null,{status:405,headers});}
 if(!staging&&data.status===200&&request.headers.get('If-None-Match')===data.etag)return new Response(null,{status:304,headers});
 if(request.method==='HEAD')return new Response(null,{status:data.status,headers});
 let body=brotliDecompressSync(Buffer.from(data.body,'base64'));
 if(data.meta)body=body.toString('utf8').replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="'+data.csp.replaceAll('"','&quot;')+'">');
 return new Response(body,{status:data.status,headers});
}};
`;
 fs.writeFileSync(path.join(server,'index.js'),wrapper);
 return {documents:documents.length,originalBytes,moduleBytes,immutableAssets:'host-served; document and API headers enforced by Worker'};
}
if(process.argv[1]?.replaceAll('\\','/').endsWith('/prepare-document-headers.ts'))console.log('Protected documents:',JSON.stringify(prepareDocumentHeaders()));
