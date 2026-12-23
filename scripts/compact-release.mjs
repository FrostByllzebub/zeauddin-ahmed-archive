// Change delivery copies only. Keep the entire source library and local source maps.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
const cache='.sites-runtime/media-v1';
fs.mkdirSync(cache,{recursive:true});
const stash=fs.mkdtempSync('.sites-runtime/maps-');
let saved=0;
for(const file of fs.readdirSync('dist/server',{recursive:true})){
 if(!file.endsWith('.map'))continue;
 const source=path.join('dist/server',file),dest=path.join(stash,file);
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 saved+=fs.statSync(source).size;
 fs.renameSync(source,dest);
}
for (const file of fs.readdirSync('dist/client/articles',{recursive:true})){
 if(!/\.(png|webp)$/i.test(file))continue;
 const dest=path.join('dist/client/articles',file);
 const bytes=fs.readFileSync(dest);
 if(bytes.length<250000)continue;
 const png=file.toLowerCase().endsWith('.png');
 const entry=path.join(cache,createHash('sha256').update(bytes).digest('hex'));
 if(!fs.existsSync(entry)){
  const img=sharp(bytes);
  if((await img.metadata()).pages>1)continue;
  const result=await (png?img.png({palette:true,colours:256,effort:4}):img.webp({quality:80})).toBuffer();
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
