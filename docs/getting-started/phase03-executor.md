# Phase 03 — Operator-owned executor preview

The existing Neon read-only lab and Phase 02 script are unchanged. This preview is not a general SQL migration runner and must not be used on production. Node.js 24/26 and pnpm are sufficient for the worker; no local PostgreSQL installation is required.

## Automated demonstration

The primary Ubuntu CI job provisions independent loopback PostgreSQL clusters with different trust roots, restricted test writers and test-only ephemeral approval keys. It verifies the approved DDL commit, mismatch rejection, forged signature, wrong CA, concurrent replay prevention, replay from a fresh executor, duplicate DDL/rollback, and unchanged wrong database and sentinel. The test signer is deliberately under tests/, not in the runtime. CI fixtures use PostgreSQL server tools already present on the runner; ordinary users do not install them. See [CI](../architecture/ci.md).

## Independent operator preparation (future disposable Neon or local isolated lab)

Do not use Phase 02's read-only nexotarget_probe for writes. In a disposable, independently enrolled non-production DB, an administrator creates a separate limited login nexotarget_executor (no superuser, role creation, database creation, replication or bypass RLS; no privileged group membership). Restrict database connectivity and network egress. Do not give its password to the requester, agent or signer. Provision these fixed schemas and ledger as the independent admin, not as the executor:

```sql
CREATE SCHEMA nexotarget_sandbox;
CREATE SCHEMA nexotarget_guard;
CREATE TABLE nexotarget_guard.applied_approvals (
  approval_id uuid PRIMARY KEY,
  artifact_digest text NOT NULL
);
REVOKE ALL ON SCHEMA nexotarget_guard FROM PUBLIC;
REVOKE ALL ON TABLE nexotarget_guard.applied_approvals FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA nexotarget_sandbox TO nexotarget_executor;
GRANT USAGE ON SCHEMA nexotarget_guard TO nexotarget_executor;
GRANT SELECT, INSERT ON nexotarget_guard.applied_approvals TO nexotarget_executor;
```

For standalone PostgreSQL grant EXECUTE on pg_catalog.pg_control_system() for identity verification; grant only CONNECT to the intended database. Do not use an owner or administrative role. Ensure there are no unexpected inherited privileges, triggers, rules, RLS, event triggers or untrusted objects in this lab. The operator is responsible for these trusted database prerequisites. Keep separate credentials and distinct trust roots for independent PostgreSQL instances. For Neon use the already enrolled independent branch/endpoint/DB IDs and a lab-only scoped API key with GET access. Do not enable paid resources. Never run these provisioning statements against production or shared infrastructure.

## Trust and input

Run the one-shot reference worker only as a separate trusted operator OS/service identity. Set NEXOTARGET_DISPOSABLE_ONLY=YES and NEXOTARGET_PHASE03_OPERATOR_CONFIG to an absolute protected JSON configuration file. The operator sets the configuration and environment, not the agent; on Windows restrict ACLs and use an operator-controlled non-reparse path; on Unix restrict ownership and permissions on the file and every parent directory. The worker opens the configuration once, reads it through the validated descriptor within 128 KiB, checks that metadata did not change, and closes it. On POSIX it rejects a final-component symlink and shared writable/unexpected-owner files. Keep the configuration immutable for each invocation; these checks do not replace OS isolation. Set the secrets in the worker's protected environment, never in stdin or in the repository. The config contains registrations with the same Phase 02 fields but dedicated role nexotarget_executor plus passwordEnv and, for Neon, apiKeyEnv (NEXOTARGET_..._PASSWORD and NEXOTARGET_..._API_KEY variable names); actualHandle, principalId, policy and approvalPublicKey (Ed25519 SPKI public PEM). Configure the exact policy digest with policyDigest(policyWithoutRevisionDigest). The factory snapshots the validated registry and policy. Keep the private key entirely outside the worker and agent.

The independent approver reviews the artifact and grant and signs approvalBytes(payload) with Ed25519 (Node crypto.sign with null algorithm); the payload is {schemaVersion:1,approvalId:<unique UUID>,grant:<existing Grant contract>}. Signature is 64 bytes encoded as canonical base64url. The grant includes migrationDigest(artifact), policy revision, principal, resource, target identity, operation, environment and bounded validity. Never auto-sign agent requests or expose a signing tool. A signed grant does not override policy.

After the operator has installed frozen dependencies and built the SDK, the trusted supervisor may invoke:

```sh
node examples/phase03-executor.mjs
```

Send one JSON envelope on stdin and close it: {request,artifact,approval}. The worker accepts no alternate destination or credential fields, no raw SQL, no interactive prompts. An operator-owned supervisor is essential; executing this script from an agent-controlled shell is not an isolation boundary. No private signing key is stored in the repository or worker.

## Outcome interpretation

- BLOCKED (exit 1): no migration submitted; verification or approval denied.
- FAILED (exit 2): pre-DDL technical failure, no migration submitted.
- COMMITTED (exit 0): transaction acknowledged by the DB; typed DDL and approval ledger committed together.
- INDETERMINATE (exit 2): DDL submitted but rollback/commit not confirmed. Do not retry automatically. Independent admin checks ledger and exact table state on the enrolled destination. If ledger/DB state has been restored or cloned, re-enroll and rotate approval trust before further writes.

The verification object remains advisory and all its execution flags remain false. The outer protected result reports only the scoped worker invocation; it cannot guarantee protection against alternative privileged paths. Phase 04 will add the supported public integration surface after acceptance.

## Current scope

The CI fixture is the automated Phase 03 demonstration. A live Neon write demonstration requires a separately reviewed disposable writer role and approval; no existing read-only credentials, branches or customer resources were modified by implementation. See [Phase 03 specification](../phase-03-specification.md).

## Validated demonstration

On 2026-12-26, [routine CI 51991092875](https://github.com/nexotiva/nexotarget/actions/runs/51991092875) completed successfully at `1002e8e704766b7a001d1b1d76b7a93b42e2fb3e` on Ubuntu / Node 24. Primary job logs confirm 152 product tests (including 25 new cases), 14 policy tests, frozen installation, unchanged generated request/advisory-result schemas and no known dependency vulnerabilities. The isolated real PostgreSQL integration confirmed the Phase 02 resolver and TLS checks, wrong target and forged approval denial, exactly one commit with a separate worker participating in concurrent approval consumption, subsequent replay denial, duplicate-DDL failure handled without retry, and independent administrator verification of exactly one empty table and one durable approval record in staging, zero in the wrong destination, with both pre-existing sentinels unchanged. Disposable Git checks passed. The initial [CI 51990986451](https://github.com/nexotiva/nexotarget/actions/runs/51990986451) compiled successfully but had two failing legacy setup-error assertions; the sanitized messages were restored without weakening the tests, then the full routine job passed. [CodeQL 51991092881](https://github.com/nexotiva/nexotarget/actions/runs/51991092881) targets the same corrected revision. CodeQL completed successfully on the exact revision; private alert review remains maintainer-only and must be confirmed.

Historical Phase 02 macOS attempt 3 was superseded by the normal dev concurrency policy. Linux and Windows results remain historical evidence for Phase 02 only. Final six-job compatibility on the eventual integration tree, maintainer security review and approved integration remain required. No workflow or ruleset changed, no new package dependency, no paid service and no live Neon write. The automated protected PostgreSQL demonstration is accepted as functional evidence, not a production/Neon write guarantee.

## Security review

On 2026-12-26 the maintainer's authenticated CodeQL screenshot showed 1 open / 1 closed alert on dev. New alert #2, High, Potential file system race condition, was reported in examples/phase03-executor.mjs:27. The previous stat(path) then readFile(path) performed two pathname lookups. This could validate one file and read a replacement; the screenshot does not establish exploitation. Remediation: open the operator-owned file once and validate/read the same descriptor; use bounded positional reads (128 KiB + one byte), compare descriptor identity/version/size before and after reading, require valid UTF-8 JSON object, close in finally, reject POSIX final-component symlinks and group/other-writable or unexpected-owner files, and avoid blocking on POSIX FIFOs. Windows depends on operator-protected path and ACLs; no claim of equivalent symlink/ownership enforcement. Protect all parent directories, configuration, worker identity and credentials against untrusted writers; use immutable configuration per invocation. No suppression, dismissal, gate change or dependency change. Six regression cases cover valid config, invalid files/path/encoding, exact size limit, deterministic pathname replacement, growth during read, and POSIX symlink/write permission rejection. Fresh routine CI and CodeQL plus maintainer confirmation of alert closure are required.

## Phase 03 — one-shot live Neon acceptance candidate

The existing disposable lab may be reused. A dedicated non-admin writer and admin-owned guard ledger are required on both independently enrolled branches; the read-only Phase 02 probe is unchanged. The new helper deliberately requires an empty sandbox and empty ledger on both branches. It does not provision, reset, delete or clean up database objects. Do not run against production, shared data or a non-disposable project; check the remaining free quota, use operator-owned directories and credentials, and ensure no other lab users or workers are active during this demonstration.

Use the same ignored local environment file and project-scoped `NEXOTARGET_NEON_API_KEY` from Phase 02. The helper first corroborates all enrolled provider records; it requests only the exact dedicated `nexotarget_executor` password for each enrolled direct endpoint via Neon GET. If the project key cannot retrieve these passwords, set `NEXOTARGET_STAGE_WRITER_PASSWORD` and `NEXOTARGET_OTHER_WRITER_PASSWORD` locally in the ignored environment file using the already provisioned role credentials. Do not send passwords, reset roles, use the owner, broaden the API key or disable TLS/SCRAM. No external PostgreSQL client is required.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
node --env-file=.env.phase02 examples/phase03-neon-lab.mjs --run-protected-disposable-lab --project PROJECT_ID --stage BRANCH_ID:ENDPOINT_ID:HOST:PROVIDER_DB_ID:DB_OID --other BRANCH_ID:ENDPOINT_ID:HOST:PROVIDER_DB_ID:DB_OID
```

Use the exact independent enrollment from Phase 02, not identifiers inferred from a connection string; use the actual local env filename. The extra opt-in differs from the Phase 02 read-only command. This is an explicit operator-controlled test of the fixed, reviewed `create_empty_table` artifact `nx_neon_phase03`, not a general signing tool. The test-only ephemeral Ed25519 key is never passed to a worker; each one-shot worker receives only its independently fixed registration, public key, policy, dedicated credentials and a signed envelope. Do not give an agent access to the harness, OS identity, environment or operator configuration. Use a trusted Windows ACL-protected directory or POSIX operator-owned directories. The lab harness itself is not an adversarial OS sandbox.

Expected results in order: wrong target BLOCKED / POLICY_REJECTED with advisory TARGET_MISMATCH; forged approval BLOCKED / INVALID_APPROVAL; intended staging COMMITTED / COMMIT_CONFIRMED; exact same approval replay BLOCKED / APPROVAL_REPLAY. The alternate lab is labeled development to exercise the actual mismatch (production remains forbidden). The read-only pre/post audit uses separate restricted writer sessions, not administrator credentials: stage must end with exactly one empty table and one matching ledger entry; other must remain empty. A sanitized approval UUID and artifact digest are printed to enable reconciliation. Any unexpected result or indeterminate execution stops the run; do not retry, reset the ledger or drop the table. A fresh independent administrator read-only check is mandatory before accepting the lab result. Share only the sanitized output. The helper does not run in CI, where only offline orchestration regressions and existing disposable local PostgreSQL fixtures are permitted.

Record independent state verification and suspend both lab computes after the test. Phase 04 implementation, formal integration and distribution are not authorized by this helper. Full final compatibility and security review remain required.

## Phase 03 — live Neon functional acceptance (2026-12-26)

[CI 51998253002](https://github.com/nexotiva/nexotarget/actions/runs/51998253002) completed successfully at `7f9f79b407106e9e96490f2fed387b98624c0df3` on Ubuntu / Node 24: 164 product tests and 14 policy tests (178 total), frozen installation, generated schema/lockfile consistency, real disposable PostgreSQL and Git integration, and dependency audit with no known vulnerabilities reported. [CodeQL 51998252976](https://github.com/nexotiva/nexotarget/actions/runs/51998252976) completed successfully and uploaded SARIF on the same revision. This is not confirmation of the current alert count; the maintainer's review of the new dev analysis is outstanding. The earlier 0 open / 3 closed status was confirmed for the previous reviewed revision.

On 2026-12-26 the maintainer's Windows live Neon run returned wrong target BLOCKED / POLICY_REJECTED (advisory TARGET_MISMATCH), forged approval BLOCKED / INVALID_APPROVAL, authorized staging COMMITTED / COMMIT_CONFIRMED, and reuse of the exact approval BLOCKED / APPROVAL_REPLAY. The restricted-session pre/post audit reported zero objects and ledger entries in both destinations before the run; afterwards staging had one empty table and one matching ledger entry and the alternative had zero of both. An independent read-only administrator inspection via the Neon connector confirmed exactly that durable state, including the table's single non-null integer primary-key column, writer ownership, exact approval UUID and artifact digest matching the operator's output, and no writer UPDATE/DELETE/TRUNCATE privilege on the ledger. No other client sessions or active event triggers were observed. Both disposable computes were suspended after inspection. Raw enrollment identifiers and approval identifiers are intentionally omitted from the public record. Do not repeat or reset this one-shot lab.

Phase 03 functional acceptance is complete for the tested disposable scope only. Final security alert review, the full six-job compatibility matrix on the eventual integration tree (including macOS), and maintainer-authorized main integration remain mandatory. No production readiness, general SQL execution, unbypassable enforcement or release is claimed. No new resources, dependencies, workflow changes or manual CI reruns were needed.

### Latest CodeQL review (2026-12-26)

On 2026-12-26 the maintainer confirmed zero open CodeQL alerts following [CodeQL 51998252976](https://github.com/nexotiva/nexotarget/actions/runs/51998252976) on technical revision `7f9f79b407106e9e96490f2fed387b98624c0df3`. This is maintainer-reported alert status, not an independent retrieval of the private alert list. Phase 03 functional and reviewed security evidence is complete for the tested scope. The final six-job compatibility matrix and authorized main integration remain mandatory; Phase 04 implementation requires separate maintainer authorization.
