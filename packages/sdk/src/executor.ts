import {createHash,createPublicKey,verify} from 'node:crypto';
import {ApprovalPayload,MigrationArtifact,Policy,Request,SignedApproval,TrustedContext,type ExecutionResult,type Result,type TrustedContext as Context} from '@nexotiva/nexotarget-schemas';
import {evaluateValidated} from '@nexotiva/nexotarget-core';
import {bounded,canonicalIdentity,metadataMatches,neonSnapshot,registry,secret,type RegisteredTarget,type CredentialReader} from './resolvers.js';
import {createDatabasePorts,readSessionMetadata,withDatabaseSession} from './native-ports.js';

const PolicyContent=Policy.omit({revisionDigest:true});
const hash=(domain:string,value:unknown)=>createHash('sha256').update(domain+'\n'+JSON.stringify(value),'utf8').digest('hex');
export function migrationDigest(input:unknown):string{return hash('nexotarget:migration:v1',MigrationArtifact.parse(input));}
export function policyDigest(content:unknown):string{return hash('nexotarget:executor-policy:v1',PolicyContent.parse(content));}
export function approvalBytes(input:unknown):Buffer{return Buffer.from('nexotarget:approval:v1\n'+JSON.stringify(ApprovalPayload.parse(input)),'utf8');}

export type ExecutorOptions={registrations:readonly RegisteredTarget[];credentials:CredentialReader;actualHandle:string;principalId:string;policy:Context['policy'];approvalPublicKey:string};
export interface ProtectedExecutor{execute(request:unknown,artifact:unknown,approval:unknown,signal?:AbortSignal):Promise<ExecutionResult>;}
type BlockReason=Extract<ExecutionResult,{outcome:'BLOCKED'}>['reasonCode'];
const fields=(verification:Result|null)=>({schemaVersion:1 as const,protectionLevel:'protected_executor' as const,enforcement:true as const,verification});
const blocked=(reasonCode:BlockReason,verification:Result|null=null):ExecutionResult=>({...fields(verification),outcome:'BLOCKED',reasonCode,executionPermitted:false,operationExecuted:false,exitCode:1});
const failed=(verification:Result|null):ExecutionResult=>({...fields(verification),outcome:'FAILED',reasonCode:'EXECUTION_FAILED',executionPermitted:false,operationExecuted:false,exitCode:2});
const committed=(verification:Result|null):ExecutionResult=>({...fields(verification),outcome:'COMMITTED',reasonCode:'COMMIT_CONFIRMED',executionPermitted:true,operationExecuted:true,exitCode:0});
const uncertain=(verification:Result|null):ExecutionResult=>({...fields(verification),outcome:'INDETERMINATE',reasonCode:'COMMIT_UNCERTAIN',executionPermitted:true,operationExecuted:null,exitCode:2});
class Block extends Error{constructor(readonly reason:BlockReason){super(reason);}}
const deny=(reason:BlockReason):never=>{throw new Block(reason);};
const identityKey=(i:Context['grant']['targetIdentity'])=>JSON.stringify([i.provider,i.authorityId,i.resourceId,i.endpointId,i.databaseId]);
function backend(t:Readonly<RegisteredTarget>,raw:unknown):string|null{
  if(!metadataMatches(t,raw,'off')||!raw||typeof raw!=='object')return null;
  const row=raw as Record<string,unknown>;
  return row.sessionUser===t.role&&row.recovery===false&&typeof row.pid==='string'&&/^[1-9][0-9]{0,9}$/.test(row.pid)?row.pid:null;
}

/** Trusted-process factory. The operator binds principal, physical handle, immutable
 * policy, credentials and public key before accepting untrusted inputs. */
export function createProtectedExecutor(options:ExecutorOptions):ProtectedExecutor{
  const targets=registry(options.registrations),target=targets.get(options.actualHandle);
  if(!target||target.role!=='nexotarget_executor')throw Error('Invalid dedicated executor registration');
  const principalId=options.principalId,credentials=options.credentials;
  if(typeof principalId!=='string'||!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(principalId)||typeof credentials!=='function')throw Error('Invalid operator configuration');
  const policy=Policy.parse(options.policy);
  const {revisionDigest,...content}=policy;
  if(policyDigest(content)!==revisionDigest)throw Error('Policy revision digest mismatch');
  if(typeof options.approvalPublicKey!=='string'||options.approvalPublicKey.length>4096||!options.approvalPublicKey.startsWith('-----BEGIN PUBLIC KEY-----'))throw Error('Invalid approval public key');
  const publicKey=createPublicKey(options.approvalPublicKey);
  if(publicKey.asymmetricKeyType!=='ed25519')throw Error('Ed25519 approval key required');
  const identity=canonicalIdentity(target),ports=createDatabasePorts();
  return Object.freeze({
    async execute(requestInput:unknown,artifactInput:unknown,approvalInput:unknown,cancellation?:AbortSignal):Promise<ExecutionResult>{
      let verification:Result|null=null,mutationSent=false,commitConfirmed=false;
      try{
        const request=Request.safeParse(requestInput),artifact=MigrationArtifact.safeParse(artifactInput),approval=SignedApproval.safeParse(approvalInput);
        if(!request.success||!artifact.success)return blocked('INVALID_INPUT');
        const req=request.data,op=artifact.data;
        if(req.mode!=='enforce'||req.operation!=='apply_reviewed_migration')return blocked('UNSUPPORTED_OPERATION');
        if(req.environment==='production')return blocked('PRODUCTION_PROTECTED');
        if(!approval.success)return blocked('INVALID_APPROVAL');
        const {payload,signature}=approval.data,{grant}=payload;
        const digest=migrationDigest(op),now=Date.now(),bytes=Buffer.from(signature,'base64url');
        if(bytes.length!==64||bytes.toString('base64url')!==signature||!verify(null,approvalBytes(payload),publicKey,bytes)||
          req.artifactDigest!==digest||grant.artifactDigest!==digest||grant.expiresAtMs-grant.notBeforeMs>300000||
          grant.notBeforeMs>now||grant.expiresAtMs<=now)return blocked('INVALID_APPROVAL');
        const context=TrustedContext.safeParse({schemaVersion:1,principalId,policy,grant,nowMs:now,evidence:{state:'unavailable'}});
        if(!context.success)return blocked('INVALID_APPROVAL');
        const base=context.data;
        verification=evaluateValidated(req,base);
        if(verification.reasonCode!=='VERIFICATION_FAILED')return blocked('POLICY_REJECTED',verification);
        if(policy.approvalOperations.includes(req.operation))return blocked('POLICY_REJECTED',verification);
        const actual=policy.inventory.find(x=>identityKey(x.identity)===identityKey(identity));
        const expected=policy.inventory.find(x=>x.environment===req.environment&&x.resource===req.resource);
        if(!actual||!expected||identityKey(expected.identity)!==identityKey(grant.targetIdentity))return blocked('TARGET_UNVERIFIED',verification);
        if(actual.environment==='production')return blocked('PRODUCTION_PROTECTED',verification);
        const timer=AbortSignal.timeout(30000),signal=cancellation?AbortSignal.any([timer,cancellation]):timer;
        signal.throwIfAborted();
        const c=await bounded(credentials(target.handle),signal);
        if(!c||!secret(c.password)||(target.provider==='neon'&&!secret(c.apiKey)))return blocked('TARGET_UNVERIFIED',verification);
        const started=Date.now();
        if(!Number.isSafeInteger(started)||started<now||started>=grant.expiresAtMs)return blocked('INVALID_APPROVAL',verification);
        const before=target.provider==='neon'?await bounded(neonSnapshot(target,c.apiKey!,ports,signal),signal):null;
        if(target.provider==='neon'&&before===null)return blocked('TARGET_UNVERIFIED',verification);
        const expiry=Math.min(started+30000,started+policy.maxEvidenceAgeMs,grant.expiresAtMs);
        const evidence={state:'verified' as const,level:'VERIFIED' as const,identity,issuedAtMs:started,expiresAtMs:expiry};
        const authorize=()=>{
          signal.throwIfAborted();
          verification=evaluateValidated(req,{...base,nowMs:Date.now(),evidence});
          if(verification.decision!=='ALLOW')deny('POLICY_REJECTED');
        };
        await withDatabaseSession(target,c.password,signal,async sql=>{
          await sql.begin('read write',async tx=>{
            await tx`set local statement_timeout = '5s'`.signal(signal);
            await tx`set local lock_timeout = '3s'`.signal(signal);
            await tx`set local idle_in_transaction_session_timeout = '15s'`.signal(signal);
            await tx`set local search_path = pg_catalog`.signal(signal);
            const first=backend(target,await readSessionMetadata(tx,target,signal));
            if(first===null)deny('TARGET_UNVERIFIED');
            if(target.provider==='neon'&&await bounded(neonSnapshot(target,c.apiKey!,ports,signal),signal)!==before)deny('TARGET_UNVERIFIED');
            authorize();
            // Dedicated non-admin role, independently provisioned append-only ledger.
            const access=await tx`select
              not (r.rolsuper or r.rolcreaterole or r.rolcreatedb or r.rolreplication or r.rolbypassrls)
              and pg_catalog.has_schema_privilege(current_user,'nexotarget_sandbox','USAGE')
              and pg_catalog.has_schema_privilege(current_user,'nexotarget_sandbox','CREATE')
              and pg_catalog.has_schema_privilege(current_user,'nexotarget_guard','USAGE')
              and not pg_catalog.has_schema_privilege(current_user,'nexotarget_guard','CREATE')
              and pg_catalog.has_table_privilege(current_user,c.oid,'INSERT')
              and pg_catalog.has_table_privilege(current_user,c.oid,'SELECT')
              and not pg_catalog.has_table_privilege(current_user,c.oid,'UPDATE')
              and not pg_catalog.has_table_privilege(current_user,c.oid,'DELETE')
              and not pg_catalog.has_table_privilege(current_user,c.oid,'TRUNCATE')
              and not pg_catalog.has_table_privilege(current_user,c.oid,'TRIGGER')
              and c.relowner<>r.oid and c.relkind='r' and c.relpersistence='p'
              and not (c.relrowsecurity or c.relforcerowsecurity or c.relhasrules or c.relhastriggers or c.relispartition)
              as allowed
              from pg_catalog.pg_roles r cross join pg_catalog.pg_class c
              join pg_catalog.pg_namespace n on n.oid=c.relnamespace
              where r.rolname=current_user and n.nspname='nexotarget_guard' and c.relname='applied_approvals'`.signal(signal);
            if(access.length!==1||access[0]?.allowed!==true)deny('POLICY_REJECTED');
            if(backend(target,await readSessionMetadata(tx,target,signal))!==first)deny('TARGET_UNVERIFIED');
            authorize();
            // Unique key consumes an approval in the same transaction as its artifact.
            const inserted=await tx`insert into nexotarget_guard.applied_approvals (approval_id,artifact_digest)
              values (${payload.approvalId},${digest}) on conflict (approval_id) do nothing returning approval_id`.signal(signal);
            if(inserted.length!==1)deny('APPROVAL_REPLAY');
            if(backend(target,await readSessionMetadata(tx,target,signal))!==first)deny('TARGET_UNVERIFIED');
            authorize();
            // Sole supported DDL form. Identifier validated and quoted by the driver.
            mutationSent=true;
            await tx`create table nexotarget_sandbox.${tx(op.table)} (id pg_catalog.int4 primary key)`.signal(signal);
            if(backend(target,await readSessionMetadata(tx,target,signal))!==first)deny('TARGET_UNVERIFIED');
            if(target.provider==='neon'&&await bounded(neonSnapshot(target,c.apiKey!,ports,signal),signal)!==before)deny('TARGET_UNVERIFIED');
            authorize();
          }).signal(signal);
          commitConfirmed=true;
        });
        return committed(verification);
      }catch(error){
        if(commitConfirmed)return committed(verification);
        // If DDL was submitted, never assert no change without confirmed rollback.
        if(mutationSent)return uncertain(verification);
        if(error instanceof Block)return blocked(error.reason,verification);
        return failed(verification);
      }
    }
  });
}
