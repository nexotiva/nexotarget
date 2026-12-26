import {constants} from 'node:fs';
import {open} from 'node:fs/promises';
import {isAbsolute} from 'node:path';
import {Request,Result} from '@nexotiva/nexotarget-schemas';
import {result} from '@nexotiva/nexotarget-core';
import {runCli,type CliOutput} from './index.js';
import type {Env} from './config.js';

// This adapter is a workflow guard, not an independent authentication or
// execution boundary. Only a trusted, isolated job may supply its environment.
const codes=['CHECK_RESULT','UNTRUSTED_WORKFLOW','INVALID_INPUT','INVALID_CHECK_RESULT'] as const;
type ActionCode=typeof codes[number];
export type ActionReport={actionCode:ActionCode;result:Result};
type Invoke=(args:readonly string[])=>Promise<CliOutput>;

export function trustedWorkflow(env:Env):boolean{
  return env.GITHUB_ACTIONS==='true'&&env.RUNNER_ENVIRONMENT==='github-hosted'&&
    (env.GITHUB_EVENT_NAME==='push'||env.GITHUB_EVENT_NAME==='workflow_dispatch')&&
    env.GITHUB_REF_TYPE==='branch'&&env.GITHUB_REF_PROTECTED==='true'&&
    typeof env.GITHUB_REF==='string'&&env.GITHUB_REF.length<=1024&&
    env.GITHUB_REF.startsWith('refs/heads/')&&env.GITHUB_REF.length>'refs/heads/'.length;
}
const reject=(actionCode:ActionCode,reason:'INVALID_REQUEST'|'INVALID_TRUSTED_CONTEXT'|'VERIFICATION_FAILED',request:Request|null=null):ActionReport=>
  ({actionCode,result:result('DENY',reason,request,null,true)});

function requestFromEnv(env:Env):{request:Request;live:boolean}|null{
  const live=env.NX_ACTION_LIVE??'false',digest=env.NX_ACTION_ARTIFACT_DIGEST??'';
  if(live!=='true'&&live!=='false')return null;
  const parsed=Request.safeParse({schemaVersion:1,mode:'enforce',environment:env.NX_ACTION_ENVIRONMENT,
    resource:env.NX_ACTION_RESOURCE,operation:env.NX_ACTION_OPERATION,...(digest!==''?{artifactDigest:digest}:{})});
  if(!parsed.success)return null;
  const r=parsed.data;
  if(r.operation!=='read_metadata'&&r.operation!=='apply_reviewed_migration')return null;
  if((r.operation==='apply_reviewed_migration')!==(r.artifactDigest!==undefined))return null;
  return {request:r,live:live==='true'};
}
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

export async function evaluateAction(env:Env,invoke:Invoke=runCli):Promise<ActionReport>{
  if(!trustedWorkflow(env))return reject('UNTRUSTED_WORKFLOW','INVALID_TRUSTED_CONTEXT');
  const input=requestFromEnv(env);
  if(!input)return reject('INVALID_INPUT','INVALID_REQUEST');
  const {request:r,live}=input;
  if(r.environment==='production')return {actionCode:'INVALID_INPUT',result:result('DENY','PRODUCTION_PROTECTED',r)};
  // Only validated scalars become arguments. No command execution, config path,
  // actual handle, credentials, mode, shell, evidence or approval from inputs.
  const args=['check','--environment',r.environment,'--resource',r.resource,'--operation',r.operation,
    '--mode','enforce','--format','json',...(r.artifactDigest?['--artifact-digest',r.artifactDigest]:[]),...(live?['--live']:[])];
  try{
    const output=await invoke(args);
    if(output.stderr!==''||typeof output.stdout!=='string'||Buffer.byteLength(output.stdout,'utf8')>8192)
      return reject('INVALID_CHECK_RESULT','VERIFICATION_FAILED',r);
    const parsed=Result.safeParse(JSON.parse(output.stdout));
    if(!parsed.success||!consistent(parsed.data,r,live,output.exitCode))
      return reject('INVALID_CHECK_RESULT','VERIFICATION_FAILED',r);
    return {actionCode:'CHECK_RESULT',result:parsed.data};
  }catch{return reject('INVALID_CHECK_RESULT','VERIFICATION_FAILED',r);}
}

export function encodeActionOutputs(report:ActionReport):string{
  if(!codes.includes(report.actionCode))throw Error('Invalid action report');
  const r=Result.parse(report.result);
  const values={
    'action-code':report.actionCode,decision:r.decision,'reason-code':r.reasonCode,
    'expected-environment':r.expectedEnvironment??'','resolved-environment':r.resolvedEnvironment??'',
    'exit-code':String(r.exitCode),'protection-level':r.protectionLevel,enforcement:String(r.enforcement),
    'execution-permitted':String(r.executionPermitted),'operation-executed':String(r.operationExecuted),
    'result-json':JSON.stringify(r)
  };
  return Object.entries(values).map(([key,value])=>key+'='+value+'\n').join('');
}
export async function writeActionOutputs(path:unknown,report:ActionReport):Promise<void>{
  if(typeof path!=='string'||path.length>4096||path.includes('\0')||!isAbsolute(path))throw Error('Invalid runner output path');
  // GitHub creates the output file for the current step. Do not create another
  // file, follow a POSIX final-component symlink or re-resolve the pathname.
  const flags=constants.O_WRONLY|constants.O_APPEND|(process.platform==='win32'?0:((constants.O_NOFOLLOW??0)|(constants.O_NONBLOCK??0)));
  const handle=await open(path,flags);
  try{
    if(!(await handle.stat()).isFile())throw Error('Invalid runner output file');
    await handle.writeFile(encodeActionOutputs(report),'utf8');
  }finally{await handle.close();}
}
