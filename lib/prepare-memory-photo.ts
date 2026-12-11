export async function prepareMemoryPhoto(file:File):Promise<File> {
 const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});
 try {
  const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const context=canvas.getContext('2d');if(!context)throw new Error('ছবিটি প্রস্তুত করা যায়নি।');
  context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('ছবিটি প্রস্তুত করা যায়নি।')),'image/webp',.9));
  return new File([blob],'memory-photo.webp',{type:blob.type});
 } finally {bitmap.close();}
}
