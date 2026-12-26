// Internal reference worker helper. Only a trusted supervisor supplies the path.
// The operator must protect the file AND its containing directories from untrusted
// writers; descriptor binding is not a substitute for an OS isolation boundary.
import {constants} from 'node:fs';
import {open} from 'node:fs/promises';
import {isAbsolute} from 'node:path';

const MAX_CONFIG_BYTES=131072;
const invalid=()=>Error('Invalid operator configuration');
const sameFileVersion=(a,b)=>a.dev===b.dev&&a.ino===b.ino&&a.size===b.size&&a.mtimeNs===b.mtimeNs&&a.ctimeNs===b.ctimeNs&&a.mode===b.mode&&a.uid===b.uid;

/** Read the already-open file, never a second pathname lookup. Caller owns closure.
 * Exported for deterministic descriptor-binding regression tests, not the SDK. */
export async function readConfigFromHandle(handle){
  const before=await handle.stat({bigint:true});
  if(!before.isFile()||before.size<1n||before.size>BigInt(MAX_CONFIG_BYTES))throw invalid();
  if(process.platform!=='win32'){
    // A root-owned or worker-owned config is acceptable; never a shared writable one.
    const uid=BigInt(process.geteuid());
    if((before.mode&0o022n)!==0n||(before.uid!==uid&&before.uid!==0n))throw invalid();
  }
  // Bound memory even if the opened file grows during the read.
  const buffer=Buffer.alloc(MAX_CONFIG_BYTES+1);
  let size=0;
  while(size<buffer.length){
    const {bytesRead}=await handle.read(buffer,size,buffer.length-size,size);
    if(bytesRead===0)break;
    size+=bytesRead;
  }
  const after=await handle.stat({bigint:true});
  if(size<1||size>MAX_CONFIG_BYTES||BigInt(size)!==before.size||!sameFileVersion(before,after))throw invalid();
  const value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buffer.subarray(0,size)));
  if(!value||typeof value!=='object'||Array.isArray(value))throw invalid();
  return value;
}

export async function readOperatorConfig(path){
  if(typeof path!=='string'||!isAbsolute(path)||path.includes('\0'))throw invalid();
  // On POSIX, do not follow a final-component symlink or block opening a FIFO.
  // Windows has different filesystem semantics: operator-owned path/ACLs are required.
  const flags=constants.O_RDONLY|(process.platform==='win32'?0:((constants.O_NOFOLLOW??0)|(constants.O_NONBLOCK??0)));
  const handle=await open(path,flags);
  try{return await readConfigFromHandle(handle);}
  finally{await handle.close();}
}
