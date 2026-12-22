import environments from '../release/environments.json' with {type:'json'};
import build from '../lib/release-build.json' with {type:'json'};
import catalog from '../public/catalog-version.json' with {type:'json'};
export function isStaging(request:Request) { return new URL(request.url).origin===environments.staging.origin; }
export function releaseInfo(request:Request) {
 return {...build,environment:isStaging(request)?'staging':'production',catalogRevision:catalog.revision};
}
export function releaseResponse(request:Request,response:Response) {
 const headers=new Headers(response.headers),staging=isStaging(request);
 headers.set('X-Archive-Environment',staging?'staging':'production');
 headers.set('X-Release-Fingerprint',build.fingerprint);
 if(staging){headers.set('X-Robots-Tag','noindex, nofollow, noarchive');headers.set('Cache-Control','private, no-store');}
 const wrapped=new Response(response.body,{status:response.status,statusText:response.statusText,headers});
 if(staging&&headers.get('content-type')?.includes('text/html')&&typeof HTMLRewriter!=='undefined')
  return new HTMLRewriter().on('body',{element(el){el.prepend('<aside role="note" style="padding:12px;background:#682942;color:#fff;text-align:center">ব্যক্তিগত পরীক্ষামূলক সাইট — শুধু কৃত্রিম পরীক্ষার তথ্য ব্যবহার করুন</aside>',{html:true});}}).transform(wrapped);
 return wrapped;
}
