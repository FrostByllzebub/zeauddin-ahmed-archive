import assert from 'node:assert/strict';import test from 'node:test';
import { PhotonImage } from '@cf-wasm/photon';import { sanitizePhoto } from '../server/photo-sanitizer';
test('photo reconstruction removes original JPEG metadata and keeps decoded dimensions',async()=>{
 const image=new PhotonImage(new Uint8Array([220,20,10,255]),1,1);let jpeg:Uint8Array;
 try {jpeg=image.get_bytes_jpeg(90);}finally{image.free();}
 const metadata=Buffer.from('Exif\0\0II*\0\x08\0\0\0\0\0\0\0\0\0PRIVATE-GPS-AND-ARTIST');const segment=Buffer.alloc(metadata.length+4);segment[0]=255;segment[1]=225;segment.writeUInt16BE(metadata.length+2,2);metadata.copy(segment,4);
 const original=Buffer.concat([jpeg.subarray(0,2),segment,jpeg.subarray(2)]);const output=await sanitizePhoto(original,'image/jpeg');assert(!Buffer.from(output).includes(Buffer.from('PRIVATE-GPS')));assert.equal(Buffer.from(output).subarray(8,12).toString(),'WEBP');
 const decoded=PhotonImage.new_from_byteslice(output);try{assert.equal(decoded.get_width(),1);assert.equal(decoded.get_height(),1);}finally{decoded.free();}
});
test('photo signatures alone do not make corrupt image data acceptable',async()=>{
 await assert.rejects(sanitizePhoto(Buffer.from('not a photo'),'image/png')); 
 const corrupt=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQAAAABJRU5ErkJggg==','base64');await assert.rejects(sanitizePhoto(corrupt,'image/png')); 
 const image=new PhotonImage(new Uint8Array([255,0,0,255]),1,1);try{assert((await sanitizePhoto(image.get_bytes(),'image/png')).length>0);}finally{image.free();}
});
