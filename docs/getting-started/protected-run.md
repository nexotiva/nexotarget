# Protected run — operator-supervised preview (Phase 04.4)

The protected execution candidate is separate from advisory check, GitHub Action and Claude Code. It supports only the Phase 03 typed create_empty_table artifact in an independently enrolled disposable non-production database, with a signed grant and the durable approval ledger. It does not run arbitrary commands, scripts, SQL or migrations, issue approvals, or expose writer credentials to an agent.

## Roles and one-shot flow

1. A requester supplies the strict canonical `{request,artifact,approval}` envelope. An independent approver reviews the exact artifact, policy, intended destination, principal and validity interval and signs the canonical Ed25519 approval outside the requester and worker. No auto-signing.
2. A separate trusted operator owns the operating-system/service identity, executable, reviewed checkout, directories, environment, configuration, trust key and actual physical route. The operator reviews the envelope and starts `nexotarget run --execute` explicitly. Never let an untrusted agent launch this privileged CLI or control its environment.
3. The supervisor validates bounded stdin and explicit disposable opt-ins, reads the absolute protected configuration once using the existing descriptor-bound reader, validates the registry/policy/key, and privately sends that snapshot and the envelope to a fixed compiled Node worker. It forwards only the selected writer credential and, if enrolled Neon, its required scoped provider key. It never invokes a shell, uses requester-provided executable/path/route, or retries.
4. The worker validates again, verifies the independent signature and exact artifact, revalidates the target in the transaction, commits the artifact and unique approval ledger entry atomically, and emits the canonical ExecutionResult. The supervisor returns a separate RunReport. The caller must inspect the handoff state, not merely the exit code.

A process is not an OS sandbox; the supervisor, worker, checkout and their credentials must be isolated from the agent. The stdin envelope is untrusted and can never set operator config. The private pipe is trusted supervisor-to-worker transport, not an authenticated remote endpoint. Do not expose the worker, stdin, signing key or credential variables as agent tools. The existing cooperative hook is not a substitute for the protected worker.

## Offline smoke (no credentials, database or cloud needed)

In an ordinary clean unprivileged shell with no protected operator opt-in:

```sh
pnpm build
node packages/cli/dist/bin.js run --execute --format json
```

Expect handoff NOT_SUBMITTED, reasonCode OPERATOR_OPT_IN_REQUIRED, operationExecuted false, exit 2. The command returns without waiting for stdin or contacting anything. Without --execute it returns a fixed usage error. This is a refusal smoke, not a live execution. The workspace shortcut `pnpm cli run --execute` is convenient for humans; use the direct Node binary or `pnpm --silent cli` for machine-readable JSON without package-manager banners.

## Independent operator setup (optional disposable lab only)

Never reuse, reset or wake the completed Phase 03 Neon evidence lab. The consolidated CI fixture exercises the actual command against two disposable loopback PostgreSQL clusters. If a new lab is independently authorized, follow [Phase 03 prerequisites](phase03-executor.md) for the dedicated non-admin writer, administrator-owned schemas/ledger, TLS trust, signed approval and identity enrollment. No production, shared data, account upgrade or paid resource. The setup is not performed by run.

Set NEXOTARGET_PHASE04_OPERATOR_CONFIG to an absolute, protected JSON path. Its root contains exactly schemaVersion:1, principalId, policy, actualHandle, approvalPublicKey and registrations. Policy and registry are the same trusted values as Phase 03; every registration is a dedicated nexotarget_executor role, with passwordEnv and, for Neon only, apiKeyEnv. The operator controls the expected public key and canonical policy digest. No grant or actual route may be chosen from requester input. Protect every parent directory, POSIX ownership/mode or Windows ACL/non-reparse paths. The snapshot is bounded to 128 KiB. Credentials are environment values only; keep the private key outside both processes. Set NEXOTARGET_DISPOSABLE_ONLY=YES and NEXOTARGET_PROTECTED_RUN=YES in the isolated operator process; ensure strict TLS remains enabled. Obtain an independently signed, short-lived envelope (max 64 KiB, one JSON object, UTF-8, stdin closed after sending). There is no signing or automatic provisioning command.

POSIX trusted operator invocation:

```sh
node packages/cli/dist/bin.js run --execute --format json < /operator-owned/approved-envelope.json
```

Windows PowerShell trusted operator invocation (set the above environment in the operator shell; use the exact independently approved envelope file):

```powershell
Get-Content -Raw -LiteralPath $approvedEnvelope | node packages/cli/dist/bin.js run --execute --format json
```

The command has only --execute and --format; no --config, --live, --worker, --sql or arbitrary command option. Never put secrets on the command line or in the envelope. The worker process has a fixed 45-second supervisor deadline, bounded pipe/output and no automatic retries. An input read timeout rejects before submission. Do not use the old Phase 03 config variable for the new CLI.

## Results and mandatory recovery

| Handoff | Meaning | Next action |
| --- | --- | --- |
| NOT_SUBMITTED (exit 2) | Supervisor refused before attempting worker launch | Correct prerequisites independently; no claim about any earlier invocation |
| RESULT / BLOCKED (1) | Worker refused before submitting the migration | Inspect canonical reason; do not circumvent |
| RESULT / FAILED (2) | Worker confirmed pre-DDL failure for this invocation | Investigate; do not automatically retry |
| RESULT / COMMITTED (0) | Worker confirmed scoped DB commit | Record evidence and do not reuse approval |
| RESULT / INDETERMINATE (2) | Worker cannot confirm commit/rollback | Stop, reconcile independently |
| UNCONFIRMED (2) | Worker launch attempted; response absent, malformed, inconsistent, timed out or process failed | Treat outcome as unknown, stop and reconcile; never assume no write |

The wrapper includes kind=protected_run, schemaVersion=1, handoff, reasonCode, execution (canonical worker result or null), operationExecuted (true/false/null), and exitCode. A missing response cannot become a synthetic BLOCKED or FAILED. If the supervisor itself terminates or no complete report is received after a possible handoff, treat the outcome as unknown, even if no JSON can be returned. The nested verification object remains advisory even when a protected commit is confirmed. A zero exit is scoped to the exact invocation.

For any indeterminate/unconfirmed outcome, quarantine the approval and do not launch another worker. Independently verify the administrator's direct connection to the exact enrolled physical identity; inspect the unique approval_id and artifact_digest in nexotarget_guard.applied_approvals and exact schema/table/column/owner/row state of the approved artifact, plus the alternate target and sentinel. Do not trust worker logs alone. Matching ledger and table confirm the intended committed state; absence of both is evidence to investigate with the administrator (never a reason to automatically replay); contradictory or unavailable evidence requires incident review. Restored/cloned ledger state or lost trust requires re-enrollment and key/policy rotation before any further execution. Use a newly reviewed authorization only after reconciliation and independent approval. Never delete the ledger to make a replay pass.

## Limits

Pre-alpha source only. No public package, deployment, generic migration runner, MCP execution service, production guarantee, automatic retry or broad shell enforcement. Prior advisory commands and integrations are unchanged. The final compatibility and maintainer security review gate remains mandatory.

### Consolidated Phase 04 validation (2026-12-26)

On 2026-12-26, the consolidated technical revision `9e900f50b1ab5feed913abbf58025ffa9850564a` passed the primary Ubuntu/Node 24 job in [CI 52008256685](https://github.com/nexotiva/nexotarget/actions/runs/52008256685): 221 product tests (10 protected handoff + 2 DX additions) and 15 governance tests, 236 total; frozen install, build, generated schemas and lockfile, disposable PostgreSQL integration, actual Action refusal and dependency audit (no known vulnerabilities reported). The new protected CLI refused a wrong target and forged signature, two supervised workers raced one signed approval with exactly one commit, the reference worker refused replay, and independent administrator checks confirmed exactly one approved staging table and one durable ledger entry, with the alternate target unchanged. Existing Action, hook, executor and Git regressions passed. Ubuntu/Node 26 and Windows/Node 24 and 26 jobs also completed successfully. Both macOS jobs remained queued without executed steps at evidence capture; the six-job compatibility gate is not satisfied. [CodeQL 52008256703](https://github.com/nexotiva/nexotarget/actions/runs/52008256703) completed successfully on the same revision; maintainer review of the actual alert view and final offline smoke are outstanding. No new live Neon operation, paid resource, workflow rerun, main integration or release. Keep the existing matrix run; do not repeat successful jobs or waive the macOS gate.

### Final compatibility matrix — complete (2026-12-26)

On 2026-12-26, both previously queued macOS jobs in [CI 52008256685](https://github.com/nexotiva/nexotarget/actions/runs/52008256685) completed successfully on technical revision `9e900f50b1ab5feed913abbf58025ffa9850564a`: [macOS/Node 24](https://github.com/nexotiva/nexotarget/actions/runs/52008256685/job/160804286294) and [macOS/Node 26](https://github.com/nexotiva/nexotarget/actions/runs/52008256685/job/160804285956), each with all 9 test files and 221 product tests passing. The complete six-job Linux/macOS/Windows Node 24/26 matrix is now successful. The primary job additionally passed 15 governance tests and the disposable integration/audit checks already recorded. The intervening commit `6235ac5` changed only Markdown documentation; the validated technical tree remains unchanged. CodeQL execution also succeeded on that technical revision; maintainer alert review and final offline smoke remain pending. No rerun was needed, no new paid resource or main integration, and no release authorization.
