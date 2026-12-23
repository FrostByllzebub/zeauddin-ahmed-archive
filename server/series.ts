import series from '../lib/series.json' with {type:'json'};
import {getArticle} from '../lib/articles';
export function seriesResponse(request:Request){
 if(request.method!=='GET')return new Response(null,{status:405});
 const slug=new URL(request.url).searchParams.get('slug')||'';
 const group=series.find(g=>g.includes(slug));
 if(!group)return new Response(null,{status:404});
 const parts=group.map(getArticle);
 if(parts.some(a=>!a||a.publicationStatus==='unpublished'||a.rightsStatus!=='full_text_permitted'))return new Response(null,{status:404});
 return Response.json(parts.map(a=>({slug:a!.slug,title:a!.title,paragraphs:a!.body.flatMap(s=>s.paragraphs)})),{headers:{'Cache-Control':'public, max-age=300'}});
}
