import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { baselineSecurityHeaders,contentPolicy,securityDirectives } from '../server/security';
export function secureStaticHtml(html:string) {
 const hashes=[...new Set([...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(([,attrs,body])=>body && !/\bsrc\s*=/.test(attrs)).map(([, ,body])=>`'sha256-${createHash('sha256').update(body).digest('base64')}'`))];
 // Meta policy is specific to this prerendered page; no unsafe-inline script permission.
 // Framing restrictions are delivered in the HTTP header because meta cannot enforce them.
 const policy=contentPolicy(hashes.join(' ')).replace(/frame-ancestors [^;]+; /,'');
 return html.replace(/<head>/i,`<head><meta http-equiv="Content-Security-Policy" content="${policy.replaceAll('"','&quot;')}">`);
}
export function prepareSecurity(root=process.cwd()) {
 const client=path.join(root,'dist/client');let pages=0;
 function walk(dir:string){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())walk(file);else if(file.endsWith('.html')){fs.writeFileSync(file,secureStaticHtml(fs.readFileSync(file,'utf8')));pages++;}}}
 walk(client);
 const headerFile=path.join(client,'_headers');
 const existing=fs.existsSync(headerFile)?fs.readFileSync(headerFile,'utf8'):'';
 fs.writeFileSync(headerFile,existing+'\n/*\n'+Object.entries({...baselineSecurityHeaders,'Content-Security-Policy':securityDirectives}).map(([k,v])=>'  '+k+': '+v).join('\n')+'\n');
 return pages;
}
if(process.argv[1]?.replaceAll('\\','/').endsWith('/prepare-security.ts'))console.log('Secured prerendered HTML pages:',prepareSecurity());
