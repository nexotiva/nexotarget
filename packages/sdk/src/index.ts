import { Request, TrustedContext, type Result } from '@nexotiva/nexotarget-schemas';
import { evaluateValidated, result } from '@nexotiva/nexotarget-core';

/** Internal preview, not an authorization endpoint. The second argument must come
 * from an independently trusted operator integration, never the agent or its files. */
export function check(requestInput: unknown, operatorContext: unknown): Result {
  try {
    const request = Request.safeParse(requestInput);
    if (!request.success) return result('DENY','INVALID_REQUEST',null,null,true);
    const context = TrustedContext.safeParse(operatorContext);
    if (!context.success) return result('DENY','INVALID_TRUSTED_CONTEXT',request.data,null,true);
    return evaluateValidated(request.data,context.data);
  } catch {
    // Do not propagate raw validation/driver exceptions or input values.
    return result('DENY','INVALID_TRUSTED_CONTEXT',null,null,true);
  }
}

export { createTargetResolver, canonicalIdentity } from './resolvers.js';
export type { TargetResolver, TargetEvidence, RegisteredTarget, PostgresTarget, NeonTarget, Credentials, CredentialReader, ResolverPorts } from './resolvers.js';
export { createDatabasePorts, createNativePorts } from './native-ports.js';
export { readGitContext } from './git-context.js';
export type { GitContext } from './git-context.js';

import type { TargetResolver } from './resolvers.js';
export type OperatorContext = Omit<TrustedContext,'evidence'|'nowMs'>;

/** Only an independent operator integration may supply context, resolver and actual
 * connection handle. The request never selects network destinations or credentials. */
export async function checkResolved(requestInput:unknown, operatorContext:OperatorContext, resolver:TargetResolver,
  actualHandle:string, signal?:AbortSignal):Promise<Result>{
  try{
    const req=Request.safeParse(requestInput);
    if(!req.success)return result('DENY','INVALID_REQUEST',null,null,true);
    const start=TrustedContext.safeParse({...operatorContext,nowMs:Date.now(),evidence:{state:'unavailable'}});
    if(!start.success)return result('DENY','INVALID_TRUSTED_CONTEXT',req.data,null,true);
    // Reject invalid grants/policies before any network or credential access.
    const preflight=evaluateValidated(req.data,start.data);
    if(preflight.reasonCode!=='VERIFICATION_FAILED')return preflight;
    if(signal?.aborted)return preflight;
    const evidence=await resolver.resolve(actualHandle,signal);
    return check(req.data,{...start.data,nowMs:Date.now(),evidence:signal?.aborted?{state:'unavailable'}:evidence});
  }catch{return result('DENY','VERIFICATION_FAILED',null,null,true);}
}

export { createProtectedExecutor, migrationDigest, policyDigest, approvalBytes } from './executor.js';
export type { ProtectedExecutor, ExecutorOptions } from './executor.js';
export type { MigrationArtifact, ApprovalPayload, SignedApproval, ExecutionResult } from '@nexotiva/nexotarget-schemas';
