import {parseArgs,type ParseArgsConfig} from 'node:util';
import {runProtected,formatRunReport} from './protected-run.js';
import type {RunReport} from '@nexotiva/nexotarget-schemas';
import {Request,type Result,type Identity,type TrustedContext} from '@nexotiva/nexotarget-schemas';
import {result} from '@nexotiva/nexotarget-core';
import {check,checkResolved,createDatabasePorts,type ResolverPorts} from '@nexotiva/nexotarget-sdk';
import {actualEnvironment,actualMatchesGrant,configPath,credentials,grantValid,initializeConfig,loadConfig,policyValid,resolverFor,identityKey,type Env,type CliConfig} from './config.js';

export const VERSION='0.1.0-alpha.2';
type Exit=0|1|2;
type Status='PASS'|'WARN'|'FAIL'|'SKIP';
type Diagnostic={id:string;status:Status;message:string};
export type CliOutput={stdout:string;stderr:string;exitCode:Exit};
export type Runtime={env:Env;nodeVersion:string;ports:ResolverPorts;protectedRun?:()=>Promise<RunReport>};
const defaultRuntime=():Runtime=>({env:process.env,nodeVersion:process.versions.node,ports:createDatabasePorts(),protectedRun:()=>runProtected(process.env,process.stdin)});
const supported=(v:string)=>/^(24|26)\.[0-9]+\.[0-9]+(?:[-+].*)?$/.test(v);
const output=(value:string,exitCode:Exit=0):CliOutput=>({stdout:value+'\n',stderr:'',exitCode});
const usageError=():CliOutput=>({stdout:'',stderr:'Invalid command, options, or configuration. Run nexotarget --help.\n',exitCode:2});
const help=`NexoTarget — Verify before you execute.
Public alpha CLI (advisory checks and separate protected operator handoff).

Usage:
  nexotarget doctor [--config PATH] [--format human|json] [--live]
  nexotarget init [--config PATH]
  nexotarget check --environment ENV --resource ID --operation OP
                   [--mode observe|enforce] [--artifact-digest SHA256]
                   [--config PATH] [--format human|json] [--live]
  nexotarget demo [--format human|json]
  nexotarget run --execute [--format human|json]  (operator only; one signed envelope on stdin)
  nexotarget --help | --version

Default: offline. No operation is executed. Live mode requires the independent
operator's absolute NEXOTARGET_OPERATOR_CONFIG and NEXOTARGET_DISPOSABLE_ONLY=YES.
Do not supply --config in live mode. Never use production or shared resources.
Run requires a separate trusted operator, explicit opt-in and a signed typed
artifact; never launch it from an agent-controlled environment. No arbitrary SQL.`;
const jsonOutput=(x:unknown,exit:Exit=0)=>output(JSON.stringify(x),exit);
const formatResult=(r:Result,asJson:boolean)=>asJson?jsonOutput(r,r.exitCode):
  output(`NexoTarget — advisory verification\n${r.decision} / ${r.reasonCode}\nExpected: ${r.expectedEnvironment??'unknown'}\nResolved: ${r.resolvedEnvironment??'unknown'}\nMode: ${r.mode??'unknown'}\nNo operation executed. Advisory ALLOW is not execution permission.\nExit code: ${r.exitCode}`,r.exitCode);
const failResult=(req:Request|null,reason:'INVALID_REQUEST'|'INVALID_TRUSTED_CONTEXT'|'TARGET_UNVERIFIED'|'PRODUCTION_PROTECTED'|'VERIFICATION_FAILED'|'SCOPE_MISMATCH'|'UNSUPPORTED_OPERATION',error=true)=>result('DENY',reason,req,null,error);
function liveOptIn(runtime:Runtime):boolean{
  return supported(runtime.nodeVersion)&&runtime.env.NEXOTARGET_DISPOSABLE_ONLY==='YES'&&
    runtime.env.NODE_TLS_REJECT_UNAUTHORIZED!=='0'&&typeof runtime.env.NEXOTARGET_OPERATOR_CONFIG==='string';
}

async function doctor(runtime:Runtime,argument:string|undefined,live:boolean,asJson:boolean):Promise<CliOutput>{
  const checks:Diagnostic[]=[];
  const add=(id:string,status:Status,message:string)=>checks.push({id,status,message});
  const skip=(id:string)=>add(id,'SKIP','Prerequisite unavailable.');
  const runtimeOk=supported(runtime.nodeVersion);
  add('runtime',runtimeOk?'PASS':'FAIL',runtimeOk?'Supported Node major for development.':'Use Node.js 24 or 26.');
  let c:CliConfig|undefined;
  try{
    const path=configPath(runtime.env,argument,live);
    if(path===undefined)add('configuration','WARN','No explicit operator configuration. Run init to create a template.');
    else{c=await loadConfig(path);add('configuration','PASS','Operator configuration has the required structure; this does not establish trust.');}
  }catch{add('configuration','FAIL','Configuration is missing, unsafe, incomplete or invalid. Use an independently prepared operator configuration.');}
  let ready=false;
  if(c){
    const policyOk=policyValid(c);
    add('policy',policyOk?'PASS':'FAIL',policyOk?'Policy digest and inventory are consistent.':'Review the trusted policy revision and inventory.');
    const actual=actualEnvironment(c),known=actual!==undefined;
    add('target_registration',known?'PASS':'FAIL',known?'Actual handle maps to an enrolled policy identity.':'Actual handle is not independently enrolled in the policy.');
    const grantOk=grantValid(c,Date.now());
    add('grant',grantOk?'PASS':'FAIL',grantOk?'Grant scope and validity interval are consistent.':'Review independent grant scope, target and expiration.');
    const same=known&&actualMatchesGrant(c);
    add('environment_consistency',same?'PASS':'FAIL',same?'Registered actual identity matches the expected grant; not live evidence.':'Registered target differs from the authorized identity.');
    const nonProd=known&&actual!=='production'&&c.context.grant.environment!=='production';
    add('disposable_scope',nonProd?'PASS':'FAIL',nonProd?'Non-production scope declared; operator must confirm isolation.':'Production or unknown destinations are not supported by this CLI.');
    const creds=credentials(c,runtime.env,c.actualHandle)!==undefined;
    add('credentials',creds?'PASS':'WARN',creds?'Required credential variables are present.':'Required credential variables are missing or invalid; values are never printed.');
    ready=runtimeOk&&policyOk&&known&&grantOk&&same&&nonProd&&creds;
  }else for(const id of ['policy','target_registration','grant','environment_consistency','disposable_scope','credentials'])skip(id);
  if(!live)add('live_database','SKIP','Offline by default. Use explicit operator-controlled live opt-in.');
  else if(!ready||!c||!liveOptIn(runtime))add('live_database','FAIL','Live prerequisites or disposable opt-in failed; no connection attempted.');
  else{
    const evidence=await resolverFor(c,runtime.env,runtime.ports).resolve(c.actualHandle);
    const verified=evidence.state==='verified'&&identityKey(evidence.identity)===identityKey(c.context.grant.targetIdentity);
    add('live_database',verified?'PASS':'FAIL',verified?'Read-only registered identity verified.':'Live identity verification unavailable or inconsistent.');
  }
  const exitCode:Exit=checks.some(c=>c.status==='FAIL')?1:0;
  const response={schemaVersion:1,kind:'doctor',checks,operationExecuted:false,exitCode};
  return asJson?jsonOutput(response,exitCode):output(['NEXOTARGET DOCTOR — read-only diagnostics',
    ...checks.map(c=>`[${c.status}] ${c.id}: ${c.message}`),'No operation executed.',`Exit code: ${exitCode}`].join('\n'),exitCode);
}

async function verifyRequest(runtime:Runtime,requestInput:unknown,argument:string|undefined,live:boolean):Promise<Result>{
  const parsed=Request.safeParse(requestInput);
  if(!parsed.success)return failResult(null,'INVALID_REQUEST');
  const req=parsed.data;
  if(!supported(runtime.nodeVersion))return failResult(req,'INVALID_TRUSTED_CONTEXT');
  if(req.operation!=='read_metadata'&&req.operation!=='apply_reviewed_migration')return failResult(req,'UNSUPPORTED_OPERATION',false);
  let c:CliConfig;
  try{
    const path=configPath(runtime.env,argument,live);
    if(path===undefined)return failResult(req,'INVALID_TRUSTED_CONTEXT');
    c=await loadConfig(path);
    if(!policyValid(c))return failResult(req,'INVALID_TRUSTED_CONTEXT');
  }catch{return failResult(req,'INVALID_TRUSTED_CONTEXT');}
  const actual=actualEnvironment(c);
  if(actual===undefined)return failResult(req,'TARGET_UNVERIFIED');
  if(actual==='production'||req.environment==='production'||c.context.grant.environment==='production')
    return failResult(req,'PRODUCTION_PROTECTED',false);
  if(!grantValid(c,Date.now()))return failResult(req,'SCOPE_MISMATCH',false);
  // No evidence can enter the CLI from a config file or a request argument.
  const offline=check(req,{...c.context,nowMs:Date.now(),evidence:{state:'unavailable'}});
  if(!live||offline.reasonCode!=='VERIFICATION_FAILED')return offline;
  if(!liveOptIn(runtime)||!credentials(c,runtime.env,c.actualHandle))return failResult(req,'VERIFICATION_FAILED');
  return checkResolved(req,c.context,resolverFor(c,runtime.env,runtime.ports),c.actualHandle);
}

function demo(asJson:boolean):CliOutput{
  const stage:Identity={provider:'postgresql',authorityId:'synthetic-demo',resourceId:'db-stage',endpointId:'stage',databaseId:'app'};
  const other:Identity={...stage,resourceId:'db-other',endpointId:'other'};
  const req:Request={schemaVersion:1,mode:'enforce',environment:'staging',resource:'db',operation:'apply_reviewed_migration',artifactDigest:'a'.repeat(64)};
  const revisionDigest='b'.repeat(64);
  const context:TrustedContext={schemaVersion:1,principalId:'synthetic-operator',nowMs:1000,
    policy:{state:'trusted',revisionDigest,maxEvidenceAgeMs:1000,inventory:[{environment:'staging',resource:'db',identity:stage},{environment:'production',resource:'db',identity:other}],denyOperations:[],approvalOperations:[]},
    grant:{principalId:'synthetic-operator',environment:'staging',resource:'db',operation:req.operation,artifactDigest:'a'.repeat(64),policyRevisionDigest:revisionDigest,targetIdentity:stage,notBeforeMs:500,expiresAtMs:2000},
    evidence:{state:'verified',level:'VERIFIED',identity:stage,issuedAtMs:900,expiresAtMs:1100}};
  const matching=check(req,context),mismatch=check(req,{...context,evidence:{state:'verified',level:'VERIFIED',identity:other,issuedAtMs:900,expiresAtMs:1100}});
  if(matching.decision!=='ALLOW'||mismatch.decision!=='DENY'||mismatch.reasonCode!=='TARGET_MISMATCH')return usageError();
  return asJson?jsonOutput({schemaVersion:1,synthetic:true,matching,mismatch,operationExecuted:false}):
    output('NEXOTARGET — synthetic offline demonstration\nMatching staging: ALLOW / POLICY_MATCH\nWrong destination: DENY / TARGET_MISMATCH\nNo real resources or credentials used. No operation executed.');
}

const configOptions={config:{type:'string' as const},format:{type:'string' as const},live:{type:'boolean' as const}};
export async function runCli(args:readonly string[],runtime:Runtime=defaultRuntime()):Promise<CliOutput>{
  try{
    if(args.length===0||(args.length===1&&args[0]==='--help'))return output(help);
    if(args.length===1&&args[0]==='--version')return output(VERSION);
    const [command,...rest]=args;
    if(!['doctor','init','check','demo','run'].includes(command??''))return usageError();
    const options:NonNullable<ParseArgsConfig['options']>=command==='check'?{...configOptions,environment:{type:'string' as const},resource:{type:'string' as const},
      operation:{type:'string' as const},mode:{type:'string' as const},'artifact-digest':{type:'string' as const}}:
      command==='doctor'?configOptions:command==='init'?{config:configOptions.config}:command==='run'?{format:configOptions.format,execute:{type:'boolean' as const}}:{format:configOptions.format};
    const {values,tokens}=parseArgs({args:rest,options,strict:true,allowPositionals:false,tokens:true});
    const seen=new Set<string>();
    for(const token of tokens){if(token.kind!=='option'||seen.has(token.name))return usageError();seen.add(token.name);}
    const stringValue=(key:string)=>typeof values[key]==='string'?values[key] as string:undefined;
    const format=stringValue('format')??'human';
    if(!['human','json'].includes(format))return usageError();
    const asJson=format==='json',live=values.live===true,arg=stringValue('config');
    if(command==='run'){
      if(values.execute!==true||!supported(runtime.nodeVersion)||!runtime.protectedRun)return usageError();
      const report=await runtime.protectedRun();
      return output(formatRunReport(report,asJson),report.exitCode);
    }
    if(command==='init'){
      await initializeConfig(arg??'nexotarget.local.json');
      return output('Created a non-secret, incomplete operator configuration template. No trust or credentials created. Complete it independently before use.');
    }
    if(command==='demo')return demo(asJson);
    if(command==='doctor')return await doctor(runtime,arg,live,asJson);
    const digest=stringValue('artifact-digest');
    const req={schemaVersion:1,mode:stringValue('mode')??'enforce',environment:stringValue('environment'),resource:stringValue('resource'),
      operation:stringValue('operation'),...(digest!==undefined?{artifactDigest:digest}:{})};
    return formatResult(await verifyRequest(runtime,req,arg,live),asJson);
  }catch{return usageError();}
}
