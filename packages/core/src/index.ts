import type { Request, TrustedContext, Result, Environment, Operation, OperationClass, Decision, Reason, Identity } from '@nexotiva/nexotarget-schemas';

/** Baseline is a ceiling, never an authorization by itself. */
export function baselineDecision(operation: OperationClass, environment: Environment): Decision {
  switch (operation) {
    case 'READ': return environment === 'production' ? 'APPROVAL_REQUIRED' : 'ALLOW';
    case 'WRITE': case 'DEPLOY': return environment === 'production' ? 'DENY' : 'ALLOW';
    case 'DESTRUCTIVE': case 'PRIVILEGE': return environment === 'production' ? 'DENY' : 'APPROVAL_REQUIRED';
    default: return 'DENY';
  }
}

const identityKey = (i: Identity): string => JSON.stringify([i.provider, i.authorityId, i.resourceId, i.endpointId, i.databaseId]);
const resourceKey = (e: {environment: Environment; resource: string}): string => JSON.stringify([e.environment,e.resource]);
const operationClass = (operation: Operation): OperationClass => {
  switch (operation) {
    case 'read_metadata': return 'READ';
    case 'apply_reviewed_migration': return 'WRITE'; // only for an operator-reviewed, non-destructive artifact
    case 'destructive': return 'DESTRUCTIVE';
    case 'deploy': return 'DEPLOY';
    case 'privilege': return 'PRIVILEGE';
    case 'financial': return 'FINANCIAL';
    default: return 'UNKNOWN';
  }
};
export function result(decision: Decision, reasonCode: Reason, request: Request | null, resolvedEnvironment: Environment | null = null, error = false): Result {
  const exitCode = error ? 2 : request?.mode === 'observe' || decision === 'ALLOW' ? 0 : 1;
  return {schemaVersion:1, decision, reasonCode, expectedEnvironment:request?.environment ?? null,
    resolvedEnvironment, mode:request?.mode ?? null, protectionLevel:'verification',
    enforcement:false, executionPermitted:false, operationExecuted:false, exitCode};
}

/** Pure evaluator. Requires schema-validated inputs and an independently authenticated
 * operator-side context. Never executes and never mints reusable authorization.
 * Do not expose this function as an agent-controlled policy or evidence endpoint.
 */
export function evaluateValidated(request: Request, context: TrustedContext): Result {
  const deny = (reason: Reason, resolved: Environment | null = null, error = false) => result('DENY',reason,request,resolved,error);
  const {policy, grant, evidence, nowMs, principalId} = context;
  if (policy.state === 'conflict') return deny('POLICY_CONFLICT',null,true);
  if (policy.state !== 'trusted') return deny('POLICY_UNTRUSTED',null,true);
  // Every physical identity and logical (environment, resource) pair must be unique.
  const keys = new Set<string>(); const identities = new Set<string>();
  for (const entry of policy.inventory) {
    const key = resourceKey(entry), target = identityKey(entry.identity);
    if (keys.has(key) || identities.has(target)) return deny('POLICY_CONFLICT',null,true);
    keys.add(key); identities.add(target);
  }
  if (policy.denyOperations.includes(request.operation)) return deny('POLICY_DENY');
  if (grant.principalId !== principalId || grant.environment !== request.environment || grant.resource !== request.resource || grant.operation !== request.operation || grant.policyRevisionDigest !== policy.revisionDigest || grant.notBeforeMs > nowMs || grant.expiresAtMs <= nowMs || grant.expiresAtMs <= grant.notBeforeMs) return deny('SCOPE_MISMATCH');
  if (request.operation === 'apply_reviewed_migration') {
    if (!grant.artifactDigest || !request.artifactDigest || grant.artifactDigest !== request.artifactDigest) return deny('ARTIFACT_MISMATCH');
  } else if (grant.artifactDigest !== undefined || request.artifactDigest !== undefined) return deny('ARTIFACT_MISMATCH');
  if (evidence.state === 'unavailable') return deny('VERIFICATION_FAILED',null,true);
  if (evidence.state === 'conflict') return deny('EVIDENCE_CONFLICT',null,true);
  if (evidence.state !== 'verified') return deny('TARGET_UNVERIFIED');
  if (evidence.level !== 'VERIFIED') return deny('TARGET_UNVERIFIED');
  if (evidence.issuedAtMs > nowMs || evidence.expiresAtMs <= nowMs || evidence.expiresAtMs <= evidence.issuedAtMs || nowMs-evidence.issuedAtMs > policy.maxEvidenceAgeMs) return deny('EVIDENCE_EXPIRED');
  const expected = policy.inventory.find(e => resourceKey(e) === resourceKey(request));
  const actual = policy.inventory.find(e => identityKey(e.identity) === identityKey(evidence.identity));
  if (!expected || !actual) return deny('TARGET_UNVERIFIED');
  if (identityKey(grant.targetIdentity) !== identityKey(expected.identity)) return deny('SCOPE_MISMATCH');
  if (identityKey(expected.identity) !== identityKey(actual.identity)) return deny('TARGET_MISMATCH',actual.environment);
  // Until adapter and executor coverage is established, only these two decision
  // categories are modeled. No arbitrary SQL classification or execution.
  if (request.operation !== 'read_metadata' && request.operation !== 'apply_reviewed_migration') return deny('UNSUPPORTED_OPERATION',actual.environment);
  const baseline = baselineDecision(operationClass(request.operation),actual.environment);
  if (baseline === 'DENY') return deny('PRODUCTION_PROTECTED',actual.environment);
  if (baseline === 'APPROVAL_REQUIRED' || policy.approvalOperations.includes(request.operation)) return result('APPROVAL_REQUIRED','APPROVAL_REQUIRED',request,actual.environment);
  return result('ALLOW','POLICY_MATCH',request,actual.environment);
}
