import { validPhotoBytes } from '../lib/memory-policy';
export async function sanitizePhoto(bytes:Uint8Array,type:string) {
 const nodeEntry="@cf-wasm/photon/node";
 const {PhotonImage}=typeof HTMLRewriter === "undefined" ? await import(/* @vite-ignore */ nodeEntry) as typeof import("@cf-wasm/photon/node") : await import("@cf-wasm/photon/workerd");
 if(bytes.byteLength>5*1024*1024 || !validPhotoBytes(bytes,type,4_000_000))throw new Error('Invalid or oversized image');
 const image=PhotonImage.new_from_byteslice(bytes);
 try {
  if(image.get_width()*image.get_height()>4_000_000)throw new Error('Image pixel limit');
  // Reconstruct from decoded pixels: no EXIF, GPS, comments or original container bytes.
  const clean=new PhotonImage(image.get_raw_pixels(),image.get_width(),image.get_height());
  try { const output=clean.get_bytes_webp();if(output.byteLength>5*1024*1024)throw new Error('Image output limit');return output; } finally {clean.free();}
 } finally {image.free();}
}
