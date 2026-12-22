/** PNG container validation. CRC-32 detects accidental corruption, not authenticity. */
export function pngCRC(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function validPNG(bytes: Uint8Array) {
  if (bytes.length < 57 || ![137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v)) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset=8, data=false, endedData=false, count=0;
  while (offset+12<=bytes.length) {
    const size=view.getUint32(offset);
    if (size>bytes.length-offset-12) return false;
    const type=String.fromCharCode(...bytes.subarray(offset+4,offset+8));
    if (!/^[A-Za-z]{4}$/.test(type) || pngCRC(bytes.subarray(offset+4,offset+8+size))!==view.getUint32(offset+8+size)) return false;
    if (count++===0 ? type!=='IHDR'||size!==13 : type==='IHDR') return false;
    if (type==='IDAT') { if (endedData) return false; data=true; }
    else if (data) endedData=true;
    offset+=size+12;
    if (type==='IEND') return data && size===0 && offset===bytes.length;
  }
  return false;
}
