import seventh from './phase7-art.json' with {type:'json'};
import sixth from './phase6-art.json' with {type:'json'};
import newArt from './phase5-art.json' with {type:'json'};
import artwork from './phase4-art.json' with {type:'json'};
import pilot from './pilot.json' with {type:'json'};
export type EditorialCover = { src: string; alt: string; width: number; height: number; disclosure: string };

export const editorialCovers: Record<string, EditorialCover> = {
  ...Object.fromEntries(Object.entries({...artwork,...newArt,...sixth,...seventh}).map(([slug,image])=>[slug,{...image,width:612,height:408,disclosure:'আর্কাইভের জন্য AI দিয়ে তৈরি প্রতীকী সম্পাদকীয় চিত্র'}])),
  ...Object.fromEntries(Object.entries(pilot).map(([slug,image])=>[slug,{...image,src:'/articles'+image.src,width:612,height:408,disclosure:'আর্কাইভের জন্য AI দিয়ে তৈরি প্রতীকী সম্পাদকীয় চিত্র'}])),
  "2026-09-01-bidyut-jay-ashe-jobab-thake-na": {
    "src": "/articles/editorial-gouache-v1/2026-09-01-bidyut-jay-ashe-jobab-thake-na.webp",
    "alt": "জ্বালানো তেলের বাতির আলোয় খোলা খাতার পাশে এক শিক্ষার্থী; জানালার বাইরে অন্ধকার কারখানা এবং দেয়ালে নির্দেশ করা হাতের ছায়া।",
    "width": 1536,
    "height": 1024,
    "disclosure": "আর্কাইভের জন্য AI দিয়ে তৈরি প্রতীকী সম্পাদকীয় চিত্র"
  }
};
