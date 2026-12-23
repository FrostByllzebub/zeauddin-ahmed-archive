import { searchExcerpts } from "./search-excerpts";
import {isStaging,releaseInfo,releaseResponse} from './release-policy';
import { handleArchiveSearch } from "./archive-search";
import { handleVitals } from "./vitals";
import { handleBackup } from "./backup";
import { handleAutomatedBackup } from "./automated-backup";
import { secureResponse } from "./security";
import siteHandler from "vinext/server/fetch-handler";
import { handleMemoryRequest } from "./memories";
import { retiredSiteRedirect } from "../lib/site-redirects";
import { handleEditorialRequest } from "./editorial-requests";
import { observeRequest, healthResponse } from "./monitoring";
import { handleArchiveAssistant, type AssistantEnv } from "./archive-assistant";
import {seriesResponse} from './series';
const worker = {
  async fetch(request: Request, env: AssistantEnv, ctx: ExecutionContext) {
    const secure=(value:Response)=>releaseResponse(request,secureResponse(request,value,env.CSP_REPORT_ONLY === "1"));
    return secure(await observeRequest(request, async () => {
    if(new URL(request.url).pathname==='/api/series')return seriesResponse(request);
    if(new URL(request.url).pathname === '/api/release') return new Response(JSON.stringify(releaseInfo(request)),{status:request.method==='GET'?200:405,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
    if(isStaging(request)&&new URL(request.url).pathname==='/robots.txt')return new Response('User-agent: *\nDisallow: /\n',{headers:{'Content-Type':'text/plain'}});
    if(new URL(request.url).pathname === "/api/health") return healthResponse(request,env);
    if(new URL(request.url).pathname === "/api/archive-assistant") return handleArchiveAssistant(request,env);
    if(new URL(request.url).pathname === "/api/archive-search") return secure(handleArchiveSearch(request));
    if(new URL(request.url).pathname === "/api/search-excerpts") return secure(searchExcerpts(request));
    if(new URL(request.url).pathname === "/api/maintenance/vitals") return secure(await handleVitals(request,env));
    if(new URL(request.url).pathname === "/api/maintenance/backup") return secure(await handleBackup(request,env));
    if(new URL(request.url).pathname === "/api/maintenance/automated-backup") return secure(await handleAutomatedBackup(request,env));
    const redirect = retiredSiteRedirect(request);
    if (redirect) return secure(redirect);
    if (new URL(request.url).pathname.startsWith("/api/editorial-requests"))
      return secure(await handleEditorialRequest(request, env));
    if (new URL(request.url).pathname.startsWith("/api/memories"))
      return secure(await handleMemoryRequest(request, env));
    return secure(await siteHandler.fetch(request, env, ctx));
    }));
  },
};

export default worker;
