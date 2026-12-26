# Project status

As of 2026-12-26: Phase 00 approved; Phase 01 foundation, Phase 01.1 preparation and Phase 01.2 technical consolidation complete. Phase 02 implementation is authorized by the maintainer's request to complete the next stage; Phase 02 functional evidence recorded, macOS integration gate pending. Phase 03 development authorized; protected-executor candidate is pre-alpha.

| Area | Current status |
|---|---|
| Decision engine, contracts and JSON Schema | Implemented, synthetic fixtures only |
| Compatibility | Six OS/Node jobs passed on validated revisions |
| Latest remediation | 94 tests passed (80 product + 14 policy) |
| Branch protections and integration gate | Active and verified |
| DCO | Implemented and unit-tested; genuine contribution PR pending |
| OpenSSF Passing | Award notice received; maintainer screenshot confirms status |
| OpenSSF Baseline Level 1 | Submission and award reported by Work; live independent recheck unavailable |
| Scorecard | Initial 6.4/10 snapshot on preceding main |
| Phase 02 | JavaScript driver; live Neon and CodeQL evidence recorded; final integration pending |
| Distribution | No package, release or production deployment authorized |

## Foundation and Phase 01.1

The frozen dependency foundation passed [CI 51892118343](https://github.com/nexotiva/nexotarget/actions/runs/51892118343) across all six Node/OS jobs with 74 tests, schema consistency and dependency audit at `5bb424edcac0c32d153fde0bf1f681fc4bf8f544`. Vitest 5.1.2 replaced the vulnerable tinypool-based test runner. Phase 01.1 [CI 51894933313](https://github.com/nexotiva/nexotarget/actions/runs/51894933313) and [CodeQL 51894933371](https://github.com/nexotiva/nexotarget/actions/runs/51894933371) succeeded at `85ab8e301153487ca041283c1b2d18a61eac04f6`; 80 tests and native coverage of three compiled workspace index modules (100% lines/functions, 93.94% branches). These are revision-specific results.

## Phase 01.2

The initial medium CodeQL finding was remediated by removing event-file reads, validating scalar PR metadata and restricting API requests to fixed HTTPS endpoints. [CI 51966253756](https://github.com/nexotiva/nexotarget/actions/runs/51966253756) and [CodeQL 51966253647](https://github.com/nexotiva/nexotarget/actions/runs/51966253647) passed at `954f9edb870ce6734dc57999602e13fad065a51a` (80 product + 14 policy tests, frozen install, schema consistency, no known dependency vulnerabilities reported). The maintainer confirmed 0 open / 1 closed CodeQL alert on dev; private alert state was not independently verified. The earlier [six-job matrix](https://github.com/nexotiva/nexotarget/actions/runs/51960220282) passed at `875630ccb1149aed994f0b6cd11e05659579f91c`; product/runtime/dependency inputs were unchanged by the policy-script remediation. The initial [Scorecard snapshot](https://github.com/nexotiva/nexotarget/actions/runs/51960220453) scored 6.4/10 on preceding main `a6e49690beb66db7abcb7066b747e1c91b2fd6a7`, not on the current revision.

The integration gate was validated in [run 51968616203](https://github.com/nexotiva/nexotarget/actions/runs/51968616203) and made mandatory on `main` with strict up-to-date enforcement and no bypass actors. [PR #7](https://github.com/nexotiva/nexotarget/pull/7) merged under these rules. Documentation PRs [#8](https://github.com/nexotiva/nexotarget/pull/8), [#9](https://github.com/nexotiva/nexotarget/pull/9) and [#10](https://github.com/nexotiva/nexotarget/pull/10) also passed the gate (runs 51971173559, 51971321354 and 51971769635). DCO has unit-test evidence but no live contribution PR validation yet.

Both branch rulesets are active. Administrative private settings (MFA, default Read permission, secret scanning/push protection, external workflow approval, full-SHA requirement and other settings) are maintainer-confirmed unless independently exposed by the API. No private secret values were accessed. Dependabot PR #3 was closed without merge after the checkout update was integrated separately.

## Recognition

The authenticated Work session reported successful submission of all 24 Baseline Level 1 controls (v2026.08.28) and verification of the award on 2026-12-26. The maintainer's subsequent account screenshot confirms Passing, but does not show Baseline status. The follow-up reviewer could not retrieve project 18723's live Baseline page or SVG independently. The [official live Baseline badge](https://www.bestpractices.dev/projects/18723/baseline) is authoritative for current status; see [OpenSSF's embedding guide](https://openssf.org/blog/2026/02/25/getting-an-openssf-baseline-badge-with-the-best-practices-badge-system/). Do not represent a reported-practices badge as an independent security audit or a production-readiness guarantee.

See [Passing evidence](docs/security/openssf-passing.md), [Baseline worksheet](docs/security/openssf-baseline.md) and [Scorecard assessment](docs/security/scorecard-assessment.md).

## Remaining governance and product work

Remaining: reconcile private founder documents outside the public repository; exercise DCO on a genuine contribution PR when available; revisit release-conditioned controls and namespace/trademark checks before distribution. No release or Phase 04 implementation is authorized.

See [completion record](docs/phase-01-completion.md), [roadmap](ROADMAP.md) and [Phase 02 specification](docs/phase-02-specification.md). No real database enforcement, independent security audit or production testing is claimed.

## Phase 02 candidate

- [x] Resolver port and independent registry validation; no schema change.
- [x] JavaScript fixed read-only PostgreSQL metadata probe with dedicated pinned CA, direct TLS/SCRAM and independently enrolled identifiers.
- [x] Neon endpoint, branch and DB metadata verification and direct TLS/DB OID binding with before/after API comparison.
- [x] Supplementary Git context and integration with the existing advisory evaluator.
- [x] Unit/negative cases, disposable CI fixtures, operator-only lab setup and manual smoke-test template prepared.
- [x] Confirm primary CI, CodeQL completion and maintainer alert review.
- [ ] Confirm all six required compatibility jobs.
- [x] Run live Neon lab with two explicitly isolated disposable targets, project-scoped key and read-only login credentials; record sanitized results.
- [ ] Accept Phase 02 after all evidence is reviewed; integrate validated changes through the existing required gate.

No production tests were performed; subsequent live disposable Neon evidence is recorded below. See [design](docs/architecture/resolvers.md) and [manual lab](docs/getting-started/phase02-lab.md).

### Phase 02 driver revision

The initial psql candidate at `e38c43716102a1c9e63706af42eb6cf129509564` passed the [primary CI job](https://github.com/nexotiva/nexotarget/actions/runs/51979755702/job/160713251837): 123 product tests, 14 policy tests, independent disposable PostgreSQL TLS/wrong-target and no-write tests, Git context, frozen dependencies and generated schema checks; the audit reported no known vulnerabilities. Five of six compatibility jobs succeeded; macOS/Node 26 was cancelled before running. [CodeQL 51979755682](https://github.com/nexotiva/nexotarget/actions/runs/51979755682) completed; private alert state was not independently accessible. This is historical evidence, not validation of the replacement driver.

The maintainer approved removal of the external PostgreSQL client requirement. Use Postgres.js (`postgres` 4.3.0, exact pin, zero transitive dependencies and bundled TypeScript declarations) rather than node-postgres `pg` 8.23.1 because the latter's released API only opts in to channel binding when offered. Postgres.js explicitly supports `channel_binding: 'require'` and `require_auth: 'scram-sha-256'`. See the [released driver documentation](https://www.npmjs.com/package/postgres/v/4.3.0) and [upstream pg channel binding proposal](https://github.com/brianc/node-postgres/pull/3746). Require exact-host certificate validation, pinned CA bytes, TLS >= 1.2, direct non-pooled endpoints, bounded connection/query/cancellation, read-only transactions with rollback and guaranteed close. No psql executable, external installation, native extension or admin rights for application users. Keep PostgreSQL tools only in the isolated CI fixture provisioning script. Schema and advisory result semantics stay unchanged.

The [one-off lock generation](https://github.com/nexotiva/nexotarget/actions/runs/51986421112) used pnpm 10.24.0 with `--lockfile-only --ignore-scripts`, deliberately stopped before validation, and produced exactly one package addition. The temporary bootstrap step is removed from the candidate tree. Fresh frozen-install compatibility CI, CodeQL and live Neon evidence remain required. Use free-tier Neon and standard public GitHub Actions runners only; no paid upgrades or additional services. The maintainer owns the disposable project and API credentials. Check quota availability before live probes; suspend lab computes after use. No production resources or secret values in the repository or shared CI.

### Phase 02 validation evidence (2026-12-26)

At candidate commit `4a55cf426b49e80cff996716cde785bc5dfb64eb`, [CI 51986888068](https://github.com/nexotiva/nexotarget/actions/runs/51986888068) recorded 127 product tests, 14 policy tests, frozen install, schema consistency, disposable PostgreSQL TLS/identity/no-write integration (including strict authentication), Git context integration and no known dependency vulnerabilities on the primary Ubuntu/Node 24 job. 4 of six compatibility jobs passed (validate (ubuntu-latest, 24); validate (windows-latest, 24); validate (ubuntu-latest, 26); validate (windows-latest, 26)). Remaining: validate (macos-latest, 24): queued; validate (macos-latest, 26): queued. [CodeQL 51986888073](https://github.com/nexotiva/nexotarget/actions/runs/51986888073) completed successfully on the same commit. The maintainer's authenticated dev CodeQL screenshot on 2026-12-26 showed 0 open and 1 closed alert (#1, medium, fixed rather than dismissed); the connector could not independently retrieve the private alert list.

On 2026-12-26, the maintainer provided the sanitized output of the live Neon disposable lab on Windows, using the integrated JavaScript driver without an external psql installation. Both provider metadata checks succeeded. The intended staging target returned ALLOW/POLICY_MATCH; the other disposable target, labeled fictional production, returned DENY/TARGET_MISMATCH. Both results reported protectionLevel=verification, enforcement=false, executionPermitted=false and operationExecuted=false. The helper ended with `Neon disposable lab: PASS. No operation executed.` This is operator-reported live evidence, not an independently rerun test or a protected-execution guarantee. Both disposable computes were subsequently confirmed idle via the Neon connector. No production data, credentials or operator machine paths are recorded.

Phase 03 development on dev is separately authorized below; do not merge before the remaining acceptance and integration gates are satisfied. No new CI run is needed for this documentation-only record.

## Phase 03 candidate (2026-12-26)

On 2026-12-26 the maintainer authorized development of Phase 03 on `dev` while the Phase 02 macOS compatibility jobs remain unavailable. CI 51986888068 passed the four Linux/Windows Node 24/26 jobs; the macOS jobs had no assigned runner or executed steps. The third attempt still showed macOS/24 cancelled and macOS/26 queued. This is an outstanding infrastructure validation gap, not a code failure or macOS support claim. The new development iteration uses the routine Ubuntu/24 CI and CodeQL; the pending historical run may be superseded by the dev push's normal concurrency policy. Full six-job evidence on the final technical tree is mandatory before main integration/release; no modification of the existing integration gate or paid resource use.

Phase 03 candidate implements independent Ed25519 approval of a canonical typed artifact, exact policy/principal/target/expiry binding, direct same-transaction metadata revalidation, production denial, a dedicated non-admin writer, atomic append-only approval ledger, narrowly scoped create-empty-table DDL in an isolated sandbox schema, and distinct committed/blocked/failed/indeterminate outcomes. A reference one-shot worker accepts only an untrusted request/artifact/signed approval envelope; trusted setup stays under a separate operator identity. Existing advisory Result v1, request schema, TLS/strict SCRAM and free-tier policy remain unchanged. Unit/negative and disposable PostgreSQL integration tests passed on the primary routine CI. Live Neon mutation remains untested and no cloud lab or production resource has been modified. See [Phase 03 specification](docs/phase-03-specification.md).

- [x] Execution specification, threat model and strict separate internal result contract.
- [x] Independent signed approval, canonical digests and preflight.
- [x] Single direct transaction, repeated metadata and policy checks, production and unsupported-operation denial.
- [x] Scoped DDL, durable replay ledger and reference operator worker.
- [x] Unit/negative, disposable integration and independent state-verification tests prepared.
- [x] Actual routine CI and independent disposable PostgreSQL integration passed.
- [ ] Final CodeQL security review (maintainer alert view).
- [ ] Final full platform matrix (macOS pending) and maintainer-approved integration.
- [ ] Separate live disposable Neon writer evidence before claiming protected Neon write support.

### Phase 03 functional validation evidence (2026-12-26)

On 2026-12-26, [routine CI 51991092875](https://github.com/nexotiva/nexotarget/actions/runs/51991092875) completed successfully at `1002e8e704766b7a001d1b1d76b7a93b42e2fb3e` on Ubuntu / Node 24. Primary job logs confirm 152 product tests (including 25 new cases), 14 policy tests, frozen installation, unchanged generated request/advisory-result schemas and no known dependency vulnerabilities. The isolated real PostgreSQL integration confirmed the Phase 02 resolver and TLS checks, wrong target and forged approval denial, exactly one commit with a separate worker participating in concurrent approval consumption, subsequent replay denial, duplicate-DDL failure handled without retry, and independent administrator verification of exactly one empty table and one durable approval record in staging, zero in the wrong destination, with both pre-existing sentinels unchanged. Disposable Git checks passed. The initial [CI 51990986451](https://github.com/nexotiva/nexotarget/actions/runs/51990986451) compiled successfully but had two failing legacy setup-error assertions; the sanitized messages were restored without weakening the tests, then the full routine job passed. [CodeQL 51991092881](https://github.com/nexotiva/nexotarget/actions/runs/51991092881) targets the same corrected revision. CodeQL completed successfully on the exact revision; private alert review remains maintainer-only and must be confirmed.

Historical Phase 02 macOS attempt 3 was superseded by the normal dev concurrency policy. Linux and Windows results remain historical evidence for Phase 02 only. Final six-job compatibility on the eventual integration tree, maintainer security review and approved integration remain required. No workflow or ruleset changed, no new package dependency, no paid service and no live Neon write. The automated protected PostgreSQL demonstration is accepted as functional evidence, not a production/Neon write guarantee.

### Phase 03 security finding #2 — remediation candidate

On 2026-12-26 the maintainer's authenticated CodeQL screenshot showed 1 open / 1 closed alert on dev. New alert #2, High, Potential file system race condition, was reported in examples/phase03-executor.mjs:27. The previous stat(path) then readFile(path) performed two pathname lookups. This could validate one file and read a replacement; the screenshot does not establish exploitation. Remediation: open the operator-owned file once and validate/read the same descriptor; use bounded positional reads (128 KiB + one byte), compare descriptor identity/version/size before and after reading, require valid UTF-8 JSON object, close in finally, reject POSIX final-component symlinks and group/other-writable or unexpected-owner files, and avoid blocking on POSIX FIFOs. Windows depends on operator-protected path and ACLs; no claim of equivalent symlink/ownership enforcement. Protect all parent directories, configuration, worker identity and credentials against untrusted writers; use immutable configuration per invocation. No suppression, dismissal, gate change or dependency change. Six regression cases cover valid config, invalid files/path/encoding, exact size limit, deterministic pathname replacement, growth during read, and POSIX symlink/write permission rejection. Fresh routine CI and CodeQL plus maintainer confirmation of alert closure are required.

Remediation validation (2026-12-26): [CI 51992258132](https://github.com/nexotiva/nexotarget/actions/runs/51992258132) passed at `04b2a0350fb158e10a1ad030bee1ed70a2312977` (Ubuntu/Node 24): 158 product tests, including all six new descriptor-bound config regressions, 14 policy tests, frozen dependency install, schema consistency, disposable PostgreSQL protected-executor/ledger and Git integration, independently unchanged wrong target, and no known dependency vulnerabilities reported. [CodeQL 51992258137](https://github.com/nexotiva/nexotarget/actions/runs/51992258137) analyzes that exact revision. CodeQL status at evidence capture: in_progress. Completion and maintainer confirmation of alert #2 closure are required. No new dependency, paid service, production connection, gate change or merge; final compatibility and live Neon writer validation remain pending.

On 2026-12-26 the maintainer supplied a dev CodeQL screenshot confirming alerts #1 and #2 closed as fixed and a new High alert #3 (Potential file system race condition, Test) at tests/executor-cases.mjs:49. CodeQL run 51992258137 completed successfully, but that is analysis completion, not a clean alert list. The reported test deliberately replaced the configuration pathname. To retain the regression without a pathname check/use sequence, prepare the original and replacement files exclusively via descriptors before opening the original; on POSIX perform a single atomic rename of the prepared replacement over the original, then verify the already-open descriptor still yields the original content. Mutate the growing-file fixture through its existing descriptor, create an independent oversized fixture, and set unsafe fixture permissions through a descriptor. No test removed, no query suppressed, no alert dismissed, no product executor changes. Windows still requires ACL protection; the rename regression exercises POSIX only. Fresh routine CI, CodeQL and maintainer-confirmed closure of #3 remain required.

Alert #3 remediation validation (2026-12-26): [CI 51994435675](https://github.com/nexotiva/nexotarget/actions/runs/51994435675) passed at `90d1361c5317f4be859485b46521b3456b072971` on Ubuntu/Node 24: all 158 product tests and 14 policy tests, frozen install, schema consistency, disposable PostgreSQL protected execution/ledger and Git integration, unchanged wrong target, and dependency audit (no known vulnerabilities reported). The six configuration regressions remain intact. [CodeQL 51994435581](https://github.com/nexotiva/nexotarget/actions/runs/51994435581) analyzes the same revision. CodeQL analysis is not yet confirmed complete; maintainer confirmation of alert #3 closure remains required. No production change, gate modification, new dependency, paid resource or merge.
