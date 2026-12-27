import { Evidence, type Identity, type TrustedContext } from '@nexotiva/nexotarget-schemas';
import { isAbsolute } from 'node:path';

export type TargetEvidence = TrustedContext['evidence'];
type Base = { handle:string; host:string; port:number; database:string; role:string; databaseOid:string; caFile:string; caSha256:string };
export type PostgresTarget = Base & { provider:'postgresql'; authorityId:string; endpointId:string; systemIdentifier:string };
export type NeonTarget = Base & { provider:'neon'; projectId:string; branchId:string; endpointId:string; providerDatabaseId:string };
export type RegisteredTarget = PostgresTarget | NeonTarget;
export type Credentials = { password:string; apiKey?:string };
export type CredentialReader = (handle:string) => Promise<Credentials | undefined>;
/** Trusted operator-side ports. Never expose these to an untrusted caller. */
export interface ResolverPorts {
  probe(target:Readonly<RegisteredTarget>, password:string, signal:AbortSignal):Promise<unknown>;
  neonGet(target:Readonly<NeonTarget>, apiKey:string, resource:'endpoint'|'branch'|'databases', signal:AbortSignal):Promise<unknown>;
  now():number;
}
export interface TargetResolver {
  resolve(actualHandle:string, signal?:AbortSignal):Promise<TargetEvidence>;
}

const id = (x:unknown): x is string => typeof x==='string' && x.length<=128 && /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(x);
const providerId = (x:unknown):x is string => typeof x==='string' && x.length<=128 && /^[a-z0-9][a-z0-9-]*$/.test(x);
const name = (x:unknown):x is string => typeof x==='string' && x.length<=63 && /^[A-Za-z0-9_][A-Za-z0-9_-]*$/.test(x);
const decimal = (x:unknown):x is string => typeof x==='string' && /^[1-9][0-9]{0,19}$/.test(x);
const oid = (x:unknown):x is string => decimal(x) && BigInt(x)<=4294967295n;
const digest = (x:unknown):x is string => typeof x==='string' && /^[a-f0-9]{64}$/.test(x);
const host = (x:unknown):x is string => typeof x==='string' && x.length<=253 && x.split('.').every(s=>s.length<=63&&/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(s));
const object = (x:unknown):Record<string,unknown>|undefined => x!==null&&typeof x==='object'&&!Array.isArray(x)?x as Record<string,unknown>:undefined;
const validTime = (x:number):boolean => Number.isSafeInteger(x)&&x>=0;
export const secret = (x:unknown):x is string => typeof x==='string'&&x.length>0&&x.length<=4096&&!/[\x00-\x1f\x7f]/.test(x);
const routeKey = (t:RegisteredTarget) => JSON.stringify([t.host,t.port,t.database]);
export function canonicalIdentity(t:Readonly<RegisteredTarget>):Identity {
  return t.provider==='postgresql'
    ? {provider:'postgresql',authorityId:t.authorityId,resourceId:'pg-'+t.systemIdentifier,endpointId:t.endpointId,databaseId:'oid-'+t.databaseOid}
    : {provider:'neon',authorityId:t.projectId,resourceId:t.branchId,endpointId:t.endpointId,databaseId:'db-'+t.providerDatabaseId};
}
export function validRegistration(t:RegisteredTarget):boolean {
  if(!t||typeof t!=='object'||Array.isArray(t))return false;
  const common=['provider','handle','host','port','database','role','databaseOid','caFile','caSha256'];
  const specific=t.provider==='postgresql'?['authorityId','endpointId','systemIdentifier']:t.provider==='neon'?['projectId','branchId','endpointId','providerDatabaseId']:[];
  const required=[...common,...specific],actual=Object.keys(t);
  if(!specific.length||actual.length!==required.length||!actual.every(key=>required.includes(key)))return false;
  if(!t||!id(t.handle)||!host(t.host)||!Number.isInteger(t.port)||t.port<1||t.port>65535||!name(t.database)||!name(t.role)||!oid(t.databaseOid)||
      typeof t.caFile!=='string'||!isAbsolute(t.caFile)||!digest(t.caSha256))return false;
  if(t.provider==='postgresql')return id(t.authorityId)&&id(t.endpointId)&&decimal(t.systemIdentifier)&&BigInt(t.systemIdentifier)<=18446744073709551615n;
  if(t.provider==='neon')return providerId(t.projectId)&&providerId(t.branchId)&&t.branchId.startsWith('br-')&&providerId(t.endpointId)&&t.endpointId.startsWith('ep-')&&
    t.host.startsWith(t.endpointId+'.')&&t.host.endsWith('.neon.tech')&&t.port===5432&&decimal(t.providerDatabaseId);
  return false;
}
function same(a:unknown,b:unknown):boolean {return JSON.stringify(a)===JSON.stringify(b);}
export function registry(entries:readonly RegisteredTarget[]):Map<string,Readonly<RegisteredTarget>> {
  if(!Array.isArray(entries)||entries.length<1||entries.length>1000)throw Error('Invalid operator registry');
  const handles=new Map<string,Readonly<RegisteredTarget>>(), routes=new Set<string>(), identities=new Set<string>();
  const clusters=new Map<string,string>(), roots=new Map<string,string>(), endpoints=new Map<string,string>();
  const neonRoutes=new Map<string,string>(), neonDatabases=new Set<string>();
  for(const entry of entries){
    const t=Object.freeze({...entry}) as Readonly<RegisteredTarget>;
    if(!validRegistration(t))throw Error('Invalid operator registry');
    const route=routeKey(t), identity=JSON.stringify(canonicalIdentity(t));
    if(handles.has(t.handle)||routes.has(route)||identities.has(identity))throw Error('Ambiguous operator registry');
    if(t.provider==='postgresql'){
      // A dedicated CA and one direct route per cluster are required.
      // Physical clones sharing a system identifier or a CA cannot be enrolled as separate instances.
      const endpoint=JSON.stringify([t.host,t.port,t.authorityId,t.endpointId,t.caSha256]);
      for(const [map,key] of [[clusters,t.systemIdentifier],[roots,t.caSha256],[endpoints,JSON.stringify([t.authorityId,t.endpointId])]] as const){
        if(map.has(key)&&map.get(key)!==endpoint)throw Error('Ambiguous PostgreSQL instance');
        map.set(key,endpoint);
      }
    }else{
      const binding=JSON.stringify([t.projectId,t.branchId,t.host,t.caSha256]);
      const db=JSON.stringify([t.projectId,t.branchId,t.endpointId,t.databaseOid]);
      if(neonRoutes.has(t.endpointId)&&neonRoutes.get(t.endpointId)!==binding||neonDatabases.has(db))throw Error('Ambiguous Neon registration');
      neonRoutes.set(t.endpointId,binding); neonDatabases.add(db);
    }
    handles.set(t.handle,t); routes.add(route); identities.add(identity);
  }
  return handles;
}
export function metadataMatches(t:Readonly<RegisteredTarget>, raw:unknown, readOnly:'on'|'off'='on'):boolean {
  const row=object(raw);
  if(!row||row.database!==t.database||row.role!==t.role||row.oid!==t.databaseOid||row.readOnly!==readOnly)return false;
  return t.provider==='neon'||(row.systemIdentifier===t.systemIdentifier&&row.ssl===true&&row.recovery===false);
}
export async function neonSnapshot(t:Readonly<NeonTarget>, key:string, ports:ResolverPorts, signal:AbortSignal):Promise<string|null>{
  signal.throwIfAborted();
  const e=object(object(await ports.neonGet(t,key,'endpoint',signal))?.endpoint);
  signal.throwIfAborted();
  const b=object(object(await ports.neonGet(t,key,'branch',signal))?.branch);
  signal.throwIfAborted();
  const data=object(await ports.neonGet(t,key,'databases',signal))?.databases;
  if(!e||!b||!Array.isArray(data)||data.length>10000)return null;
  if(e.id!==t.endpointId||e.project_id!==t.projectId||e.branch_id!==t.branchId||e.host!==t.host||e.type!=='read_write'||b.id!==t.branchId||b.project_id!==t.projectId)return null;
  const dbs=data.map(object);
  if(dbs.some(x=>!x))return null;
  const matching=dbs.filter(x=>x?.name===t.database);
  if(matching.length!==1)return null;
  const d=matching[0];
  if(!d||d.branch_id!==t.branchId||!(typeof d.id==='number'&&Number.isSafeInteger(d.id)&&d.id>0)||String(d.id)!==t.providerDatabaseId||
    dbs.filter(x=>x?.id===d.id).length!==1)return null;
  return JSON.stringify([e.id,e.project_id,e.branch_id,e.host,e.type,b.id,b.project_id,d.id,d.name,d.branch_id]);
}
export function bounded<T>(work:Promise<T>,signal:AbortSignal):Promise<T>{
  return new Promise((resolve,reject)=>{
    const abort=()=>reject(Error('Resolution cancelled'));
    signal.addEventListener('abort',abort,{once:true});
    if(signal.aborted)abort();
    work.then(resolve,reject).finally(()=>signal.removeEventListener('abort',abort)).catch(()=>{});
  });
}
/** In-process operator registry, independent of the expected request. Unknown handles
 * never reach a credential reader or a network port. Verified evidence is advisory. */
export function createTargetResolver(entries:readonly RegisteredTarget[], credentials:CredentialReader, ports:ResolverPorts,
  options:{timeoutMs?:number; ttlMs?:number}={}):TargetResolver{
  const targets=registry(entries), timeout=options.timeoutMs??10000, ttl=options.ttlMs??30000;
  if(!Number.isInteger(timeout)||timeout<1||timeout>30000||!Number.isInteger(ttl)||ttl<1||ttl>30000)throw Error('Invalid resolver timing');
  return Object.freeze({
    async resolve(actualHandle:string, cancellation?:AbortSignal):Promise<TargetEvidence>{
      const t=targets.get(actualHandle);
      if(!t)return {state:'unverified'};
      const timer=AbortSignal.timeout(timeout);
      const signal=cancellation?AbortSignal.any([timer,cancellation]):timer;
      try{
        signal.throwIfAborted();
        const start=ports.now();
        if(!validTime(start)||!validTime(start+ttl))return {state:'unavailable'};
        const c=await bounded(credentials(t.handle),signal);
        if(!c||!secret(c.password)||(t.provider==='neon'&&!secret(c.apiKey)))return {state:'unavailable'};
        let before:string|null=null;
        if(t.provider==='neon'){
          before=await bounded(neonSnapshot(t,c.apiKey!,ports,signal),signal);
          if(before===null)return {state:'conflict'};
        }
        signal.throwIfAborted();
        const observed=await bounded(ports.probe(t,c.password,signal),signal);
        if(!metadataMatches(t,observed))return {state:'conflict'};
        if(t.provider==='neon'){
          const after=await bounded(neonSnapshot(t,c.apiKey!,ports,signal),signal);
          if(!same(before,after))return {state:'conflict'};
        }
        signal.throwIfAborted();
        const end=ports.now();
        if(!validTime(end)||end<start||end>=start+ttl)return {state:'unavailable'};
        const parsed=Evidence.safeParse({state:'verified',level:'VERIFIED',identity:canonicalIdentity(t),issuedAtMs:start,expiresAtMs:start+ttl});
        return parsed.success?parsed.data:{state:'unavailable'};
      }catch{return {state:'unavailable'};}
    }
  });
}
