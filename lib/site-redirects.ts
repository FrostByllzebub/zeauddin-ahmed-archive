import legacyCovers from './legacy-cover-names.json' with {type:'json'};
// Retired public routes remain reachable through permanent redirects.
export const retiredSitePaths = [
  "/publications",
  "/publications/",
  "/publications.html",
] as const;

export function retiredSiteRedirect(request: Request): Response | undefined {
  const url = new URL(request.url);
  const root='/articles/generated-covers/';
  if(url.pathname.startsWith(root)&&legacyCovers.includes(url.pathname.slice(root.length))){
    url.pathname=url.pathname.slice(0,-4)+'.webp';
    return Response.redirect(url.href,301);
  }
  if (!retiredSitePaths.some((path) => path === url.pathname)) return;
  url.pathname = "/archive";
  return Response.redirect(url.href, 301);
}
