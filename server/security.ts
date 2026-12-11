export const baselineSecurityHeaders: Record<string,string> = {
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'strict-origin-when-cross-origin',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
 'Strict-Transport-Security':'max-age=31536000',
};
export const securityDirectives = "base-uri 'self'; object-src 'none'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com; form-action 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' https://zeauddinahmed.com; media-src 'self'; worker-src 'self'; frame-src 'self' https://chatgpt.com https://*.chatgpt.com";
export function contentPolicy(scriptSources:string) { return `default-src 'self'; script-src 'self' ${scriptSources}; ${securityDirectives}`; }
export function secureResponse(request:Request, response:Response, reportOnly=false) {
 const headers=new Headers(response.headers);
 for(const [key,value] of Object.entries(baselineSecurityHeaders)) if(key!=='Strict-Transport-Security' || new URL(request.url).protocol==='https:') headers.set(key,value);
 if(!response.headers.get('content-type')?.includes('text/html')) return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
 if(typeof HTMLRewriter === 'undefined') return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
 const nonce=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
 headers.set(reportOnly?'Content-Security-Policy-Report-Only':'Content-Security-Policy',contentPolicy(`'nonce-${nonce}'`));
 // Never cache a dynamic HTML nonce or owner-dependent server rendering.
 headers.set('Cache-Control','private, no-store');
 const rewritten=new HTMLRewriter().on('script',{element(element){element.setAttribute('nonce',nonce);}}).transform(new Response(response.body,{status:response.status,statusText:response.statusText,headers}));
 return rewritten;
}

