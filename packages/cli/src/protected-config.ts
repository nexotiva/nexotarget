import {Policy} from '@nexotiva/nexotarget-schemas';
import {canonicalIdentity,createProtectedExecutor,type ExecutorOptions,type RegisteredTarget,type Credentials} from '@nexotiva/nexotarget-sdk';
import {object,identityKey,type Env} from './config.js';

type SecretNames={passwordEnv:string;apiKeyEnv?:string};
export type OperatorSnapshot={options:Omit<ExecutorOptions,'credentials'>;names:SecretNames};
const invalid=()=>Error('Invalid protected operator configuration');
const exact=(o:Record<string,unknown>,keys:readonly string[])=>Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const id=(x:unknown):x is string=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(x);
const envName=(x:unknown,kind:'PASSWORD'|'API_KEY'):x is string=>typeof x==='string'&&x.length<=128&&/^NEXOTARGET_[A-Z0-9_]+$/.test(x)&&x.endsWith('_'+kind);
const usable=(x:unknown):x is string=>typeof x==='string'&&x.length>0&&x.length<=4096&&!/[\x00-\x1f\x7f]/.test(x);

// Only independently trusted supervisor/worker code may call this.
// Schema validity and a process environment are not authentication.
export function parseProtectedOperator(raw:unknown):OperatorSnapshot{
  if(!object(raw)||!exact(raw,['schemaVersion','principalId','policy','actualHandle','approvalPublicKey','registrations'])||
    raw.schemaVersion!==1||!id(raw.principalId)||!id(raw.actualHandle)||typeof raw.approvalPublicKey!=='string'||
    !Array.isArray(raw.registrations)||raw.registrations.length<1||raw.registrations.length>1000)throw invalid();
  const policy=Policy.parse(raw.policy),names=new Map<string,SecretNames>(),registrations:RegisteredTarget[]=[];
  for(const entry of raw.registrations){
    if(!object(entry))throw invalid();
    const {passwordEnv,apiKeyEnv,...target}=entry;
    if(!id(target.handle)||target.role!=='nexotarget_executor'||names.has(target.handle)||!envName(passwordEnv,'PASSWORD')||
      (target.provider==='neon'?!envName(apiKeyEnv,'API_KEY'):apiKeyEnv!==undefined))throw invalid();
    names.set(target.handle,{passwordEnv,...(typeof apiKeyEnv==='string'?{apiKeyEnv}:{})});
    registrations.push(target as RegisteredTarget);
  }
  const options={registrations,actualHandle:raw.actualHandle,principalId:raw.principalId,policy,approvalPublicKey:raw.approvalPublicKey};
  // Factory validates registry, digest, key algorithm and actual role.
  // Construction never contacts a provider or reads credentials.
  createProtectedExecutor({...options,credentials:async()=>undefined});
  const ids=new Set<string>(),scopes=new Set<string>();
  for(const item of policy.inventory){
    const identity=identityKey(item.identity),scope=JSON.stringify([item.environment,item.resource]);
    if(ids.has(identity)||scopes.has(scope))throw invalid();
    ids.add(identity);scopes.add(scope);
  }
  if(policy.state!=='trusted'||registrations.some(t=>!ids.has(identityKey(canonicalIdentity(t)))))throw invalid();
  const target=registrations.find(t=>t.handle===raw.actualHandle),selected=names.get(raw.actualHandle);
  if(!target||!selected||policy.inventory.find(i=>identityKey(i.identity)===identityKey(canonicalIdentity(target)))?.environment==='production')throw invalid();
  return {options,names:selected};
}
export function protectedCredentials(names:SecretNames,env:Env):Credentials|undefined{
  const password=env[names.passwordEnv],apiKey=names.apiKeyEnv?env[names.apiKeyEnv]:undefined;
  if(!usable(password)||(names.apiKeyEnv&&!usable(apiKey)))return undefined;
  return {password,...(apiKey!==undefined?{apiKey}:{})};
}
// No inherited NODE_OPTIONS, PATH, TLS overrides, signing material,
// unrelated target credentials or request-controlled variables.
export function protectedWorkerEnv(snapshot:OperatorSnapshot,env:Env):Record<string,string>{
  const c=protectedCredentials(snapshot.names,env);
  if(!c)throw invalid();
  const out:Record<string,string>={NEXOTARGET_RUN_WORKER:'YES',NEXOTARGET_DISPOSABLE_ONLY:'YES',[snapshot.names.passwordEnv]:c.password};
  if(snapshot.names.apiKeyEnv&&c.apiKey!==undefined)out[snapshot.names.apiKeyEnv]=c.apiKey;
  if(process.platform==='win32'&&typeof env.SystemRoot==='string')out.SystemRoot=env.SystemRoot;
  return out;
}
