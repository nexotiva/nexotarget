// One-shot reference worker for a trusted operator-owned process.
// The agent may supply only the stdin envelope. Never let it launch this worker
// with its own environment/configuration or read the worker's secrets.
import {readFile,stat} from 'node:fs/promises';
import {isAbsolute} from 'node:path';
import {createProtectedExecutor} from '@nexotiva/nexotarget-sdk';
const safeError=()=>{console.error('Protected executor worker rejected configuration or input.');process.exitCode=2;};
async function readEnvelope(){
  const chunks=[];let size=0;
  const deadline=setTimeout(()=>process.stdin.destroy(Error('Input deadline')),5000);
  try{
    for await(const chunk of process.stdin){
      size+=chunk.length;if(size>65536)throw Error('Input limit');
      chunks.push(chunk);
    }
  }finally{clearTimeout(deadline);}
  const value=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).sort().join(',')!=='approval,artifact,request')throw Error('Invalid input');
  return value;
}
async function main(){
  if(process.env.NEXOTARGET_DISPOSABLE_ONLY!=='YES')throw Error('Disposable opt-in required');
  const path=process.env.NEXOTARGET_PHASE03_OPERATOR_CONFIG;
  if(!path||!isAbsolute(path))throw Error('Trusted absolute config path required');
  const info=await stat(path);
  if(!info.isFile()||info.size>131072)throw Error('Invalid config');
  const config=JSON.parse(await readFile(path,'utf8'));
  if(!Array.isArray(config.registrations)||config.registrations.length>1000)throw Error('Invalid config');
  const registrations=[],secrets=new Map();
  for(const {passwordEnv,apiKeyEnv,...target} of config.registrations){
    if(!/^NEXOTARGET_[A-Z0-9_]+_PASSWORD$/.test(passwordEnv??'')||(target.provider==='neon'&&!/^NEXOTARGET_[A-Z0-9_]+_API_KEY$/.test(apiKeyEnv??'')))throw Error('Invalid config');
    registrations.push(target);secrets.set(target.handle,{passwordEnv,apiKeyEnv});
  }
  const executor=createProtectedExecutor({registrations,actualHandle:config.actualHandle,principalId:config.principalId,
    policy:config.policy,approvalPublicKey:config.approvalPublicKey,
    credentials:async handle=>{
      const names=secrets.get(handle);
      if(!names)return undefined;
      return {password:process.env[names.passwordEnv]??'',...(names.apiKeyEnv?{apiKey:process.env[names.apiKeyEnv]}:{})};
    }});
  const envelope=await readEnvelope();
  const output=await executor.execute(envelope.request,envelope.artifact,envelope.approval);
  console.log(JSON.stringify(output,null,2));process.exitCode=output.exitCode;
}
main().catch(safeError);
