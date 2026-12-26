import {Result,type Request} from '@nexotiva/nexotarget-schemas';
import {runCli,type CliOutput} from './index.js';
export type AdvisoryInvoke=(args:readonly string[])=>Promise<CliOutput>;
function consistent(r:Result,request:Request,live:boolean,exitCode:number):boolean{
  if(r.exitCode!==exitCode)return false;
  if(r.expectedEnvironment!==request.environment||r.mode!=='enforce'){
    // An SDK internal failure can have no request context. Never permit it.
    if(!(r.decision==='DENY'&&r.exitCode===2&&r.expectedEnvironment===null&&r.mode===null&&r.resolvedEnvironment===null))return false;
  }
  if(r.decision==='ALLOW')return live&&r.exitCode===0&&r.reasonCode==='POLICY_MATCH'&&
    r.expectedEnvironment===request.environment&&r.resolvedEnvironment===request.environment&&r.mode==='enforce';
  if(r.exitCode===0||r.reasonCode==='POLICY_MATCH')return false;
  if(r.decision==='APPROVAL_REQUIRED')return r.exitCode===1&&r.reasonCode==='APPROVAL_REQUIRED'&&
    r.resolvedEnvironment===request.environment;
  return r.reasonCode!=='APPROVAL_REQUIRED';
}


// Only schema-validated request scalars are forwarded; the operator owns the
// CLI environment, config, actual route and live opt-in. Never run an operation.
export async function invokeAdvisory(r:Request,live:boolean,invoke:AdvisoryInvoke=runCli):Promise<Result|null>{
  const args=['check','--environment',r.environment,'--resource',r.resource,'--operation',r.operation,
    '--mode','enforce','--format','json',...(r.artifactDigest?['--artifact-digest',r.artifactDigest]:[]),...(live?['--live']:[])];
  try{
    const output=await invoke(args);
    if(output.stderr!==''||typeof output.stdout!=='string'||Buffer.byteLength(output.stdout,'utf8')>8192)return null;
    const parsed=Result.safeParse(JSON.parse(output.stdout));
    return parsed.success&&consistent(parsed.data,r,live,output.exitCode)?parsed.data:null;
  }catch{return null;}
}
