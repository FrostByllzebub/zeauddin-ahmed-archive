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
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
