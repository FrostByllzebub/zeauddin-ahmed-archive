// Change delivery copies only. Keep the entire source library and local source maps.
import legacyCovers from '../lib/legacy-cover-names.json' with {type:'json'};
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
const cache='.sites-runtime/media-v2';
fs.mkdirSync(cache,{recursive:true});
const stash=fs.mkdtempSync('.sites-runtime/maps-');
let saved=0;
// Internal navigation uses regular document anchors. Preserve generated Flight copies
// outside the deployable tree only where the full HTML route also exists.
for(const dir of ['articles','guide','books']){
 const base=path.join('dist/client',dir);
 if(!fs.existsSync(base))continue;
 for(const name of fs.readdirSync(base)){
  if(!name.endsWith('.txt')||!fs.existsSync(path.join(base,name.slice(0,-4)+'.html')))continue;
  const file=path.join(base,name);
  if(!/^[a-f0-9]+:/.test(fs.readFileSync(file,'utf8')))continue;
  fs.renameSync(file,path.join(stash,dir+'-'+name));
  saved+=fs.statSync(path.join(stash,dir+'-'+name)).size;
 }
}
for(const file of fs.readdirSync('dist/server',{recursive:true})){
 if(!file.endsWith('.map'))continue;
 const source=path.join('dist/server',file),dest=path.join(stash,file);
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 saved+=fs.statSync(source).size;
 fs.renameSync(source,dest);
}
// Keep every original PNG in source and archive the redundant build copy.
for(const name of legacyCovers){
 if(!/^[a-z0-9-]+\.png$/.test(name))throw Error('Invalid cover name');
 const src=path.join('dist/client/articles/generated-covers',name);
 const dest=src.slice(0,-4)+'.webp';
 const bytes=fs.readFileSync(src);
 if(!bytes.equals(fs.readFileSync(path.join('public/articles/generated-covers',name)))||fs.existsSync(dest))throw Error(name);
 const key=path.join(cache,'legacy-'+createHash('sha256').update(bytes).digest('hex'));
 if(!fs.existsSync(key))await sharp(bytes).webp({quality:83}).toFile(key+'.tmp.webp').then(()=>fs.renameSync(key+'.tmp.webp',key));
 const input=await sharp(bytes).metadata(),output=await sharp(key).metadata();
 if(input.width!==output.width||input.height!==output.height||output.format!=='webp')throw Error(name);
 fs.copyFileSync(key,dest);
 saved+=bytes.length-fs.statSync(dest).size;
 fs.renameSync(src,path.join(stash,name));
}
for (const file of fs.readdirSync('dist/client/articles',{recursive:true})){
 if(!/\.(png|webp)$/i.test(file))continue;
 const dest=path.join('dist/client/articles',file);
 const bytes=fs.readFileSync(dest);
 if(bytes.length<90000)continue;
 const png=file.toLowerCase().endsWith('.png');
 const entry=path.join(cache,createHash('sha256').update(bytes).digest('hex'));
 if(!fs.existsSync(entry)){
  const img=sharp(bytes);
  if((await img.metadata()).pages>1)continue;
  const result=await (png?img.png({palette:true,colours:160,effort:4}):img.webp({quality:72})).toBuffer();
  fs.writeFileSync(entry,result);
 }
 const compact=fs.readFileSync(entry);
 if(compact.length<bytes.length*0.85){
  const a=await sharp(bytes).metadata(),b=await sharp(compact).metadata();
  if(a.width!==b.width||a.height!==b.height||a.format!==b.format)throw Error(file);
  fs.writeFileSync(dest,compact);saved+=bytes.length-compact.length;
 }
}
console.log('Deployment bytes saved:',saved);

// Preserve the source artwork. Reject missing or unreadable covers, and
// report atypical aspect ratios and low resolutions for visual review.
const mapping='dist/client/archive-art.json';
if(fs.existsSync(mapping)){
 const covers=JSON.parse(fs.readFileSync(mapping,'utf8'));
 const review=[];
 for(const [slug,url] of Object.entries(covers)){
  const {width,height}=await sharp('dist/client'+url).metadata();
  if(!width||!height)throw Error('Invalid cover: '+slug);
  if(width<600||height<360||Math.abs(width/height-1.5)>.02)review.push({slug,width,height});
 }
 fs.mkdirSync('output/editorial',{recursive:true});
 fs.writeFileSync('output/editorial/cover-review.json',JSON.stringify(review,null,2));
 console.log('Cover mappings checked:',Object.keys(covers).length,'manual crop review:',review.length);
}
