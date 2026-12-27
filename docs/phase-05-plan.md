# Phase 05 — Recognition, distribution and adoption

Status: implementation authorized; 05.1 assessment recorded and first 05.2–05.4 hardening batch passed all three automated workflows on dev. Remaining coverage, maturity, distribution and adoption work is tracked below. The maintainer's source integration and Phase 05 decisions are recorded in project history. Publication remains separately gated.

## Objective

Turn the validated pre-alpha source candidate into an installable, inspectable and useful alpha for external developers. Build recognition from verifiable engineering practices and real adoption, not badge counts. Keep the existing advisory/protected trust boundaries intact.

## Entry and baseline

The Phase 04 technical candidate passed 236 primary CI tests (221 product and 15 governance), six compatibility jobs across Linux/macOS/Windows and Node 24/26, disposable integration tests, CodeQL execution and the dependency audit. See [validation evidence](validation/evidence.md). The maintainer considers the MVP ready to advance. The maintainer subsequently expressly requested main synchronization on 2026-12-26. These decisions authorize preparation and validated source integration, not a report of the pending offline smoke or current alert-view results.

[Phase 04 acceptance](phase-04-plan.md) retains its outstanding manual evidence for formal acceptance and alpha readiness. [PR #12](https://github.com/nexotiva/nexotarget/pull/12) merged under the unchanged mandatory GitHub gate. Both branches started Phase 05 at `bc57e3b5bd24b10edb442136a8a07a0650e66a46`. Subsequent 05.1 documentation changes do not change the validated technical fingerprint.

| Existing recognition | Evidence at entry |
| --- | --- |
| OpenSSF Best Practices | Passing awarded and maintainer-confirmed |
| OSPS Baseline | Level 1 award reported by authenticated session; independent live confirmation outstanding |
| OpenSSF Scorecard | At entry: 6.4/10 on earlier main; post-integration result: 5.6/10 on `bc57e3b` |
| CI / CodeQL | Successful final candidate workflow runs; current alert review pending |
| Project / adoption badges | Static informational SVGs already implemented |
| Public package / alpha | Not published |

## Workstreams and acceptance

| Stage | Deliverables | Acceptance evidence |
| --- | --- | --- |
| 05.1 — Public evidence | Verify live recognition, assess integrated main with the existing Scorecard workflow, review findings and add truthful CI/CodeQL status links or badges | Exact revision and official assessment links; no stale score represented as current; no duplicate successful CI |
| 05.2 — Licensing and distribution readiness | Evaluate REUSE, inventory licenses and notices, review package namespace/trademark and project metadata | Reproducible license checks; verified namespace/rights before publication; no unsupported compliance badge |
| 05.3 — Coverage and quality | Measure coverage across actual runtime modules, identify untested security branches, add focused regressions; evaluate free Codecov/SonarQube alternatives only where useful | Defined coverage denominator, recorded baseline and change-specific results; meaningful tests rather than metric optimization |
| 05.4 — Security and recognition maturity | Review current official Silver and OSPS Level 2 criteria, risk-based fuzzing, dependency and governance evidence, pilot onboarding | Criterion-by-criterion evidence and explicit gaps; actual independent review/contributors where required, no fabricated attestations |
| 05.5 — Verifiable release | Plan and test packaging, SBOM, integrity and OIDC provenance, SLSA evidence and reproducible dry run; design an evidence-bound preflight result badge | Reviewed candidate and artifacts; verified provenance where supported; immutable references; no claim beyond demonstrated level |
| 05.6 — External alpha and feedback | Safe offline onboarding and external pilots, release notes, support/security reporting and launch communication | Explicit release authorization, all release gates passed, published artifacts verified after publication, actual feedback distinguished from planned outreach |

Workstreams 05.1–05.4 can inform one another. Start with the existing baseline and high-value improvements; do not delay a useful alpha solely for badges that depend on community maturity. Distribution still requires all applicable safety and release gates.

## Evidence and badge discipline

- Use official current criteria when implementing a recognition assessment; distinguish project-reported practices, workflow status, third-party assessment and cryptographic provenance.
- A successful CodeQL workflow is not a zero-alert claim. A high coverage percentage does not certify correctness. An adoption badge is not a protection guarantee.
- The static adoption badge already documents its limited meaning. A future dynamic preflight result badge must bind a real advisory outcome to a reviewed revision, defined scope and evidence freshness; missing, stale or unverifiable results must not appear as passing. Do not expose sensitive target identity or credentials.
- Assess Scorecard on the public default branch after integration; reuse the existing pinned workflow if it still meets requirements. Record point-in-time results and actual remediation, not a target score as an achievement.
- Preserve all historical validation links and update [recognition](security/recognition.md), [status](../PROJECT_STATUS.md), [README](../README.md), [roadmap](../ROADMAP.md) and [changelog](../CHANGELOG.md) as applicable.

## Cost, trust and release gates

Use only dev and main upstream, with reviewed integration PRs. Maintain free-tier-only operation and no new paid subscription or resource. Verify quotas, permissions and terms before connecting a third-party service; obtain explicit approval before account/organization enrollment or external publication. Reuse successful CI for the exact technical tree, batch coherent changes, run focused tests for technical changes and reserve the full matrix for milestones and relevant compatibility changes.

Use synthetic and independently enrolled disposable resources. Do not reset or repeat the completed Neon lab, test production/customer infrastructure, provide agent-visible writer credentials, add automatic signing or retries of uncertain writes, or expand the executor into generic SQL or shell execution. No external pilot may imply production readiness. Phase 06 integrations remain separate.

Before alpha publication, record namespace and trademark clearance, actual supported package surfaces, frozen build and install checks, relevant full compatibility, reviewed security findings, licensing and notices, artifact and SBOM verification, provenance, immutable tag, accurate release notes, and explicit maintainer release authorization. See [release policy](release-policy.md). No automatic publication or public release is authorized by this plan.

## Definition of done

A developer outside Nexotiva can understand the problem, evaluate an offline example, install a reviewed alpha, inspect the actual trust boundaries, reproduce relevant evidence, and report problems through a documented channel. Recognition claims, package status and adoption evidence are current and verifiable. A release is not a production-readiness claim.

## 05.1 execution status

- [x] Verify the integrated baseline and the completed CI and CodeQL workflows.
- [x] Add official GitHub workflow indicators for dev, with scope and limitations.
- [x] Review official Scorecard publication requirements and current Baseline version; preserve historical award evidence.
- [ ] Independently reconfirm live Passing / Baseline project record (public endpoint inaccessible in the current review).
- [x] Maintainer dispatched the existing pinned Scorecard snapshot on main; [result](https://github.com/nexotiva/nexotarget/actions/runs/52048093022) and all 18 check scores recorded for `bc57e3b`.
- [x] Review the assessment against actual workflows and the exact pinned scanner source. Preserve trusted-base checkout and document the upstream false-positive pattern; prioritize least-privilege CodeQL scope, focused fuzzing, and release evidence without weakening gates.
- [ ] Evaluate official public Scorecard badge publication separately; do not display a fabricated score or grant new permissions just to obtain a badge. Reassess only after material changes or a reviewed scanner update.

See the [assessment procedure](security/scorecard-assessment.md) and [recognition inventory](security/recognition.md). Do not repeat an already successful compatibility matrix. Record the two outstanding Phase 04 manual evidence items before formal acceptance and any alpha release.

## 05.2–05.4 first consolidated technical batch

- Implemented REUSE 3.3-compatible first-party metadata and retained Apache-2.0/NOTICE; added official FSFE lint using a version/digest-pinned image, isolated read-only, with no registry credentials. [Licensing](security/licensing.md). No compliance or public badge claim before the actual result.
- Narrowed CodeQL security-events write scope to its analysis job; the upload remains enabled. Trusted integration and DCO workflows are unchanged.
- Added four seeded, dependency-free property/mutation test groups (736 generated inputs) covering malformed requests, valid-shaped identity/scope/time mismatches, malformed protected envelopes/UTF-8 and contradictory worker replies. Shared Vitest/Node registrars preserve existing tests. [Adversarial testing](security/adversarial-testing.md).
- Run one primary native coverage CI with the existing marker, CodeQL and the official lint job. Measure the actual denominator and retain missing/unexecuted entrypoints as gaps. No product/runtime or lockfile change and no duplicate full matrix for this batch. Actual evidence: CI 52048805507 passed 240 tests, CodeQL 52048805538 completed successfully, and REUSE 52048805590 passed 128/128 covered files. Integrate only through the required check after review.
- Open: namespace/trademark and artifact-distribution review, complete coverage gap remediation, current CodeQL alert review, independent maintainers/pilots, Silver/Baseline evidence and official published badges. No new account, production resource, package or release authorized.

## Verified hardening results and remaining priorities

| Item | Evidence / next gate |
| --- | --- |
| REUSE 3.3 | [Official lint](https://github.com/nexotiva/nexotarget/actions/runs/52048805590) passed on `7d3186f91c7dc3c8ffb21295bade199121f31e51`: 128/128 covered files have license and copyright metadata; no missing/invalid licenses. Integrated in [PR #13](https://github.com/nexotiva/nexotarget/pull/13); official public REUSE badge supplied by maintainer and linked in README. External live status has not been independently retrieved; release dependency notices remain separate. |
| Adversarial tests | [Primary CI](https://github.com/nexotiva/nexotarget/actions/runs/52048805507) passed 225 product + 15 governance tests; all four new groups passed (736 inputs). |
| Coverage | 84.90% lines, 87.00% branches, 83.33% functions of 17 reported compiled modules. Prioritize native ports, Git context, executor, worker/CLI entrypoints and a complete statement denominator. [Coverage details](security/adversarial-testing.md). |
| Least privilege | [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/52048805538) passed with job-scoped security-events write. Current alert-view review remains outstanding; do not infer zero alerts. |
| Supply chain | Frozen lockfile, schema consistency and disposable integration preserved; dependency audit reported no known vulnerabilities. No package publication. |

### Recognition readiness review (not an award submission)

[Silver criteria](https://www.bestpractices.dev/en/criteria/1?details=true) require more than passing tests. Current evidence supports contribution policy, DCO design, public roadmap, architecture, quickstart, issue tracker, vulnerability reporting, dependency inventory and monitoring, and reproducible regression testing practices. Remaining high-priority evidence includes actual access continuity within the required period, documented and enforced coding standards, at least 80% **statement** coverage over an appropriate full denominator, a fixed-bug/regression evidence inventory, reproducible build evidence, installation and release signing. A line percentage on a partial denominator is not the statement criterion. No unsupported N/A or compliance assertion.

[OSPS Baseline v2026.08.28](https://baseline.openssf.org/versions/2026-08-28.html#level-2) Level 2 is intended for projects with multiple maintainers and recurring users. Current read-only workflow defaults, lockfile/standard package tooling, build instructions, contribution requirements, mandatory main check and private disclosure policy are relevant evidence. Review administrative settings and actual member/access list, demonstrate legal attestations for contributions (including maintainer commits), confirm release-conditioned unique version, signed assets and change records, document dependency selection and review actual release interfaces and security assessment. Establish real independent maintainers/users and public vulnerability disclosure records where applicable. The sole maintainer remains responsible for actual access and continuity; [governance](../GOVERNANCE.md) describes the roles and the unimplemented succession plan. No Silver or Level 2 badge claimed.

### Next technical priorities

Use actual coverage gaps to select regressions and decide how to measure complete source statement coverage without hiding unexecuted files or running equivalent suites twice. No changes to runtime behavior are needed solely for the Scorecard metric. Preserve the protected trust model and retain the existing integration tests. Review package namespace/trademark and the first offline pack/install dry run before any distribution; no new accounts or publication without authorization.

## Second 05.3–05.4 technical batch

- Expand the shared regression suite for real Git context, native metadata and CA handling, credential-reader failures and actual CLI entrypoint refusals.
- Harden the protected subprocess against Node automatic NODE_V8_COVERAGE forwarding; regression uses a synthetic forged approval and no database connection.
- Generate source-mapped native LCOV, require the complete tracked package source inventory, distinguish compiled records and preserve actual per-file evidence. No statement-coverage claim.
- Run a single full compatibility matrix because the build and CI configuration changed, with native coverage in the primary job instead of duplicate Vitest. Preserve existing disposable integration and governance checks; collect the actual results.
- After review, evaluate free public-repository Codecov and SonarQube Cloud enrollment and pin any integration workflow. Do not publish badges before verified service results, upload credentials or use a paid plan. Keep external upload separate from the required local validation.

Status: primary CI and CodeQL execution passed. Native source coverage includes all 20 tracked modules (98.32% lines / 88.76% branches / 91.76% functions); all six Linux, Windows and macOS jobs passed in attempt 2. See [actual coverage record](security/adversarial-testing.md) and [CI](https://github.com/nexotiva/nexotarget/actions/runs/52051357646). No release or additional account authorization.

### Codecov onboarding update
Maintainer confirmed the free plan and scoped GitHub App enrollment. A pinned, isolated OIDC upload workflow originally prepared at 0d693c29225b6ea8ca5f0df807b40240bada4451 is now activated on dev, with a same-run LCOV artifact and publication only on trusted public dev/main contexts. See [implementation details](security/quality-services.md). CI attempt 2 retained five successful jobs and retried only the cancelled macOS/24 job; it passed. The maintainer authorized proceeding with source integration and the free Codecov configuration. The existing evidence was preserved and PR #15 merged under the mandatory gate; the CI change is now a separate validation candidate. The maintainer authorized the limited public LCOV upload using OIDC; no paid plan, permanent token, unverified badge, release or new SonarQube Cloud account is authorized.

### Codecov validation completed

[CI 52054220532](https://github.com/nexotiva/nexotarget/actions/runs/52054220532) passed all six compatibility jobs and 253 primary registered checks/tests (236 shared, 2 coverage-specific, 15 governance). Native source coverage: 20/20 tracked modules, 98.32% lines (1348/1371), 88.67% branches (892/1006), 91.76% functions (167/182). The isolated publisher verified the same-run LCOV artifact and completed OIDC upload successfully; Codecov returned `codecov/patch: success` for [the exact dev commit](https://app.codecov.io/gh/nexotiva/nexotarget/commit/917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e). The previous native branch denominator was 1005; the actual current result has 1006 branches and is recorded without adjustment. At initial verification the dashboard/API was not independently accessible. Subsequent maintainer screenshot confirmed 90.61% for dev 917bbc2; the subsequent main publication and badge linkage are recorded below.
The new workflow is the only technical change since PR #15; preserve the mandatory main integration gate and do not repeat compatibility or CodeQL solely for documentation. After integration, publish a main-specific report if needed by dispatching the existing CI with coverage enabled and compatibility disabled; do not misattribute the dev report to main.

## Codecov dashboard confirmation and main integration

The maintainer supplied the Codecov dashboard screenshot on 2026-12-27: [dev commit 917bbc2](https://app.codecov.io/gh/nexotiva/nexotarget/commit/917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e), HEAD coverage 90.61%, CI Passed, one merged coverage report named nexotarget-source-coverage. The dashboard reports Missing Base Commit, consistent with first-report onboarding; patch and change percentages are unavailable. This is screenshot-confirmed service coverage, not an independently retrieved API result or a report for main. [Codecov's calculation](https://docs.codecov.com/docs/frequently-asked-questions) counts partially covered lines as misses; its percentage differs from native Node line coverage (98.32%). Neither is a statement-coverage claim. [PR #16](https://github.com/nexotiva/nexotarget/pull/16) integrated the validated CI configuration at 92cc765e56339c10fea7a87fe9cf68020884bba9, using the [mandatory gate](https://github.com/nexotiva/nexotarget/actions/runs/52056179722) and CI 52054220532; the gate required no new CodeQL run because scan-relevant content was unchanged. Both branches synchronized at integration. The subsequent main baseline publication is recorded below. No redundant full matrix or paid resource.

## Codecov main baseline and dynamic badge

The maintainer dispatched coverage-enabled CI on main at `92cc765e56339c10fea7a87fe9cf68020884bba9`. [CI 52056894259](https://github.com/nexotiva/nexotarget/actions/runs/52056894259) completed successfully: primary Ubuntu/24, 238 coverage-run tests/checks plus 15 governance tests, no failures or skips, frozen schema/lockfile, disposable PostgreSQL/Git integration with independent durable ledger verification, and dependency audit with no known vulnerabilities reported. Native LCOV includes 20/20 tracked TypeScript package modules, no unmapped compiled records, 98.32% lines (1348/1371), 89.02% branches (892/1002), 91.76% functions (167/182). The branch denominator differs from earlier runs and is recorded as emitted. [Publisher job](https://github.com/nexotiva/nexotarget/actions/runs/52056894259/job/160960914097) verified the uploader signature and submitted the validated same-run artifact 17954663240 via OIDC. Codecov returned `codecov/patch: success` for [the exact main commit](https://app.codecov.io/gh/nexotiva/nexotarget/commit/92cc765e56339c10fea7a87fe9cf68020884bba9). No full matrix was repeated; the prior six-job compatibility result remains valid for the unchanged product. The README now uses the official dynamic [main badge](https://codecov.io/gh/nexotiva/nexotarget/branch/main/graph/badge.svg). The public badge SVG and dashboard could not be retrieved independently in this session, so the displayed main percentage is not asserted. The earlier maintainer-confirmed dev result remains 90.61%; neither native line coverage nor Codecov coverage proves the Silver statement-coverage requirement. No paid resources or package release.

## SonarQube OSS onboarding and initial remediation

SonarQube for OSS enrollment confirmed by the maintainer on 2026-12-27: free public-project plan, US region, organization nexotiva, project nexotiva_nexotarget, GitHub App scoped to this repository only. Automatic analysis disabled; repository SONAR_TOKEN updated, previous token revoked, new token expires 2027-01-25. Administrative report is maintainer-supplied, not independently authenticated in this session. Old Free organization and its scan history were removed during the authorized migration; the 30 reported findings are historical and not current OSS scan results.

The separate SonarQube analysis job in the existing CI depends on successful validation and consumes the same digest-verified source LCOV artifact as Codecov. It runs only for trusted upstream dev coverage pushes or coverage-enabled manual dispatch on main/dev of the public repository. Pin official SonarSource scan action v9.0.0 to df8fcbf68e4d0aa897a60b23717c13dec6bfe079 and scanner CLI 8.5.0.16571, preserving signature verification. Use SONAR_REGION=us; pass the token only to the scanner step. Full Git history; frozen dependency install without lifecycle scripts for TypeScript resolution, no duplicate build/test. Analyze the repository source tree including workflows, scripts and examples, classify tests/** as test code without excluding them from analysis, and import coverage/lcov.info. No rule suppression, custom exclusions, gate relaxation or credentials in logs. Wait for Sonar way Quality Gate, record failures separately from the mandatory local gate during onboarding. Do not confuse successful job conclusion with passing scanner/quality gate. No secret-bearing scan for external PRs or forks; OSS branch/PR entitlement is broader than the currently configured trusted branch workflow. First analysis may require a main baseline; if so integrate only after mandatory local checks and maintainer authorization, then dispatch coverage once on main. No external badge until verified results.

Targeted changes in this batch: exact key membership for hook/config/registration/example envelope, three shared regressions, line-oriented final DCO trailer validation and one governance regression, Number.NaN test idiom. All other historical findings remain subject to fresh analysis and review; [triage record](security/sonarqube-assessment.md). One full matrix is required because CI changed, plus CodeQL because product/governance code changed. Native coverage replaces the equivalent primary suite once; no duplicate database integration. Local CI, CodeQL and Codecov validation passed; SonarQube report uploaded but Quality Gate failed. Review current analysis details before main integration.
