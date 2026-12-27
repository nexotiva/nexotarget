# Validation evidence

Updated 2026-12-26. This record separates verified CI results from maintainer-reported evidence and pending checks. It is not a certification or an independent security audit.

## Final Phase 04 technical tree

- Technical commit: [9e900f50b1ab5feed913abbf58025ffa9850564a](https://github.com/nexotiva/nexotarget/commit/9e900f50b1ab5feed913abbf58025ffa9850564a).
- [CI 52008256685](https://github.com/nexotiva/nexotarget/actions/runs/52008256685): completed successfully. 221 product tests in each of six Linux/macOS/Windows Node 24/26 jobs; primary Ubuntu/24 additionally passed 15 governance tests (236 total), frozen build, generated schemas and lockfile, disposable PostgreSQL/Git integration, actual Action refusal and dependency audit (no known vulnerabilities reported).
- [macOS/24](https://github.com/nexotiva/nexotarget/actions/runs/52008256685/job/160804286294) and [macOS/26](https://github.com/nexotiva/nexotarget/actions/runs/52008256685/job/160804285956): 9 test files and 221 tests passed each, after queue delay. Historical compatibility gap closed.
- Protected CLI refused wrong target and forged signature; two workers raced one signed approval with exactly one commit; reference worker refused replay. Independent disposable fixture administrator checks confirmed one approved staging table and one ledger entry, alternate target unchanged. No live cloud writes.
- [CodeQL 52008256703](https://github.com/nexotiva/nexotarget/actions/runs/52008256703): successful analysis on the same technical commit. Current alert-view review still pending; connector cannot retrieve private alert list. Prior clean reviews are not current alert evidence.
- Later Markdown-only commits record the same unchanged technical evidence. Final maintainer offline smoke remains pending. See [acceptance checklist](../phase-04-plan.md).

## Earlier milestones

| Scope | Verified / reported outcome | Evidence |
| --- | --- | --- |
| Phase 01 foundation | 6/6 compatibility jobs; 74 tests in primary CI | [CI 51892118343](https://github.com/nexotiva/nexotarget/actions/runs/51892118343), [completion](../phase-01-completion.md) |
| Phase 01.2 | Integration policy active; Passing confirmed; Baseline reported; initial Scorecard 6.4/10 on historical main | [recognition](../security/recognition.md), [Scorecard](../security/scorecard-assessment.md) |
| Phase 02 | Read-only disposable PostgreSQL/Neon and Git evidence; historical macOS gap superseded | [specification](../phase-02-specification.md) |
| Phase 03 | 178 tests; independent live disposable Neon acceptance and administrator reconciliation; maintainer confirmed zero open alerts for that revision | [CI 51998253002](https://github.com/nexotiva/nexotarget/actions/runs/51998253002), [CodeQL 51998252976](https://github.com/nexotiva/nexotarget/actions/runs/51998252976), [specification](../phase-03-specification.md) |
| 04.1 | 196 tests; Windows offline Doctor/demo, maintainer clean review | [CI 52000397819](https://github.com/nexotiva/nexotarget/actions/runs/52000397819), [CodeQL 52000397811](https://github.com/nexotiva/nexotarget/actions/runs/52000397811) |
| 04.2 | 210 tests; actual Action refusal and disposable verification, maintainer clean review | [CI 52002048993](https://github.com/nexotiva/nexotarget/actions/runs/52002048993), [CodeQL 52002049104](https://github.com/nexotiva/nexotarget/actions/runs/52002049104) |
| 04.3 | 224 tests; loopback PostgreSQL; Windows VS Code native failure block and active UNTRUSTED_TOOL, maintainer clean review | [CI 52003200383](https://github.com/nexotiva/nexotarget/actions/runs/52003200383), [CodeQL 52003200452](https://github.com/nexotiva/nexotarget/actions/runs/52003200452) |

Phase 04.3 smoke initially failed to load the hook; isolated workspace-local settings and reload corrected it. Terminal-client runtime and live external MCP adapter are not accepted. Phase 03 Neon lab is completed and must not be rerun/reset. No production claims.

## Preserved full chronology

The following immutable pre-cleanup snapshots retain every detailed decision, prior failure, remediation, acceptance record and link. They are historical evidence; their intermediate pending statements do not supersede the current status.

- [README.md](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/README.md)
- [PROJECT_STATUS.md](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/PROJECT_STATUS.md)
- [ROADMAP.md](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/ROADMAP.md)
- [DECISIONS.md](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/DECISIONS.md)
- [CHANGELOG.md](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/CHANGELOG.md)
- [AGENTS.md](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/AGENTS.md)
- [docs/phase-04-plan.md](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/docs/phase-04-plan.md)

See also the phase specifications and security worksheets linked above; no evidence is deleted from Git history.

## Source integration decision

On 2026-12-26, after the final compatibility and CodeQL workflow evidence was verified and the missing manual evidence disclosed, the maintainer expressly requested synchronization of main. The exact technical tree must remain unchanged and the required integration gate must pass. [PR #12](https://github.com/nexotiva/nexotarget/pull/12) is the integration record. Final manual smoke and current CodeQL alert-view review remain unreported and must be recorded for formal acceptance and before alpha publication.

## Phase 05 first hardening batch

Technical revision [7d3186f](https://github.com/nexotiva/nexotarget/commit/7d3186f91c7dc3c8ffb21295bade199121f31e51). Only tests, license metadata, CI/tooling and documentation changed; product sources and lockfile unchanged. On 2026-12-27 UTC, [CI 52048805507](https://github.com/nexotiva/nexotarget/actions/runs/52048805507) passed 225 product and 15 governance tests, including the four seeded mutation groups (736 generated inputs). Native coverage reported 84.90% lines, 87.00% branches and 83.33% functions on 17 compiled package files; see [scope and missing files](../security/adversarial-testing.md). Primary frozen build, schema/lockfile consistency, actual protected worker concurrency/replay and wrong-target denial, disposable PostgreSQL/Git integration, Action refusal and dependency audit passed. [CodeQL 52048805538](https://github.com/nexotiva/nexotarget/actions/runs/52048805538) executed successfully with job-scoped write permission; alert-view review remains pending. [REUSE 52048805590](https://github.com/nexotiva/nexotarget/actions/runs/52048805590) verified 128/128 covered files and no missing/invalid licensing information under REUSE 3.3. This is revision-specific lint evidence, not external registration or a dependency license audit. No full matrix rerun, production cloud writes or release. Dev-to-main integration is separate.

## Phase 05 second hardening batch

Technical revision [5a0dfcc](https://github.com/nexotiva/nexotarget/commit/5a0dfcc06cd354c9fe6cc680883ff3ba3481a955). [CI 52051357646](https://github.com/nexotiva/nexotarget/actions/runs/52051357646) primary Ubuntu/24 passed 236 shared product tests, 2 coverage-specific schema/disposable integration checks and 15 governance tests (253 total registered passing checks/tests); no failures/skips in the native suites. The real supervisor test confirmed suppression of Node's automatic coverage-directory propagation; real TLS and protected executor replay/ledger checks still passed. Dependency audit reported no known vulnerabilities. [CodeQL 52051357701](https://github.com/nexotiva/nexotarget/actions/runs/52051357701) completed successfully; current alerts remain separate. Native LCOV validated all 20 tracked package TypeScript modules, zero unmapped compiled records, 1348/1371 lines, 892/1005 branches and 167/182 functions. See [coverage scope](../security/adversarial-testing.md). All six Linux/macOS/Windows Node 24/26 jobs passed in attempt 2, including the isolated macOS/24 retry. No external uploads, release, extra account or paid resource. The prior REUSE lint applies to its assessed tree; new files use existing annotations and the next release requires a fresh check.

Second candidate compatibility follow-up: [CI 52051357646](https://github.com/nexotiva/nexotarget/actions/runs/52051357646) attempt 1 completed with five successful compatibility jobs including macOS/26; macOS/24 was cancelled. Its isolated retry (attempt 2, job 160949229973) completed successfully, retaining the five passed jobs. The final [macOS/24 job](https://github.com/nexotiva/nexotarget/actions/runs/52051357646/job/160949229973) passed all 236 shared tests across nine test files. The complete CI run concluded success. Codecov setup was prepared without moving the active technical branch or uploading reports.

[PR #15](https://github.com/nexotiva/nexotarget/pull/15) merged the second Phase 05 candidate at [d1a9488](https://github.com/nexotiva/nexotarget/commit/d1a94888b0bc110a57dd49520867c55bc57ba1a8). The required [integration gate](https://github.com/nexotiva/nexotarget/actions/runs/52054078878) explicitly reused CI 52051357646 and CodeQL 52051357701. Both branches were synchronized with identical contents before the Codecov workflow candidate. No repeated successful job for the source merge. The additive Codecov CI configuration now requires its own validation; previous coverage metrics remain revision-specific.

## Codecov publication validation

Revision `917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e`. [CI 52054220532](https://github.com/nexotiva/nexotarget/actions/runs/52054220532) passed all six compatibility jobs and 253 primary registered checks/tests (236 shared, 2 coverage-specific, 15 governance). Native source coverage: 20/20 tracked modules, 98.32% lines (1348/1371), 88.67% branches (892/1006), 91.76% functions (167/182). The isolated publisher verified the same-run LCOV artifact and completed OIDC upload successfully; Codecov returned `codecov/patch: success` for [the exact dev commit](https://app.codecov.io/gh/nexotiva/nexotarget/commit/917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e). The previous native branch denominator was 1005; the actual current result has 1006 branches and is recorded without adjustment. At initial verification the dashboard/API was not independently accessible. Subsequent maintainer screenshot confirmed 90.61% for dev 917bbc2; the subsequent main publication and badge linkage are recorded below.
No product source, dependencies, lockfile or CodeQL-relevant files changed since PR #15; its existing CodeQL evidence remains applicable. This is not a Silver statement-coverage measurement or release approval.

## Codecov dashboard confirmation and main integration

The maintainer supplied the Codecov dashboard screenshot on 2026-12-27: [dev commit 917bbc2](https://app.codecov.io/gh/nexotiva/nexotarget/commit/917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e), HEAD coverage 90.61%, CI Passed, one merged coverage report named nexotarget-source-coverage. The dashboard reports Missing Base Commit, consistent with first-report onboarding; patch and change percentages are unavailable. This is screenshot-confirmed service coverage, not an independently retrieved API result or a report for main. [Codecov's calculation](https://docs.codecov.com/docs/frequently-asked-questions) counts partially covered lines as misses; its percentage differs from native Node line coverage (98.32%). Neither is a statement-coverage claim. [PR #16](https://github.com/nexotiva/nexotarget/pull/16) integrated the validated CI configuration at 92cc765e56339c10fea7a87fe9cf68020884bba9, using the [mandatory gate](https://github.com/nexotiva/nexotarget/actions/runs/52056179722) and CI 52054220532; the gate required no new CodeQL run because scan-relevant content was unchanged. Both branches synchronized at integration. The subsequent main baseline publication is recorded below. No redundant full matrix or paid resource.

## Codecov main baseline and dynamic badge

The maintainer dispatched coverage-enabled CI on main at `92cc765e56339c10fea7a87fe9cf68020884bba9`. [CI 52056894259](https://github.com/nexotiva/nexotarget/actions/runs/52056894259) completed successfully: primary Ubuntu/24, 238 coverage-run tests/checks plus 15 governance tests, no failures or skips, frozen schema/lockfile, disposable PostgreSQL/Git integration with independent durable ledger verification, and dependency audit with no known vulnerabilities reported. Native LCOV includes 20/20 tracked TypeScript package modules, no unmapped compiled records, 98.32% lines (1348/1371), 89.02% branches (892/1002), 91.76% functions (167/182). The branch denominator differs from earlier runs and is recorded as emitted. [Publisher job](https://github.com/nexotiva/nexotarget/actions/runs/52056894259/job/160960914097) verified the uploader signature and submitted the validated same-run artifact 17954663240 via OIDC. Codecov returned `codecov/patch: success` for [the exact main commit](https://app.codecov.io/gh/nexotiva/nexotarget/commit/92cc765e56339c10fea7a87fe9cf68020884bba9). No full matrix was repeated; the prior six-job compatibility result remains valid for the unchanged product. The README now uses the official dynamic [main badge](https://codecov.io/gh/nexotiva/nexotarget/branch/main/graph/badge.svg). The public badge SVG and dashboard could not be retrieved independently in this session, so the displayed main percentage is not asserted. The earlier maintainer-confirmed dev result remains 90.61%; neither native line coverage nor Codecov coverage proves the Silver statement-coverage requirement. No paid resources or package release.

## SonarQube OSS integration candidate

SonarQube for OSS enrollment confirmed by the maintainer on 2026-12-27: free public-project plan, US region, organization nexotiva, project nexotiva_nexotarget, GitHub App scoped to this repository only. Automatic analysis disabled; repository SONAR_TOKEN updated, previous token revoked, new token expires 2027-01-25. Administrative report is maintainer-supplied, not independently authenticated in this session. Old Free organization and its scan history were removed during the authorized migration; the 30 reported findings are historical and not current OSS scan results.

PR #17 (Codecov badge) merged at `0c4f5b477a3c4cee46f207eca8c2d361fbea0bf2`; mandatory integration check passed and branches synchronized before this batch. SonarQube scanner and focused key/trailer regressions require a new full CI matrix and CodeQL. The prior report belongs to the removed Free organization, not the new OSS analysis. Record exact run outcomes before accepting candidate.
