import {open} from 'node:fs/promises';
import {isAbsolute,resolve} from 'node:path';
import {TrustedContext,type Identity,type Environment} from '@nexotiva/nexotarget-schemas';
import {canonicalIdentity,createTargetResolver,createDatabasePorts,policyDigest,type OperatorContext,type RegisteredTarget,type ResolverPorts,type Credentials} from '@nexotiva/nexotarget-sdk';
import {readOperatorConfig} from '@nexotiva/nexotarget-sdk/operator-config';

type SecretNames={passwordEnv:string;apiKeyEnv?:string};
export type CliConfig={context:OperatorContext;registrations:RegisteredTarget[];actualHandle:string;names:Map<string,SecretNames>};
export type Env=Readonly<Record<string,string|undefined>>;
export const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const exact=(x:Record<string,unknown>,keys:string[])=>{
  const actual=Object.keys(x);
  return actual.length===keys.length&&actual.every(key=>keys.includes(key));
};
const invalid=()=>Error('Invalid operator configuration');
const id=(x:unknown):x is string=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(x);
const envName=(x:unknown,kind:'PASSWORD'|'API_KEY'):x is string=>typeof x==='string'&&x.length<=128&&
  /^NEXOTARGET_[A-Z0-9_]+$/.test(x)&&x.endsWith('_'+kind);
const usable=(x:unknown):x is string=>typeof x==='string'&&x.length>0&&x.length<=4096&&!/[\x00-\x1f\x7f]/.test(x);
export const identityKey=(i:Identity)=>JSON.stringify([i.provider,i.authorityId,i.resourceId,i.endpointId,i.databaseId]);

export const emptyTemplate=()=>({schemaVersion:1,principalId:null,policy:null,grant:null,actualHandle:null,registrations:[]});
export async function initializeConfig(path:string):Promise<void>{
  // Exclusive create, never overwrite; caller protects the parent directory and ACLs.
  const handle=await open(resolve(path),'wx',0o600);
  try{await handle.writeFile(JSON.stringify(emptyTemplate(),null,2)+'\n','utf8');}
  finally{await handle.close();}
}
export function configPath(env:Env,argument:string|undefined,live:boolean):string|undefined{
  // In live mode the path and opt-in belong to the independent operator's environment.
  // Request arguments must not select trusted configuration or actual physical handles.
  if(live&&argument!==undefined)throw invalid();
  const path=argument??env.NEXOTARGET_OPERATOR_CONFIG;
  if(path===undefined)return undefined;
  if(path.length===0||path.length>4096||path.includes('\0')||(live&&!isAbsolute(path)))throw invalid();
  return resolve(path);
}
export async function loadConfig(path:string):Promise<CliConfig>{
  const raw=await readOperatorConfig(path);
  if(!exact(raw,['schemaVersion','principalId','policy','grant','actualHandle','registrations'])||
    raw.schemaVersion!==1||!id(raw.actualHandle)||!Array.isArray(raw.registrations)||raw.registrations.length<1||raw.registrations.length>1000)throw invalid();
  const context=TrustedContext.parse({schemaVersion:1,principalId:raw.principalId,policy:raw.policy,grant:raw.grant,nowMs:0,evidence:{state:'unavailable'}});
  const names=new Map<string,SecretNames>(),registrations:RegisteredTarget[]=[];
  for(const entry of raw.registrations){
    if(!object(entry))throw invalid();
    const {passwordEnv,apiKeyEnv,...target}=entry;
    if(!id(target.handle)||target.role!=='nexotarget_probe'||!envName(passwordEnv,'PASSWORD')||
      (target.provider==='neon'?!envName(apiKeyEnv,'API_KEY'):apiKeyEnv!==undefined)||names.has(target.handle))throw invalid();
    names.set(target.handle,{passwordEnv,...(typeof apiKeyEnv==='string'?{apiKeyEnv}:{})});
    registrations.push(target as RegisteredTarget);
  }
  // Reuse SDK strict registry validation. Factory construction does not access a network or secrets.
  createTargetResolver(registrations,async()=>undefined,createDatabasePorts());
  const {nowMs:_now,evidence:_evidence,...operator}=context;
  return {context:operator,registrations,actualHandle:raw.actualHandle,names};
}
export function policyValid(c:CliConfig):boolean{
  const {revisionDigest,...content}=c.context.policy;
  if(content.state!=='trusted'||policyDigest(content)!==revisionDigest)return false;
  const ids=new Set<string>(),resources=new Set<string>();
  for(const item of content.inventory){
    const i=identityKey(item.identity),r=JSON.stringify([item.environment,item.resource]);
    if(ids.has(i)||resources.has(r))return false;
    ids.add(i);resources.add(r);
  }
  return c.registrations.every(t=>ids.has(identityKey(canonicalIdentity(t))));
}
export function actualEnvironment(c:CliConfig):Environment|undefined{
  const t=c.registrations.find(t=>t.handle===c.actualHandle);
  return t&&c.context.policy.inventory.find(i=>identityKey(i.identity)===identityKey(canonicalIdentity(t)))?.environment;
}
export function actualMatchesGrant(c:CliConfig):boolean{
  const t=c.registrations.find(t=>t.handle===c.actualHandle);
  return !!t&&identityKey(canonicalIdentity(t))===identityKey(c.context.grant.targetIdentity);
}
export function grantValid(c:CliConfig,now:number):boolean{
  const {grant:g,policy:p,principalId}=c.context;
  const expected=p.inventory.find(i=>i.environment===g.environment&&i.resource===g.resource);
  return !!expected&&identityKey(expected.identity)===identityKey(g.targetIdentity)&&g.principalId===principalId&&
    g.policyRevisionDigest===p.revisionDigest&&g.notBeforeMs<=now&&now<g.expiresAtMs&&g.notBeforeMs<g.expiresAtMs&&
    (g.operation==='apply_reviewed_migration'?g.artifactDigest!==undefined:g.artifactDigest===undefined);
}
export function credentials(c:CliConfig,env:Env,handle:string):Credentials|undefined{
  const names=c.names.get(handle);
  if(!names)return undefined;
  const password=env[names.passwordEnv],apiKey=names.apiKeyEnv?env[names.apiKeyEnv]:undefined;
  if(!usable(password)||(names.apiKeyEnv&&!usable(apiKey)))return undefined;
  return {password,...(apiKey!==undefined?{apiKey}:{})};
}
export const resolverFor=(c:CliConfig,env:Env,ports:ResolverPorts)=>createTargetResolver(c.registrations,async handle=>credentials(c,env,handle),ports,{timeoutMs:30000});
