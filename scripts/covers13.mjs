import fs from 'node:fs';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {articles} from '../lib/articles.ts';
import {editorialCovers} from '../lib/editorialCovers.ts';

const seen=new Map(),issues=[],failed=[];
for(const a of articles){
 const {slug}=a,src=editorialCovers[slug]?.src||a.heroImage;
 if(!src?.startsWith('/articles/')||src.includes('..')||!fs.existsSync('public'+src)){failed.push(slug);continue;}
 const bytes=fs.readFileSync('public'+src);
 const img=sharp(bytes),{width:w,height:h}=await img.metadata();
 const hash=createHash('sha256').update(bytes).digest('hex');
 const flags=[];
 if(seen.has(hash))flags.push('একই ছবি · '+seen.get(hash));
 seen.set(hash,slug);
 if(Math.abs(w/h-1.5)>.01)flags.push('অনুপাত ৩:২ নয়');
 if(w<600||h<400)flags.push('ছোট ছবি');
 if(bytes.length>300*1024)flags.push('বড় ফাইল');
 // Low edge energy is a review hint. Soft illustrations may be intentional.
 const data=await img.resize(300,200,{fit:'contain'}).removeAlpha().greyscale().raw().toBuffer();
 let energy=0;
 for(let i=301;i<data.length-301;i++){
  if(i%300===0||i%300===299)continue;
  const edge=4*data[i]-data[i-1]-data[i+1]-data[i-300]-data[i+300];
  energy+=edge*edge;
 }
 if(energy/data.length<30)flags.push('ছবি অস্পষ্ট কি না দেখুন');
 if(flags.length)issues.push({slug,issues:flags});
}
if(failed.length)throw Error('Missing covers '+failed.join(','));
fs.mkdirSync('output/desk',{recursive:true});
fs.writeFileSync('output/desk/covers.json',JSON.stringify({count:articles.length,distinct:seen.size,issues},null,2));
console.log('Cover review',articles.length,seen.size,issues.length);
