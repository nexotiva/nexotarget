# Phase 03 — Protected executor (pre-alpha candidate)

## Objective

Extend the advisory resolver into a narrow, operator-owned execution boundary. A policy match alone is never a bearer permission. A reviewed migration may be executed only on the independently authenticated intended non-production destination, on the same direct transaction that verifies it. Do not execute arbitrary SQL or expose writer credentials to agents.

## Delivery plan and acceptance

| Step | Deliverable | Acceptance |
| --- | --- | --- |
| 03.1 | Decision, threat model and strict contracts | Existing verification Result v1 remains advisory. New internal ExecutionResult distinguishes blocked, failed, committed and indeterminate. |
| 03.2 | Independent approval | Ed25519 signed, bounded grant; digest of exact canonical typed artifact and policy revision; trusted principal and target; deny missing, forged, expired or substituted input before credentials. |
| 03.3 | Same-session protected execution | Direct TLS + required SCRAM channel binding; operator-fixed target and credentials; verify session identity and backend PID inside one transaction before any write, revalidate before DDL and commit. No production mutation. |
| 03.4 | Durable replay prevention and narrow DDL | Admin-owned append-only approval ledger, atomic unique approval consumption + additive migration. One supported typed create-empty-table artifact in a dedicated sandbox schema. No arbitrary SQL, shell, user-selected URLs, callbacks or destructive operations. |
| 03.5 | Disposable demonstration | Real isolated PostgreSQL fixtures: intended target commits exactly once, wrong target unchanged, forged approvals and wrong CA blocked, concurrent/restarted worker replay denied, failed duplicate DDL rolls back ledger. Verify DB state independently as fixture admin. |
| 03.6 | Worker and documentation | One-shot worker for a separate trusted operator account/process; stdin accepts only request, artifact, signed approval. Document setup, credential ownership, limits and future Phase 04 integration. |

Acceptance requires actual build, unit/negative/security and isolated database tests, dependency audit, schema consistency and CodeQL review. A separate live Neon protected-operation test remains an optional next validation before claiming support for real Neon mutations; Phase 02 Neon advisory evidence is not evidence of Phase 03 cloud writes. Do not run on production. No paid resources or package publication.

## Business and security rules

- Agent/requester provides only desired request, a typed artifact and a signed approval. The independent operator binds authenticated principal, actual registered physical target, policy snapshot, pinned CA, credentials and public approval key. Never load trusted inputs from agent-controlled files, headers or prompts.
- Approval is signed by an independent approver after reviewing the exact typed artifact, target, principal, policy and validity interval. Ed25519 key is operator-owned; the private key never enters the executor. A UUID approval ID is signed. Maximum grant duration is 5 minutes; no automatic renewal or retry.
- The policy revision is SHA-256 of the canonical validated policy excluding its revisionDigest, with a versioned domain prefix. Migration digest is SHA-256 of the canonical validated artifact with a separate domain. Approval bytes have a separate prefix. JSON whitespace/order is not part of the typed artifact's meaning; all semantic fields are signed/bound. Unknown fields and unsupported operations reject.
- Baseline, explicit deny and independently trusted policy are ceilings. A signed approval cannot override them, cannot authorize production, and cannot satisfy an additional approvalOperations restriction (multi-approval workflow is not implemented).
- Only mode=enforce / apply_reviewed_migration is supported. The existing verification API remains unchanged and never executes. The first artifact is {schemaVersion:1,kind:"create_empty_table",table:"nx_example"}; table must match nx_ plus a lowercase identifier, at most 43 characters. The executor emits only a fixed CREATE TABLE in nexotarget_sandbox with id pg_catalog.int4 primary key. No arbitrary schema, column definitions, defaults, existing-table changes, data writes, privileges, deployment or raw SQL.
- Every target must be independently enrolled. A dedicated nexotarget_executor login is required; it must not be administrative. Registered production routes are rejected before credential lookup. The actual connection handle is not selected by the request. An inventory mismatch is denied even if the other destination's metadata verifies.
- A single direct Postgres.js connection/transaction is used. TLS, dedicated pinned CA/Neon provider API and exact identity requirements from Phase 02 apply. Begin READ WRITE (no mutation before authorization), fixed catalog reads check current database, role, session user, OID, standalone system ID, primary status and backend PID. For Neon, corroborate exact provider metadata before connection, after the first metadata read and before commit. Fail closed on drift, expiry, disconnect, cancellation and conflict. Recheck identity and policy after ledger reservation and before commit. The transaction is closed afterward.
- A trusted administrator provisions nexotarget_guard.applied_approvals with approval_id uuid PRIMARY KEY and artifact_digest text NOT NULL, no triggers/rules/RLS. Writer gets SELECT/INSERT only, not ownership, UPDATE, DELETE, TRUNCATE or TRIGGER. The guard schema is not writable by that role. Reserve approval with a unique INSERT ON CONFLICT DO NOTHING in the same transaction as the migration. Concurrent/repeated use cannot commit twice while the ledger is intact; aborted transactions do not consume an approval. Do not drop/reset the ledger or reuse approval IDs; restored/branched snapshots require re-enrollment and approval rotation.
- Only a confirmed transaction commit returns COMMITTED/operationExecuted=true. Blocks before DDL return false; if DDL has been submitted and commit/rollback is not confirmed, return INDETERMINATE/operationExecuted=null and do not retry automatically. The caller must reconcile from an independently authenticated administrator session and ledger. The nested advisory verification retains its original false execution flags.
- The reference worker is intended to run under a separate trusted service/OS identity with protected config, public key, credentials and restricted network access. In-process SDK use is not an adversarial sandbox. Never give an agent the writer role, operator account, signing key, process environment, alternate privileged connection path or ability to start a worker with its own config. PostgreSQL administrators, compromised hosts/processes and provider routing are outside this boundary. This does not prove that third-party applications cannot bypass the executor.
- Only two disposable independent loopback CI clusters are provisioned during automated tests; no shared or production database, real credentials, paid CI, cloud resource creation or telemetry. A future Neon test must use an isolated free-tier lab, a new dedicated writer separate from the Phase 02 read-only role, independent approval and administrator verification; no automatic live execution.

## Compatibility deferral

The maintainer authorized Phase 03 development on dev despite Phase 02 macOS runner unavailability. CI 51986888068 passed Linux/Windows Node 24/26 and the primary integration; the macOS jobs repeatedly waited without an assigned runner, and were cancelled or remained queued before any steps. This is an infrastructure validation gap, not evidence of compatibility or a code failure. Preserve existing main rulesets and full six-job gate; no waiver, false support claim or merge/release until the exact final candidate passes. During this development iteration run one standard Ubuntu/24 CI job plus CodeQL, avoiding repeated unavailable runners. Schedule the full matrix for the next integration milestone; do not rerun historical successful jobs simply to clear a status. This exception does not permit paid services.

## Implementation links

- [Executor source](../packages/sdk/src/executor.ts)
- [Shared protected transaction/transport](../packages/sdk/src/native-ports.ts)
- [Reference worker](../examples/phase03-executor.mjs)
- [Disposable integration](../tests/postgres-live.mjs)
- [Operator guide](getting-started/phase03-executor.md)

Status: implementation candidate; tests must be confirmed on the actual revision. Phase 04, production use and release are not authorized by this record.
