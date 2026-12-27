import {spawn} from 'node:child_process';
import {isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import type {Readable} from 'node:stream';
import {ExecutionResult,ProtectedEnvelope,RunReport,type ProtectedEnvelope as Envelope} from '@nexotiva/nexotarget-schemas';
import {readOperatorConfig} from '@nexotiva/nexotarget-sdk/operator-config';
import {parseProtectedOperator,protectedWorkerEnv} from './protected-config.js';
import type {Env} from './config.js';

const INPUT_LIMIT=65536,PIPE_LIMIT=262144,OUTPUT_LIMIT=8192;
const fields={schemaVersion:1 as const,kind:'protected_run' as const};
type NotSubmittedReason=Extract<RunReport,{handoff:'NOT_SUBMITTED'}>['reasonCode'];
const notSubmitted=(reasonCode:NotSubmittedReason):RunReport=>({...fields,handoff:'NOT_SUBMITTED',reasonCode,execution:null,operationExecuted:false,exitCode:2});
const unconfirmed=():RunReport=>({...fields,handoff:'UNCONFIRMED',reasonCode:'WORKER_RESULT_UNAVAILABLE',execution:null,operationExecuted:null,exitCode:2});
export async function readBoundedJson(input:Readable,limit=INPUT_LIMIT):Promise<unknown>{
  let expired=false;
  const timer=setTimeout(()=>{expired=true;input.destroy();},5000);
  try{
    let size=0;const chunks:Buffer[]=[];
    for await(const chunk of input){
      const b=Buffer.isBuffer(chunk)?chunk:typeof chunk==='string'?Buffer.from(chunk,'utf8'):null;
      if(!b)throw Error('Invalid input');
      size+=b.length;if(size>limit)throw Error('Input limit');
      chunks.push(b);
    }
    if(expired)throw Error('Input deadline');
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks,size)));
  }finally{clearTimeout(timer);}
}
export const readWorkerPayload=(input:Readable)=>readBoundedJson(input,PIPE_LIMIT);
export type WorkerReply={stdout:string;stderr:string;exitCode:number|null};
type Launch=(payload:string,env:Record<string,string>)=>Promise<WorkerReply|null>;
const workerFile=fileURLToPath(new URL('./protected-worker-bin.js',import.meta.url));
export const launchProtectedWorker:Launch=(payload,env)=>new Promise(resolve=>{
  // Fixed trusted executable and compiled worker path. Never execute request
  // text, select a program from input, use a shell, or retry an uncertain call.
  // Node automatically propagates NODE_V8_COVERAGE even with an explicit env.
  // Suppress it at this privileged boundary; no instrumentation output path is inherited.
  const child=spawn(process.execPath,[workerFile],{shell:false,stdio:['pipe','pipe','pipe'],env:{...env,NODE_V8_COVERAGE:''},windowsHide:true});
  let stdout='',stderr='',size=0,finished=false;
  const finish=(reply:WorkerReply|null)=>{if(finished)return;finished=true;clearTimeout(timer);resolve(reply);};
  const terminate=()=>{try{child.kill();}catch{/* outcome remains unknown */}finish(null);};
  const timer=setTimeout(terminate,45000);
  child.stdout.on('data',(chunk:Buffer)=>{if(finished)return;size+=chunk.length;if(size>OUTPUT_LIMIT){terminate();return;}stdout+=chunk.toString('utf8');});
  child.stderr.on('data',(chunk:Buffer)=>{if(finished)return;size+=chunk.length;if(size>OUTPUT_LIMIT){terminate();return;}stderr+=chunk.toString('utf8');});
  child.on('error',terminate);
  child.stdin.on('error',terminate);
  child.on('close',(code,signal)=>finish(signal?null:{stdout,stderr,exitCode:code}));
  child.stdin.end(payload,'utf8');
});
function validWorkerReply(reply:WorkerReply|null,envelope:Envelope):RunReport{
  if(!reply||reply.stderr!==''||typeof reply.stdout!=='string'||Buffer.byteLength(reply.stdout,'utf8')>OUTPUT_LIMIT)return unconfirmed();
  const parsed=ExecutionResult.safeParse(JSON.parse(reply.stdout));
  if(!parsed.success||parsed.data.exitCode!==reply.exitCode)return unconfirmed();
  const r=parsed.data,v=r.verification;
  if(r.outcome==='COMMITTED'&&(!v||v.decision!=='ALLOW'||v.reasonCode!=='POLICY_MATCH'||v.exitCode!==0||
    v.mode!=='enforce'||v.expectedEnvironment!==envelope.request.environment||v.resolvedEnvironment!==envelope.request.environment))return unconfirmed();
  return RunReport.parse({...fields,handoff:'RESULT',reasonCode:'WORKER_RESULT',execution:r,operationExecuted:r.operationExecuted,exitCode:r.exitCode});
}
export async function runProtected(env:Env,input:Readable,launch:Launch=launchProtectedWorker):Promise<RunReport>{
  const path=env.NEXOTARGET_PHASE04_OPERATOR_CONFIG;
  if(env.NEXOTARGET_PROTECTED_RUN!=='YES'||env.NEXOTARGET_DISPOSABLE_ONLY!=='YES'||
    env.NODE_TLS_REJECT_UNAUTHORIZED==='0'||typeof path!=='string'||path.length>4096||!isAbsolute(path)||path.includes('\0'))
    return notSubmitted('OPERATOR_OPT_IN_REQUIRED');
  let envelope:Envelope;
  try{envelope=ProtectedEnvelope.parse(await readBoundedJson(input));}
  catch{return notSubmitted('INVALID_ENVELOPE');}
  if(envelope.request.environment==='production'||envelope.request.mode!=='enforce'||envelope.request.operation!=='apply_reviewed_migration')
    return notSubmitted('UNSUPPORTED_REQUEST');
  let payload:string,childEnv:Record<string,string>;
  try{
    const raw=await readOperatorConfig(path),snapshot=parseProtectedOperator(raw);
    childEnv=protectedWorkerEnv(snapshot,env);
    // Descriptor-bound operator snapshot goes privately to the fixed worker;
    // the requester cannot set it and there is no second pathname lookup.
    payload=JSON.stringify({operator:raw,envelope});
    if(Buffer.byteLength(payload,'utf8')>PIPE_LIMIT)throw Error('Worker input limit');
  }catch{return notSubmitted('INVALID_OPERATOR_CONFIG');}
  // After a launch attempt, any invalid/missing response is conservatively
  // uncertain. Never claim that no mutation occurred; never auto-retry.
  try{return validWorkerReply(await launch(payload,childEnv),envelope);}
  catch{return unconfirmed();}
}
export const formatRunReport=(r:RunReport,asJson:boolean):string=>{
  if(asJson)return JSON.stringify(r);
  const line=r.handoff==='RESULT'?r.execution.outcome+' / '+r.execution.reasonCode:r.handoff+' / '+r.reasonCode;
  const guidance=r.operationExecuted===null?'Outcome not confirmed. Stop; independently reconcile ledger and table. Do not retry.':
    r.operationExecuted?'Scoped commit confirmed by the protected worker.':'No migration submitted according to this result.';
  return 'NexoTarget — protected operator handoff\n'+line+'\n'+guidance+'\nExit code: '+r.exitCode;
};
