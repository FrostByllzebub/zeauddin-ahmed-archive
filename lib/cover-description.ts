import descriptions from './cover-descriptions.json' with {type:'json'};
export function coverDescription(src:string,existing:string|undefined,title:string){
 return (descriptions as Record<string,string>)[src]||existing||title;
}
