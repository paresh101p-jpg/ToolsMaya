/** Dependency-free framing/dimension validator for hash-pinned JPEG images. */
import { createHash } from 'node:crypto';
const SOF=new Set([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf]);
const supported=new Set([0xc0,0xc1,0xc2]);
function bad(){throw Error('JPEG framing or dimensions invalid');}
export function inspectJpeg(buf){
 if(!Buffer.isBuffer(buf)||buf.length<8||buf[0]!==0xff||buf[1]!==0xd8||buf.at(-2)!==0xff||buf.at(-1)!==0xd9)bad();
 let i=2,frame=null,scan=false,sawScan=false,scanBytes=0;
 while(i<buf.length){
  if(scan){
   // Entropy data can contain stuffed FF00 and restart markers. Only a
   // non-stuffed marker ends the scan; don't treat payload bytes as segments.
   while(i<buf.length&&buf[i]!==0xff){i++;scanBytes++;}
   if(i>=buf.length)bad();
  }else if(buf[i]!==0xff)bad();
  i++;
  while(i<buf.length&&buf[i]===0xff)i++;
  if(i>=buf.length)bad();
  const marker=buf[i++];
  if(scan&&marker===0x00){scanBytes++;continue;}
  if(scan&&marker>=0xd0&&marker<=0xd7)continue;
  if(scan){if(!scanBytes)bad();scan=false;}
  if(marker===0xd9){
   if(i!==buf.length||!frame||!sawScan)bad();
   return {format:'jpeg',width:frame.width,height:frame.height,bytes:buf.length};
  }
  if(marker===0xd8||marker===0x00||marker===0x01||(marker>=0xd0&&marker<=0xd7)||marker===0xdc)bad();
  // Allow only supported JPEG coding/frame/tables, APP and COM segments.
  if(!(SOF.has(marker)||[0xc4,0xdb,0xdd,0xda,0xfe].includes(marker)||(marker>=0xe0&&marker<=0xef)))bad();
  if(i+2>buf.length)bad();
  const len=buf.readUInt16BE(i),end=i+len;
  if(len<2||end>buf.length-2)bad();
  const start=i+2;
  if(SOF.has(marker)){
   if(frame||!supported.has(marker)||len<11||buf[start]!==8)bad();
   const height=buf.readUInt16BE(start+1),width=buf.readUInt16BE(start+3),n=buf[start+5];
   if(!width||!height||width>4096||height>4096||![1,3].includes(n)||len!==8+3*n)bad();
   const components=new Set();
   for(let j=0;j<n;j++){
    const at=start+6+j*3,id=buf[at],sample=buf[at+1],table=buf[at+2];
    if(components.has(id)||!(sample>>4)||!(sample&15)||sample>>4>4||(sample&15)>4||table>3)bad();
    components.add(id);
   }
   frame={width,height,components};
  }else if(marker===0xda){
   if(!frame||len<8)bad();
   const n=buf[start];
   if(n<1||n>frame.components.size||len!==6+2*n)bad();
   const seen=new Set();
   for(let j=0;j<n;j++){const id=buf[start+1+2*j];if(!frame.components.has(id)||seen.has(id))bad();seen.add(id);}
   scan=true;sawScan=true;scanBytes=0;
  }
  i=end;
 }
 bad();
}
export function verifyApprovedJpeg(buf,expected){
 if(!expected||!Number.isInteger(expected.bytes)||expected.bytes<1000||expected.bytes>8*1024*1024||!Number.isInteger(expected.width)||!Number.isInteger(expected.height)||!(/^[0-9a-f]{64}$/).test(expected.sha256||'')||
  !Buffer.isBuffer(buf)||buf.length!==expected.bytes||createHash('sha256').update(buf).digest('hex')!==expected.sha256)
   throw Error('Approved JPEG bytes or SHA mismatch');
 const m=inspectJpeg(buf);
 if(m.width!==expected.width||m.height!==expected.height)throw Error('Approved JPEG dimensions mismatch');
 return m;
}
