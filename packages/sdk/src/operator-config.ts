// Internal operator-owned config reader shared by the CLI and reference worker.
// Parent directories and Windows ACLs must be protected by the independent operator.
import {constants,type BigIntStats} from 'node:fs';
import {open,type FileHandle} from 'node:fs/promises';
import {isAbsolute} from 'node:path';
const MAX_CONFIG_BYTES=131072;
const invalid=()=>Error('Invalid operator configuration');
const sameFileVersion=(a:BigIntStats,b:BigIntStats)=>a.dev===b.dev&&a.ino===b.ino&&a.size===b.size&&a.mtimeNs===b.mtimeNs&&a.ctimeNs===b.ctimeNs&&a.mode===b.mode&&a.uid===b.uid;

export async function readConfigFromHandle(handle:FileHandle):Promise<Record<string,unknown>>{
  const before=await handle.stat({bigint:true});
  if(!before.isFile()||before.size<1n||before.size>BigInt(MAX_CONFIG_BYTES))throw invalid();
  if(process.platform!=='win32'){
    if(typeof process.geteuid!=='function')throw invalid();
    const uid=BigInt(process.geteuid());
    if((before.mode&0o022n)!==0n||(before.uid!==uid&&before.uid!==0n))throw invalid();
  }
  const buffer=Buffer.alloc(MAX_CONFIG_BYTES+1);
  let size=0;
  while(size<buffer.length){
    const {bytesRead}=await handle.read(buffer,size,buffer.length-size,size);
    if(bytesRead===0)break;
    size+=bytesRead;
  }
  const after=await handle.stat({bigint:true});
  if(size<1||size>MAX_CONFIG_BYTES||BigInt(size)!==before.size||!sameFileVersion(before,after))throw invalid();
  const value:unknown=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buffer.subarray(0,size)));
  if(!value||typeof value!=='object'||Array.isArray(value))throw invalid();
  return value as Record<string,unknown>;
}
export async function readOperatorConfig(path:unknown):Promise<Record<string,unknown>>{
  if(typeof path!=='string'||!isAbsolute(path)||path.includes('\0'))throw invalid();
  const flags=constants.O_RDONLY|(process.platform==='win32'?0:((constants.O_NOFOLLOW??0)|(constants.O_NONBLOCK??0)));
  const handle=await open(path,flags);
  try{return await readConfigFromHandle(handle);}
  finally{await handle.close();}
}
