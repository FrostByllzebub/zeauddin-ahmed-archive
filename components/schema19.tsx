import {sitePages,siteOrigin} from '../lib/site-pages';
import {structuredDataJson} from '../lib/article-seo';
export function PageSchema({route}:{route:string}){
 const page=sitePages.find(p=>p.path===route);
 if(!page)throw Error('Unknown page '+route);
 const url=siteOrigin+route;
 const site={'@type':'WebSite','@id':siteOrigin+'/#website',name:'জিয়ার দৃষ্টিতে',url:siteOrigin+'/',inLanguage:'bn-BD'};
 const schema=route==='/'?{...site,description:page.description,about:{'@id':siteOrigin+'/about#author','@type':'Person',name:'জিয়াউদ্দীন আহমেদ',alternateName:'Zeauddin Ahmed'}}:{
  '@type':['/explore','/archive','/bibliography'].includes(route)||route.startsWith('/books/')?'CollectionPage':'WebPage',
  '@id':url+'#page',url,name:page.title,description:page.description,inLanguage:'bn-BD',isPartOf:site
 };
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredDataJson({'@context':'https://schema.org',...schema})}}/>;
}
