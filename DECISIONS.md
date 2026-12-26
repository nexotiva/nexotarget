# Approved foundation decisions

| ID | Decision |
|---|---|
| D00-01 | Execution target verification, not a generic command firewall |
| D00-02 | PostgreSQL and Neon first; Git context; Vercel later |
| D00-03 | Independent operator authority, no agent-controlled trust |
| D00-04 | Canonical identity and authenticated, fresh evidence; aliases insufficient |
| D00-05 | Typed reviewed artifact, direct pinned session, no arbitrary commands |
| D00-06 | Advisory decision and actual enforcement are separate |
| D00-07 | TypeScript, Node 24/26, pnpm, Zod/JSON Schema, Vitest, Apache-2.0 and DCO |
| D00-08 | Public organization repo and English docs; npm namespace pending |
| D00-09 | Local-first, no default telemetry or mandatory hosted service |
| D00-10 | Passing and Baseline first; higher recognition only on evidence |

The founder approved the Phase 00 scope. The Phase 01 implementation uses an internal evaluator with a synthetic operator context. This does not satisfy the authentication or enforcement requirements. Approval workflows, runtime adapter evidence, real artifact verification and TOCTOU controls remain pending.

## D01-01 — Upstream branches

Approved by the founder: maintain `dev` and `main` only. Validate on `dev`, integrate via pull request into `main`. Keep README and applicable documentation current at each milestone. Existing retired feature branch is not used.

## D01-02 — Efficient CI

Founder direction: avoid unnecessary and duplicate Actions jobs. Routine upstream validation is triggered once on dev for relevant changes, with external PR validation targeting dev. Use a single Linux/Node 24 job by default; no duplicate main push or main PR suite. Preserve the full six-combination matrix for milestones and changes affecting runtime, dependencies or compatibility. Superseded runs in the same group are cancelled. Do not weaken security or merge gates.

## D01-03 — Reproducible dependency baseline

Use the reviewed pnpm lockfile and frozen installs for every CI job. Keep generated request/result JSON Schema under version control and verify drift on the primary runner. Vitest 5.1.2 replaces the vulnerable earlier worker-pool dependency; CI run 51891740942 passed and reported no known vulnerabilities. The full matrix is required once for this dependency change, not for doc-only commits.

## D01-04 — Foundation validation and recognition preparation

The technical foundation passed the frozen-lockfile compatibility matrix in CI run 51892118343 at `5bb424edcac0c32d153fde0bf1f681fc4bf8f544`. Subsequent documentation-only updates may reuse this evidence after comparing the exact diff. Integrate the foundation through the authorized dev-to-main PR, not as a package or product release. Begin Phase 01.1 with a documented evidence inventory; repository administration and private founder-document revisions remain outstanding. No security certification or external approval is implied.

## D01-05 — Compliance evidence without redundant jobs

Retain Vitest for routine checks. For a coverage run use the same registered tests in the native Node test runner instead of Vitest on that job; no extra dependency or duplicate suite. CodeQL scans relevant dev changes on one standard Linux runner; do not duplicate scans on main merges. New public docs distinguish the advisory foundation from future production release. OpenSSF project 18723 is registered; only the maintainer may attest knowledge or edit authenticated assessment answers. Repository protection verified; status-check enforcement and DCO remain tracked.

## Phase 01.1 validation evidence

Phase 01.1 [CI](https://github.com/nexotiva/nexotarget/actions/runs/51894933313) passed 80/80 shared tests on Ubuntu/Node 24, with frozen installation, schema consistency and no known vulnerabilities reported by the dependency audit. Native coverage of the three compiled workspace index modules was 100% lines, 100% functions and 93.94% branches. [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/51894933371) completed and uploaded SARIF results; the maintainer reported zero open alerts on dev after reviewing the alert view. Both runs evaluated commit `85ab8e301153487ca041283c1b2d18a61eac04f6`. No full compatibility matrix was repeated for this test/documentation change.

Reuse this evidence only for an unchanged executable/configuration tree after a documentation-only diff review. Do not treat CodeQL job success as evidence of no alerts.

## D01-06 — Passing recognition milestone

The maintainer received the OpenSSF Best Practices Passing award notification on 2026-12-26 for [project 18723](https://www.bestpractices.dev/en/projects/18723). The linked official badge reflects the live program status. Passing is based on the project's reported practices, not an independent security audit, product certification or production-readiness guarantee. Baseline, Scorecard and higher levels remain separate goals. Publish only the official linked badge; keep the advisory scope and release restrictions unchanged. Reassess criteria as the product evolves. Continue toward Baseline Level 1 and a point-in-time Scorecard assessment without redundant CI.

## D01-07 — Integration evidence and contribution attestations

Candidate implementation: separate read-only trusted-base workflows for main integration and dev contribution DCO. Main accepts only upstream dev; compare the proposed merge tree with dev, then match successful upstream dev CI against the exact non-documentation tree and CodeQL against its relevant inputs. Require the complete matrix for changes to dependency/runtime/CI inputs. Only regular non-executable Markdown at enumerated root paths or under docs is exempt; all other modifications require technical evidence. Do not execute PR head code with a privileged token. Require the integration-gate ruleset check only after verifying the actual PR check in GitHub. Require a current base/merge tree and review all workflow changes; status names alone do not establish trust. DCO applies to PRs into dev; direct maintainer commits remain subject to personal sign-off policy, not automated legal attestation. Never manufacture a trailer, rewrite history or sign on behalf of contributors. Do not enforce DCO as a required dev check while the authorized direct-dev workflow would be blocked. Dependabot version updates target dev; security updates may still target main and must be reviewed and applied on dev. No bypass or automatic release.

## D01-08 — Minimize gate network inputs

Phase 01.2 validation (2026-12-26): [CI run 51960220282](https://github.com/nexotiva/nexotarget/actions/runs/51960220282), attempt 2, passed all six OS/Node combinations at `875630ccb1149aed994f0b6cd11e05659579f91c`. Primary logs report 80 product tests and 10 policy tests passed, schema/lockfile consistency and no known dependency vulnerabilities. The initial macOS/24 job was cancelled before steps ran; the rerun succeeded. [CodeQL run 51960220280](https://github.com/nexotiva/nexotarget/actions/runs/51960220280) completed and uploaded SARIF at the same revision; the maintainer screenshot then showed one open medium finding on dev, #1, File data in outbound network request, scripts/pr-policy.mjs:135. This is not evidence of actual secret exfiltration. [Scorecard run 51960220453](https://github.com/nexotiva/nexotarget/actions/runs/51960220453) scored the preceding main revision 6.4/10.

Remediation candidate: remove filesystem event reads; accept only the three event scalars (PR number, base SHA, head SHA) via workflow env, validate their format and repository/event, verify the current PR against the snapshot, restrict outbound GETs to explicit GitHub API paths with a fixed HTTPS repository origin and no redirects, and reject a changed DCO base. Four new regression cases cover input validation, stale PRs, API path restrictions and DCO base changes. No rule suppression or dismissal. Run routine CI and CodeQL on this revision; the preceding full matrix remains evidence for unchanged product/runtime/dependency inputs. Do not claim this finding is closed until the new alert view confirms remediation.

Remediation validation (2026-12-26): [CI 51966253756](https://github.com/nexotiva/nexotarget/actions/runs/51966253756) succeeded at `954f9edb870ce6734dc57999602e13fad065a51a` on Ubuntu/Node 24. The log confirms 80 product tests, 14 policy tests, frozen dependency install, schema consistency and no known dependency vulnerabilities. [CodeQL 51966253647](https://github.com/nexotiva/nexotarget/actions/runs/51966253647) succeeded and uploaded SARIF for that exact revision. The earlier six-platform matrix remains evidence for the unchanged product and dependency tree. The connector cannot access the private alert list; the maintainer subsequently confirmed 0 open and 1 closed on dev. No additional badge or release is claimed.

On 2026-12-26, after remediation CI 51966253756 and CodeQL 51966253647 at `954f9edb870ce6734dc57999602e13fad065a51a`, the maintainer confirmed the dev alert view showed 0 open and 1 closed alert. Closure is maintainer-confirmed, not independently inspected through the connector; no alert dismissal was performed by the automation. The product/dependency/runtime inputs remain unchanged from the successful six-job matrix. Only allowlisted documentation changed after the remediation validation. Live PR check and required-rule enforcement were subsequently completed; see the Phase 01 completion record.

## D01-09 — Baseline evidence discipline

Use the applicable official criteria version. Mark controls only from repository/API evidence or explicitly attributed maintainer confirmations. Use N/A only when the criterion permits it and its condition is absent. Reassess release-conditioned controls before distribution. Treat the live official badge as authoritative, and distinguish Work-reported results from independently verified status.

## D01-10 — Baseline status and official badge

The authenticated Work session reported successful submission of all 24 Baseline Level 1 controls (v2026.08.28) and verification of the award on 2026-12-26. The maintainer's subsequent account screenshot confirms Passing, but does not show Baseline status. The follow-up reviewer could not retrieve project 18723's live Baseline page or SVG independently. The [official live Baseline badge](https://www.bestpractices.dev/projects/18723/baseline) is authoritative for current status; see [OpenSSF's embedding guide](https://openssf.org/blog/2026/02/25/getting-an-openssf-baseline-badge-with-the-best-practices-badge-system/). Do not represent a reported-practices badge as an independent security audit or a production-readiness guarantee.

The existing Passing badge is preserved. This correction changes documentation only; no security rule, phase approval or release authorization is changed.

## D02-01 — Operator-side resolver transport and identity enrollment

Maintainer authorized Phase 02 implementation. Use the existing Evidence/Result contracts and independent operator registry. For the internal preview, use absolute trusted psql/libpq 16+ with fixed read-only metadata queries and no shell, plus the fixed official Neon HTTPS API. No new npm dependency or manually constructed lockfile. Bind standalone PostgreSQL to a dedicated pinned CA, system identifier and database OID; bind Neon project/branch/endpoint/database API identities to the direct TLS host and independently enrolled database OID. Git remains supplementary. Reject ambiguous, unavailable, expired or conflicting evidence. This does not grant execution authority, replace operator trust or establish same-session protection. Review live test evidence before Phase 02 acceptance and before choosing a Phase 03 execution driver.

## D02-02 — Driver without external installation

The maintainer approved removal of the external PostgreSQL client requirement. Use Postgres.js (`postgres` 4.3.0, exact pin, zero transitive dependencies and bundled TypeScript declarations) rather than node-postgres `pg` 8.23.1 because the latter's released API only opts in to channel binding when offered. Postgres.js explicitly supports `channel_binding: 'require'` and `require_auth: 'scram-sha-256'`. See the [released driver documentation](https://www.npmjs.com/package/postgres/v/4.3.0) and [upstream pg channel binding proposal](https://github.com/brianc/node-postgres/pull/3746). Require exact-host certificate validation, pinned CA bytes, TLS >= 1.2, direct non-pooled endpoints, bounded connection/query/cancellation, read-only transactions with rollback and guaranteed close. No psql executable, external installation, native extension or admin rights for application users. Keep PostgreSQL tools only in the isolated CI fixture provisioning script. Schema and advisory result semantics stay unchanged.

This supersedes the psql/no-new-dependency transport choice in D02-01, not its independent trust or evidence requirements. The lockfile was generated by pnpm in a trusted read-only dev bootstrap job, intentionally not a successful CI result. The final candidate restores the original CI workflow; require full compatibility and CodeQL on the exact new tree. Use free-tier Neon and standard public GitHub Actions runners only; no paid upgrades or additional services. The maintainer owns the disposable project and API credentials. Check quota availability before live probes; suspend lab computes after use. No production resources or secret values in the repository or shared CI.

### D02-02 validation evidence

At candidate commit `4a55cf426b49e80cff996716cde785bc5dfb64eb`, [CI 51986888068](https://github.com/nexotiva/nexotarget/actions/runs/51986888068) recorded 127 product tests, 14 policy tests, frozen install, schema consistency, disposable PostgreSQL TLS/identity/no-write integration (including strict authentication), Git context integration and no known dependency vulnerabilities on the primary Ubuntu/Node 24 job. 4 of six compatibility jobs passed (validate (ubuntu-latest, 24); validate (windows-latest, 24); validate (ubuntu-latest, 26); validate (windows-latest, 26)). Remaining: validate (macos-latest, 24): queued; validate (macos-latest, 26): queued. [CodeQL 51986888073](https://github.com/nexotiva/nexotarget/actions/runs/51986888073) completed successfully on the same commit. The maintainer's authenticated dev CodeQL screenshot on 2026-12-26 showed 0 open and 1 closed alert (#1, medium, fixed rather than dismissed); the connector could not independently retrieve the private alert list.

On 2026-12-26, the maintainer provided the sanitized output of the live Neon disposable lab on Windows, using the integrated JavaScript driver without an external psql installation. Both provider metadata checks succeeded. The intended staging target returned ALLOW/POLICY_MATCH; the other disposable target, labeled fictional production, returned DENY/TARGET_MISMATCH. Both results reported protectionLevel=verification, enforcement=false, executionPermitted=false and operationExecuted=false. The helper ended with `Neon disposable lab: PASS. No operation executed.` This is operator-reported live evidence, not an independently rerun test or a protected-execution guarantee. Both disposable computes were subsequently confirmed idle via the Neon connector. No production data, credentials or operator machine paths are recorded.

Preserve the full compatibility and integration gates. A passing advisory result is not permission to execute, and the evidence does not authorize Phase 03 or a release.

## D02-03 — macOS validation deferral (development only)

On 2026-12-26 the maintainer authorized development of Phase 03 on `dev` while the Phase 02 macOS compatibility jobs remain unavailable. CI 51986888068 passed the four Linux/Windows Node 24/26 jobs; the macOS jobs had no assigned runner or executed steps. The third attempt still showed macOS/24 cancelled and macOS/26 queued. This is an outstanding infrastructure validation gap, not a code failure or macOS support claim. The new development iteration uses the routine Ubuntu/24 CI and CodeQL; the pending historical run may be superseded by the dev push's normal concurrency policy. Full six-job evidence on the final technical tree is mandatory before main integration/release; no modification of the existing integration gate or paid resource use.

## D03-01 — Narrow protected executor

Phase 03 candidate implements independent Ed25519 approval of a canonical typed artifact, exact policy/principal/target/expiry binding, direct same-transaction metadata revalidation, production denial, a dedicated non-admin writer, atomic append-only approval ledger, narrowly scoped create-empty-table DDL in an isolated sandbox schema, and distinct committed/blocked/failed/indeterminate outcomes. A reference one-shot worker accepts only an untrusted request/artifact/signed approval envelope; trusted setup stays under a separate operator identity. Existing advisory Result v1, request schema, TLS/strict SCRAM and free-tier policy remain unchanged. Unit/negative and disposable PostgreSQL integration tests are prepared, not yet validated. Live Neon mutation remains untested and no cloud lab or production resource has been modified. See [Phase 03 specification](docs/phase-03-specification.md).

The canonical semantic artifact is reviewed independently, not raw SQL. No agent-chosen target, credential, signer, policy, clock or callbacks. The signed grant is not a policy override. Ledger uniqueness plus atomic DDL prevents reuse in the intact enrolled database; clone/restore, direct privileged paths and compromised operator are outside the guarantee. Never auto-retry indeterminate commit. All new code remains in dev; Phase 04 or release requires explicit acceptance. See [detailed specification](docs/phase-03-specification.md).

### D03-01 functional evidence

On 2026-12-26, [routine CI 51991092875](https://github.com/nexotiva/nexotarget/actions/runs/51991092875) completed successfully at `1002e8e704766b7a001d1b1d76b7a93b42e2fb3e` on Ubuntu / Node 24. Primary job logs confirm 152 product tests (including 25 new cases), 14 policy tests, frozen installation, unchanged generated request/advisory-result schemas and no known dependency vulnerabilities. The isolated real PostgreSQL integration confirmed the Phase 02 resolver and TLS checks, wrong target and forged approval denial, exactly one commit with a separate worker participating in concurrent approval consumption, subsequent replay denial, duplicate-DDL failure handled without retry, and independent administrator verification of exactly one empty table and one durable approval record in staging, zero in the wrong destination, with both pre-existing sentinels unchanged. Disposable Git checks passed. The initial [CI 51990986451](https://github.com/nexotiva/nexotarget/actions/runs/51990986451) compiled successfully but had two failing legacy setup-error assertions; the sanitized messages were restored without weakening the tests, then the full routine job passed. [CodeQL 51991092881](https://github.com/nexotiva/nexotarget/actions/runs/51991092881) targets the same corrected revision. CodeQL completed successfully on the exact revision; private alert review remains maintainer-only and must be confirmed.

Historical Phase 02 macOS attempt 3 was superseded by the normal dev concurrency policy. Linux and Windows results remain historical evidence for Phase 02 only. Final six-job compatibility on the eventual integration tree, maintainer security review and approved integration remain required. No workflow or ruleset changed, no new package dependency, no paid service and no live Neon write. The automated protected PostgreSQL demonstration is accepted as functional evidence, not a production/Neon write guarantee.

## D03-02 — Descriptor-bound operator configuration

On 2026-12-26 the maintainer's authenticated CodeQL screenshot showed 1 open / 1 closed alert on dev. New alert #2, High, Potential file system race condition, was reported in examples/phase03-executor.mjs:27. The previous stat(path) then readFile(path) performed two pathname lookups. This could validate one file and read a replacement; the screenshot does not establish exploitation. Remediation: open the operator-owned file once and validate/read the same descriptor; use bounded positional reads (128 KiB + one byte), compare descriptor identity/version/size before and after reading, require valid UTF-8 JSON object, close in finally, reject POSIX final-component symlinks and group/other-writable or unexpected-owner files, and avoid blocking on POSIX FIFOs. Windows depends on operator-protected path and ACLs; no claim of equivalent symlink/ownership enforcement. Protect all parent directories, configuration, worker identity and credentials against untrusted writers; use immutable configuration per invocation. No suppression, dismissal, gate change or dependency change. Six regression cases cover valid config, invalid files/path/encoding, exact size limit, deterministic pathname replacement, growth during read, and POSIX symlink/write permission rejection. Fresh routine CI and CodeQL plus maintainer confirmation of alert closure are required.
