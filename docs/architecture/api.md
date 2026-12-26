# Interface reference — pre-alpha (schemaVersion 1)

All packages are private workspace packages. The interfaces below are provisional development interfaces, not a stable published SDK. See [quickstart](../getting-started/quickstart.md) and [trust boundaries](../security/trust-boundaries.md).

## SDK
Import check(requestInput, operatorContext) from @nexotiva/nexotarget-sdk. Both arguments are unknown at runtime. It returns a Result synchronously, never executes or produces an authorization. For ordinary invalid requests it returns DENY/INVALID_REQUEST; invalid trusted context or exceptions yield DENY/INVALID_TRUSTED_CONTEXT. No network or logging is performed.

### Request
| Field | Type / constraints |
|---|---|
| schemaVersion | literal 1 |
| mode | observe or enforce |
| environment | development, staging or production |
| resource | logical ID, 1–128 characters, ASCII letter/digit first; then letters, digits, dot, underscore, colon, hyphen |
| operation | read_metadata, apply_reviewed_migration, destructive, deploy, privilege, financial or unknown |
| artifactDigest | optional lowercase 64-hex string; required by decision rules for reviewed migrations and forbidden for other operations |

Only read_metadata and apply_reviewed_migration are modeled as supported decision categories. Unknown operations are denied. The digest is compared, not computed or authenticated by this library. See [request schema](../../packages/schemas/json-schema/request.schema.json).

### Operator context (internal)
Must be supplied independently of the requester; validation only checks structure. All objects reject unknown fields.
- schemaVersion: 1; principalId: same ID constraints; nowMs: trusted nonnegative integer clock in milliseconds, <= Number.MAX_SAFE_INTEGER.
- policy: state (trusted/untrusted/conflict/unavailable), revisionDigest (64 lowercase hex), maxEvidenceAgeMs (integer 1–300000), inventory (up to 1000 entries), denyOperations and approvalOperations (operation arrays up to 7 each). Each entry binds environment + resource to identity. Duplicate logical keys or canonical identities deny.
- identity: provider (postgresql or neon), authorityId, resourceId, endpointId and databaseId (all bounded IDs). The foundation uses synthetic identities; Phase 02 candidate resolves registered physical/provider identities as documented below.
- grant: principalId, environment, resource, operation, optional artifactDigest, policyRevisionDigest, targetIdentity, notBeforeMs, expiresAtMs. The time bounds are inclusive start and exclusive expiry; grant and request must match.
- evidence: state verified (also level VERIFIED, identity, issuedAtMs, expiresAtMs) or unverified/conflict/unavailable (state only). It must be current and within the policy maximum age. A caller must not assert that evidence is verified.

### Result
See [result schema](../../packages/schemas/json-schema/result.schema.json). schemaVersion=1; decision=ALLOW, DENY or APPROVAL_REQUIRED; reasonCode from the table below. expectedEnvironment, resolvedEnvironment and mode may be null if not established. protectionLevel=verification. enforcement, executionPermitted and operationExecuted are always false. exitCode=0 for ALLOW or evaluated observe outcomes, 1 for evaluated non-ALLOW in enforce, 2 for technical/validation errors. APPROVAL_REQUIRED never approves anything.

| reasonCode | Meaning |
|---|---|
| INVALID_REQUEST | Request failed structural validation |
| INVALID_TRUSTED_CONTEXT | Context failed validation or an exception occurred |
| POLICY_UNTRUSTED | Policy unavailable or not trusted |
| POLICY_CONFLICT | Conflicting policy or ambiguous inventory |
| POLICY_DENY | Explicit operator restriction |
| SCOPE_MISMATCH | Principal, grant, policy revision, lifetime or expected identity mismatch |
| ARTIFACT_MISMATCH | Missing, unexpected or differing reviewed artifact digest |
| TARGET_UNVERIFIED | No usable evidence or missing inventory mapping |
| EVIDENCE_CONFLICT | Evidence sources conflict |
| EVIDENCE_EXPIRED | Evidence not current or exceeds maximum age |
| VERIFICATION_FAILED | Required source unavailable |
| TARGET_MISMATCH | Resolved canonical target differs from authorized target |
| UNSUPPORTED_OPERATION | Operation category not supported in this phase |
| PRODUCTION_PROTECTED | Baseline blocks production write |
| APPROVAL_REQUIRED | Baseline or operator requires external approval |
| POLICY_MATCH | Advisory policy match only |

## Other workspace exports
- @nexotiva/nexotarget-core: baselineDecision(operationClass, environment) -> Decision; baseline is a ceiling, not an authorization. OperationClass=READ/WRITE/DESTRUCTIVE/DEPLOY/PRIVILEGE/FINANCIAL/UNKNOWN. evaluateValidated(request, context) -> Result assumes already validated inputs and a trusted operator integration; do not call directly with unknown inputs. result(decision, reasonCode, requestOrNull, resolvedEnvironmentOrNull?, error?) -> Result is an internal output constructor, not evidence of a decision.
- @nexotiva/nexotarget-schemas: Zod schema values Environment, Mode, Operation, OperationClass, Decision, Reason, Request, InventoryEntry, Grant, Policy, Evidence, TrustedContext and Result expose safeParse/parse; inferred types are provided for the main contracts. JSON Schema generation is a build command, not an API.
- No public CLI, HTTP endpoints, MCP tools, caller connection strings or external approval interface are implemented.

The [contract source](../../packages/schemas/src/index.ts) is canonical. This reference must be updated with schema and behavior changes.

## Phase 02 candidate exports

The SDK also exports createTargetResolver(registrations, credentialReader, ports, options), createDatabasePorts() (createNativePorts() is a compatibility alias; no executable path), canonicalIdentity(registration), checkResolved(request, operatorContextWithoutEvidenceOrClock, resolver, actualHandle, signal?) and readGitContext({gitPath,workspace,repository}, signal?). These are trusted operator-side, in-process interfaces only. Do not expose the registry, transport, credential callback or actual-handle selection to an agent. See [resolver architecture](resolvers.md) and [lab](../getting-started/phase02-lab.md) for constraints and examples. Result remains schemaVersion 1, with enforcement, executionPermitted and operationExecuted always false.

## Phase 03 protected executor candidate

Separate internal API: createProtectedExecutor({registrations, credentials, actualHandle, principalId, policy, approvalPublicKey}) returns execute(request, artifact, signedApproval, signal?). Operator-only factory; do not expose options to the caller. migrationDigest(artifact), policyDigest(policyWithoutRevisionDigest), approvalBytes(payload) canonicalize the independently reviewed input. The strict MigrationArtifact, ApprovalPayload, SignedApproval and ExecutionResult schemas are separate from unchanged advisory Result v1. Execute supports only enforce/apply_reviewed_migration with create_empty_table in nexotarget_sandbox. Outer result reports BLOCKED, FAILED, COMMITTED or INDETERMINATE; nested verification remains advisory. See [specification](../phase-03-specification.md) and [operator worker](../getting-started/phase03-executor.md). No public CLI/service, arbitrary SQL or production support.

## Operator handoff (Phase 04.4)

The private CLI `run --execute` accepts only the canonical ProtectedEnvelope (request, typed artifact, independent signed approval) on stdin from a reviewed requester. The independent operator owns the supervisor config and credentials. The separate RunReport wrapper uses NOT_SUBMITTED, RESULT or UNCONFIRMED; the nested ExecutionResult remains the Phase 03 contract. No response after attempted launch is not a confirmed refusal: operationExecuted=null, exit 2 and independent reconciliation required. Existing advisory Request/Result and their generated JSON Schemas are unchanged. See [protected run](../getting-started/protected-run.md).
