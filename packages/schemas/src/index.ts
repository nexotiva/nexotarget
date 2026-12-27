import { z } from 'zod';

// The Zod definitions are the canonical external contracts. JSON Schema is
// generated from these definitions, never maintained independently.
export const Environment = z.enum(['development', 'staging', 'production']);
export const Mode = z.enum(['observe', 'enforce']);
export const Operation = z.enum(['read_metadata', 'apply_reviewed_migration', 'destructive', 'deploy', 'privilege', 'financial', 'unknown']);
export const OperationClass = z.enum(['READ', 'WRITE', 'DESTRUCTIVE', 'DEPLOY', 'PRIVILEGE', 'FINANCIAL', 'UNKNOWN']);
export const Decision = z.enum(['ALLOW', 'DENY', 'APPROVAL_REQUIRED']);
export const Reason = z.enum([
  'INVALID_REQUEST', 'INVALID_TRUSTED_CONTEXT', 'POLICY_UNTRUSTED', 'POLICY_CONFLICT',
  'POLICY_DENY', 'SCOPE_MISMATCH', 'ARTIFACT_MISMATCH', 'TARGET_UNVERIFIED',
  'EVIDENCE_CONFLICT', 'EVIDENCE_EXPIRED', 'VERIFICATION_FAILED', 'TARGET_MISMATCH',
  'UNSUPPORTED_OPERATION', 'PRODUCTION_PROTECTED', 'APPROVAL_REQUIRED', 'POLICY_MATCH',
]);
const id = z.string().min(1).max(128).regex(/^[A-Za-z0-9][A-Za-z0-9._:-]*$/);
const digest = z.string().regex(/^[0-9a-f]{64}$/);
const milliseconds = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const identity = z.strictObject({
  provider: z.enum(['postgresql', 'neon']), authorityId: id, resourceId: id,
  endpointId: id, databaseId: id,
});
const operationBinding = {
  environment: Environment, resource: id, operation: Operation, artifactDigest: digest.optional(),
};
export const Request = z.strictObject({ schemaVersion: z.literal(1), mode: Mode, ...operationBinding });
export const InventoryEntry = z.strictObject({ environment: Environment, resource: id, identity });
export const Grant = z.strictObject({ principalId: id, ...operationBinding,
  policyRevisionDigest: digest, targetIdentity: identity,
  notBeforeMs: milliseconds, expiresAtMs: milliseconds,
});
export const Policy = z.strictObject({
  state: z.enum(['trusted', 'untrusted', 'conflict', 'unavailable']),
  revisionDigest: digest,
  maxEvidenceAgeMs: z.number().int().positive().max(300_000),
  inventory: z.array(InventoryEntry).max(1000),
  denyOperations: z.array(Operation).max(7),
  approvalOperations: z.array(Operation).max(7),
});
const verifiedEvidence = z.strictObject({
  state: z.literal('verified'), level: z.literal('VERIFIED'), identity,
  issuedAtMs: milliseconds, expiresAtMs: milliseconds,
});
export const Evidence = z.discriminatedUnion('state', [verifiedEvidence,
  z.strictObject({state:z.literal('unverified')}),
  z.strictObject({state:z.literal('conflict')}),
  z.strictObject({state:z.literal('unavailable')}),
]);
// INTERNAL only. A valid shape does not establish trust or authenticate a caller.
// This object must be constructed by a trusted operator-side integration.
export const TrustedContext = z.strictObject({
  schemaVersion: z.literal(1), principalId: id, nowMs: milliseconds,
  policy: Policy, grant: Grant, evidence: Evidence,
});
export const Result = z.strictObject({
  schemaVersion: z.literal(1), decision: Decision, reasonCode: Reason,
  expectedEnvironment: Environment.nullable(), resolvedEnvironment: Environment.nullable(),
  mode: Mode.nullable(), protectionLevel: z.literal('verification'),
  enforcement: z.literal(false), executionPermitted: z.literal(false), operationExecuted: z.literal(false),
  exitCode: z.union([z.literal(0), z.literal(1), z.literal(2)]),
});
export type Request = z.infer<typeof Request>;
export type TrustedContext = z.infer<typeof TrustedContext>;
export type Result = z.infer<typeof Result>;
export type Environment = z.infer<typeof Environment>;
export type Operation = z.infer<typeof Operation>;
export type OperationClass = z.infer<typeof OperationClass>;
export type Decision = z.infer<typeof Decision>;
export type Reason = z.infer<typeof Reason>;
export type Identity = z.infer<typeof identity>;

/** Separate internal executor contract. The existing advisory Result is unchanged. */
export const MigrationArtifact = z.strictObject({
  schemaVersion:z.literal(1), kind:z.literal('create_empty_table'),
  table:z.string().regex(/^nx_[a-z][a-z0-9_]{0,39}$/),
});
export const ApprovalPayload = z.strictObject({
  schemaVersion:z.literal(1), approvalId:z.string().uuid(), grant:Grant,
});
export const SignedApproval = z.strictObject({
  payload:ApprovalPayload, signature:z.string().regex(/^[A-Za-z0-9_-]{86}$/),
});
const executionFields = {
  schemaVersion:z.literal(1), protectionLevel:z.literal('protected_executor'),
  enforcement:z.literal(true), verification:Result.nullable(),
};
export const ExecutionResult = z.discriminatedUnion('outcome', [
  z.strictObject({...executionFields,outcome:z.literal('BLOCKED'),
    reasonCode:z.enum(['INVALID_INPUT','INVALID_APPROVAL','UNSUPPORTED_OPERATION','PRODUCTION_PROTECTED','POLICY_REJECTED','TARGET_UNVERIFIED','APPROVAL_REPLAY']),
    executionPermitted:z.literal(false),operationExecuted:z.literal(false),exitCode:z.literal(1)}),
  z.strictObject({...executionFields,outcome:z.literal('FAILED'),reasonCode:z.literal('EXECUTION_FAILED'),
    executionPermitted:z.literal(false),operationExecuted:z.literal(false),exitCode:z.literal(2)}),
  z.strictObject({...executionFields,outcome:z.literal('COMMITTED'),reasonCode:z.literal('COMMIT_CONFIRMED'),
    executionPermitted:z.literal(true),operationExecuted:z.literal(true),exitCode:z.literal(0)}),
  z.strictObject({...executionFields,outcome:z.literal('INDETERMINATE'),reasonCode:z.literal('COMMIT_UNCERTAIN'),
    executionPermitted:z.literal(true),operationExecuted:z.null(),exitCode:z.literal(2)}),
]);
export type MigrationArtifact = z.infer<typeof MigrationArtifact>;
export type ApprovalPayload = z.infer<typeof ApprovalPayload>;
export type SignedApproval = z.infer<typeof SignedApproval>;
export type ExecutionResult = z.infer<typeof ExecutionResult>;

/** Operator handoff, distinct from advisory Result and the worker's
 * ExecutionResult. A lost reply is never a denial. */
export const ProtectedEnvelope=z.strictObject({request:Request,artifact:MigrationArtifact,approval:SignedApproval});
export type ProtectedEnvelope=z.infer<typeof ProtectedEnvelope>;
const runFields={schemaVersion:z.literal(1),kind:z.literal('protected_run')};
export const RunReport=z.discriminatedUnion('handoff',[
  z.strictObject({...runFields,handoff:z.literal('NOT_SUBMITTED'),
    reasonCode:z.enum(['OPERATOR_OPT_IN_REQUIRED','INVALID_ENVELOPE','UNSUPPORTED_REQUEST','INVALID_OPERATOR_CONFIG']),
    execution:z.null(),operationExecuted:z.literal(false),exitCode:z.literal(2)}),
  z.strictObject({...runFields,handoff:z.literal('RESULT'),reasonCode:z.literal('WORKER_RESULT'),
    execution:ExecutionResult,operationExecuted:z.boolean().nullable(),exitCode:z.union([z.literal(0),z.literal(1),z.literal(2)])}),
  z.strictObject({...runFields,handoff:z.literal('UNCONFIRMED'),reasonCode:z.literal('WORKER_RESULT_UNAVAILABLE'),
    execution:z.null(),operationExecuted:z.null(),exitCode:z.literal(2)})
]).refine(r=>r.handoff!=='RESULT'||(r.operationExecuted===r.execution.operationExecuted&&r.exitCode===r.execution.exitCode));
export type RunReport=z.infer<typeof RunReport>;
