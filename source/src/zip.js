// ZIP standard, sans dépendance. STORE à l'export : photos déjà compressées.
// Lecture STORE et DEFLATE, CRC vérifié ; pas de chiffrement ni ZIP64.
const encoder = new TextEncoder(), decoder = new TextDecoder('utf-8', { fatal: true });
const table = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let n = 0; n < 8; n++) value = (value & 1) ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});
export function crc32(bytes) { let crc = 0xffffffff; for (const byte of bytes) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8); return (crc ^ 0xffffffff) >>> 0; }
function safePath(name) {
  return name && name.length < 240 && !name.startsWith('/') && !name.includes('\\') && !name.includes(':') && !name.split('/').some(s => s === '..' || s === '.') && !/[\x00-\x1f]/.test(name);
}
export async function makeZip(files) {
  if (files.size > 1000) throw new Error('Trop de fichiers dans cette sauvegarde.');
  const parts=[], central=[]; let offset=0, size=0;
  for (const [name, content] of files) {
    if (!safePath(name)) throw new Error('Nom de fichier invalide.');
    const bytes=typeof content==='string'?encoder.encode(content):content instanceof Blob?new Uint8Array(await content.arrayBuffer()):content;
    size+=bytes.length; if (size>120*1024*1024) throw new Error('La sauvegarde dépasse 120 Mo. Exportez moins de recettes à la fois.');
    const filename=encoder.encode(name), crc=crc32(bytes);
    const header=new Uint8Array(30+filename.length), h=new DataView(header.buffer);
    h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(6,0x800,true); h.setUint16(12,33,true); h.setUint32(14,crc,true); h.setUint32(18,bytes.length,true); h.setUint32(22,bytes.length,true); h.setUint16(26,filename.length,true); header.set(filename,30);
    const entry=new Uint8Array(46+filename.length), c=new DataView(entry.buffer);
    c.setUint32(0,0x02014b50,true); c.setUint16(4,20,true); c.setUint16(6,20,true); c.setUint16(8,0x800,true); c.setUint16(14,33,true); c.setUint32(16,crc,true); c.setUint32(20,bytes.length,true); c.setUint32(24,bytes.length,true); c.setUint16(28,filename.length,true); c.setUint32(42,offset,true); entry.set(filename,46);
    parts.push(header,bytes); central.push(entry); offset+=header.length+bytes.length;
  }
  const centralSize=central.reduce((sum,c)=>sum+c.length,0), end=new Uint8Array(22), e=new DataView(end.buffer);
  e.setUint32(0,0x06054b50,true); e.setUint16(8,files.size,true); e.setUint16(10,files.size,true); e.setUint32(12,centralSize,true); e.setUint32(16,offset,true);
  return new Blob([...parts,...central,end],{type:'application/zip'});
}
export async function readZip(file) {
  if (file.size>125*1024*1024) throw new Error('Archive trop volumineuse (125 Mo maximum).');
  const bytes=new Uint8Array(await file.arrayBuffer()), v=new DataView(bytes.buffer);
  function ensure(offset,length) { if(offset<0||length<0||offset+length>bytes.length) throw new Error('Archive ZIP tronquée.'); }
  let end=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--) if(v.getUint32(i,true)===0x06054b50 && i+22+v.getUint16(i+20,true)===bytes.length){end=i;break;}
  if(end<0) throw new Error('Ce fichier n’est pas une archive ZIP valide.');
  const count=v.getUint16(end+10,true), centralOffset=v.getUint32(end+16,true), centralSize=v.getUint32(end+12,true);
  if(v.getUint16(end+4,true)||v.getUint16(end+6,true)||count!==v.getUint16(end+8,true)||count>1000||centralOffset===0xffffffff) throw new Error('ZIP multi-volume, ZIP64 ou trop volumineux non pris en charge.');
  ensure(centralOffset,centralSize); if(centralOffset+centralSize>end) throw new Error('Table ZIP invalide.');
  let cursor=centralOffset,total=0; const result=new Map();
  for(let i=0;i<count;i++) {
    ensure(cursor,46); if(v.getUint32(cursor,true)!==0x02014b50) throw new Error('Table ZIP invalide.');
    const flags=v.getUint16(cursor+8,true),method=v.getUint16(cursor+10,true),crc=v.getUint32(cursor+16,true),packed=v.getUint32(cursor+20,true),unpacked=v.getUint32(cursor+24,true),n=v.getUint16(cursor+28,true),extra=v.getUint16(cursor+30,true),comment=v.getUint16(cursor+32,true),local=v.getUint32(cursor+42,true);
    ensure(cursor+46,n+extra+comment); const name=decoder.decode(bytes.slice(cursor+46,cursor+46+n)); cursor+=46+n+extra+comment;
    if(!safePath(name)||result.has(name)||flags&1||![0,8].includes(method)) throw new Error('Contenu ZIP non autorisé.');
    total+=unpacked; if(unpacked>12*1024*1024||total>120*1024*1024) throw new Error('Contenu décompressé trop volumineux.');
    ensure(local,30); if(v.getUint32(local,true)!==0x04034b50||v.getUint16(local+8,true)!==method) throw new Error('En-tête ZIP invalide.');
    const ln=v.getUint16(local+26,true),le=v.getUint16(local+28,true); ensure(local+30,ln+le);
    if(decoder.decode(bytes.slice(local+30,local+30+ln))!==name) throw new Error('Noms ZIP incohérents.');
    const start=local+30+ln+le; ensure(start,packed); if(start+packed>centralOffset) throw new Error('Données ZIP invalides.');
    let data=bytes.slice(start,start+packed);
    if(method===8){
      let stream; try { stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')); } catch { throw new Error('Ce navigateur ne lit pas ce ZIP compressé. Utilisez un ZIP exporté par Popote ou un navigateur récent.'); }
      const reader=stream.getReader(), chunks=[]; let actual=0;
      try { for(;;){const part=await reader.read();if(part.done)break;actual+=part.value.length;if(actual>unpacked||actual>12*1024*1024){await reader.cancel();throw new Error('Décompression ZIP excessive.');}chunks.push(part.value);} } finally {reader.releaseLock();}
      data=new Uint8Array(actual); let offset=0; for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.length;}
    }
    if(data.length!==unpacked||crc32(data)!==crc) throw new Error('Le ZIP est endommagé : contrôle d’intégrité incorrect.');
    result.set(name,data);
  }
  if(cursor!==centralOffset+centralSize) throw new Error('Table ZIP incohérente.');
  return result;
}
