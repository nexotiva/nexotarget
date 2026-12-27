# Recognition and supply chain

Recognition describes the project's evidence and practices, not certification of Nexotiva as a company or production-readiness.

| Program | Current evidence |
| --- | --- |
| [OpenSSF Best Practices Passing](https://www.bestpractices.dev/en/projects/18723) | Award received 2026-12-26 and maintainer-confirmed |
| [OSPS Baseline Level 1](https://www.bestpractices.dev/projects/18723/baseline) | Authenticated session reported award under v2026.08.28; live badge authoritative; independent recheck unavailable |
| [OpenSSF Scorecard](https://scorecard.dev/) | [5.6/10](https://github.com/nexotiva/nexotarget/actions/runs/52048093022) on integrated main bc57e3b; previous 6.4/10 on a6e4969; [detailed review](scorecard-assessment.md) |
| [REUSE](https://reuse.software/) | [Official lint](https://github.com/nexotiva/nexotarget/actions/runs/52048805590) passed for 128/128 covered files at `7d3186f`; REUSE 3.3 compliance for that assessed tree, [official public REUSE badge](https://api.reuse.software/info/github.com/nexotiva/nexotarget) supplied by the maintainer and embedded in README; external live result not independently retrieved |
| [SLSA](https://slsa.dev/) | Planned provenance evidence; no released artifacts |
| CI / CodeQL | Final candidate matrix passed and CodeQL execution succeeded; official dev workflow badges added; current maintainer alert review tracked separately |

The Baseline form submission covered 24 Level 1 controls according to the authenticated session. The subsequent maintainer screenshot confirmed Passing but did not independently confirm Baseline. Do not substitute a reported-practices badge for an independent audit. The official [Baseline badge embedding guide](https://openssf.org/blog/2026/02/25/getting-an-openssf-baseline-badge-with-the-best-practices-badge-system/) explains usage.

## Evidence

- [Passing criteria](openssf-passing.md), [Baseline worksheet](openssf-baseline.md), [Scorecard assessment](scorecard-assessment.md).
- [Validation record](../validation/evidence.md), [secure development](secure-development.md), [release policy](../release-policy.md).
- [Static project and adoption badges](../getting-started/badges.md): not certification or dynamic verification.

## Next steps

Stage 05.1 is active on the integrated baseline (`bc57e3b`). The maintainer dispatched the pinned workflow; its actual result was 5.6/10 on bc57e3b, with a documented upstream false-positive checkout pattern. No new live Passing/Baseline award verification or published Scorecard API result is claimed. The [current OSPS Baseline version](https://baseline.openssf.org/versions/2026-08-28.html) is v2026.08.28; Level 2 targets code projects with at least two maintainers and recurring users. Evaluate REUSE, coverage, quality/security analysis and higher maturity against actual evidence in subsequent stages. Prepare release-conditioned licensing, SBOM, OIDC publishing, signed provenance, and genuine contributor/review practices before distribution. No new service or release authorized. Do not optimize scores at the expense of actual security or usefulness.

Full prior record: [immutable recognition evidence](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/docs/security/recognition.md). Current state: [PROJECT_STATUS.md](../../PROJECT_STATUS.md).

The next coverage candidate prepares a source-mapped native LCOV report with a complete tracked package inventory check. Codecov and SonarQube Cloud remain planned until a real, reviewed free public-project integration and measured service results exist. No external quality score or badge is asserted.

Second Phase 05 candidate generated a complete source-file inventory native LCOV report on [CI](https://github.com/nexotiva/nexotarget/actions/runs/52051357646). Codecov and SonarQube Cloud may consume LCOV after account enrollment, explicit reviewed authorization and actual service validation. The native line percentage is not a Silver statement-coverage claim. See [quality-service onboarding](quality-services.md).

Codecov: maintainer-confirmed free-plan installation restricted to nexotarget; pinned OIDC upload [prepared](quality-services.md) but not activated, and no service report or badge verified.

Codecov integration activation: PR #15 merged the validated coverage/isolation source. The separately reviewed pinned CI uploader is active on dev for its first validation and submission. No externally measured percentage or official badge claimed yet.

Codecov first upload: [CI 52054220532](https://github.com/nexotiva/nexotarget/actions/runs/52054220532) passed all six compatibility jobs and 253 primary registered checks/tests (236 shared, 2 coverage-specific, 15 governance). Native source coverage: 20/20 tracked modules, 98.32% lines (1348/1371), 88.67% branches (892/1006), 91.76% functions (167/182). The isolated publisher verified the same-run LCOV artifact and completed OIDC upload successfully; Codecov returned `codecov/patch: success` for [the exact dev commit](https://app.codecov.io/gh/nexotiva/nexotarget/commit/917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e). The previous native branch denominator was 1005; the actual current result has 1006 branches and is recorded without adjustment. At initial verification the dashboard/API was not independently accessible. Subsequent maintainer screenshot confirmed 90.61% for dev 917bbc2; the subsequent main publication and badge linkage are recorded below.

## Codecov dashboard confirmation and main integration

The maintainer supplied the Codecov dashboard screenshot on 2026-12-27: [dev commit 917bbc2](https://app.codecov.io/gh/nexotiva/nexotarget/commit/917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e), HEAD coverage 90.61%, CI Passed, one merged coverage report named nexotarget-source-coverage. The dashboard reports Missing Base Commit, consistent with first-report onboarding; patch and change percentages are unavailable. This is screenshot-confirmed service coverage, not an independently retrieved API result or a report for main. [Codecov's calculation](https://docs.codecov.com/docs/frequently-asked-questions) counts partially covered lines as misses; its percentage differs from native Node line coverage (98.32%). Neither is a statement-coverage claim. [PR #16](https://github.com/nexotiva/nexotarget/pull/16) integrated the validated CI configuration at 92cc765e56339c10fea7a87fe9cf68020884bba9, using the [mandatory gate](https://github.com/nexotiva/nexotarget/actions/runs/52056179722) and CI 52054220532; the gate required no new CodeQL run because scan-relevant content was unchanged. Both branches synchronized at integration. The subsequent main baseline publication is recorded below. No redundant full matrix or paid resource.

## Codecov main baseline and dynamic badge

The maintainer dispatched coverage-enabled CI on main at `92cc765e56339c10fea7a87fe9cf68020884bba9`. [CI 52056894259](https://github.com/nexotiva/nexotarget/actions/runs/52056894259) completed successfully: primary Ubuntu/24, 238 coverage-run tests/checks plus 15 governance tests, no failures or skips, frozen schema/lockfile, disposable PostgreSQL/Git integration with independent durable ledger verification, and dependency audit with no known vulnerabilities reported. Native LCOV includes 20/20 tracked TypeScript package modules, no unmapped compiled records, 98.32% lines (1348/1371), 89.02% branches (892/1002), 91.76% functions (167/182). The branch denominator differs from earlier runs and is recorded as emitted. [Publisher job](https://github.com/nexotiva/nexotarget/actions/runs/52056894259/job/160960914097) verified the uploader signature and submitted the validated same-run artifact 17954663240 via OIDC. Codecov returned `codecov/patch: success` for [the exact main commit](https://app.codecov.io/gh/nexotiva/nexotarget/commit/92cc765e56339c10fea7a87fe9cf68020884bba9). No full matrix was repeated; the prior six-job compatibility result remains valid for the unchanged product. The README now uses the official dynamic [main badge](https://codecov.io/gh/nexotiva/nexotarget/branch/main/graph/badge.svg). The public badge SVG and dashboard could not be retrieved independently in this session, so the displayed main percentage is not asserted. The earlier maintainer-confirmed dev result remains 90.61%; neither native line coverage nor Codecov coverage proves the Silver statement-coverage requirement. No paid resources or package release.

## SonarQube for OSS

SonarQube for OSS enrollment confirmed by the maintainer on 2026-12-27: free public-project plan, US region, organization nexotiva, project nexotiva_nexotarget, GitHub App scoped to this repository only. Automatic analysis disabled; repository SONAR_TOKEN updated, previous token revoked, new token expires 2027-01-25. Administrative report is maintainer-supplied, not independently authenticated in this session. Old Free organization and its scan history were removed during the authorized migration; the 30 reported findings are historical and not current OSS scan results.

The first CI-based scanner and Quality Gate are pending. No current security/reliability/maintainability rating or passing badge claimed. See [assessment](sonarqube-assessment.md) and [quality-service setup](quality-services.md).

First OSS analysis submitted successfully on dev, but Quality Gate failed. See [assessment and exact evidence](sonarqube-assessment.md). No current ratings or passing badge asserted.

Maintainer-supplied authenticated SonarQube audit: 66.67% New Code coverage against required 80%; A/A/A ratings, no active findings and 0% duplication reported. See [assessment](sonarqube-assessment.md). Passing gate, full analysis scope and main baseline remain unverified; no new badge yet.

## SonarQube Quality Gate milestone

[Official scanner](https://github.com/nexotiva/nexotarget/actions/runs/52070299246/job/161003537204) and SonarCloud Code Analysis check passed for dev f161768. [Dashboard](https://sonarqube.us/dashboard?id=nexotiva_nexotarget&branch=dev). This is verified branch-specific recognition, not a main badge, security certification or proof of zero vulnerabilities. Current service metrics and issue status require review; Protobuf diagnostic recurred. The Codecov publisher passed but [patch status](https://app.codecov.io/gh/nexotiva/nexotarget/commit/f1617681b63677f9aaa758284529830d9d69daf6) failed. See [assessment](sonarqube-assessment.md).

## Final dev validation — 2026-12-27

[ca8c86f CI](https://github.com/nexotiva/nexotarget/actions/runs/52079246335) passed 283 checks, all six compatibility jobs and 24/24 source inventory. [Codecov Patch](https://app.codecov.io/gh/nexotiva/nexotarget/commit/ca8c86fb2513b7e85a28c7a15057141487ab7e7c) and [SonarQube Quality Gate](https://github.com/nexotiva/nexotarget/actions/runs/52079246335/job/161032000936) passed; [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/52079246407) execution succeeded. Native coverage driver lines are 100%; the new Windows contract test uses a controlled injected executor on Linux, not a native Windows coverage measurement. Prior failed statuses are historical. See [complete evidence and limitations](../validation/evidence.md#codecov-patch-remediation-and-final-dev-validation). Main promotion authorized through the mandatory gate; main baseline, analyzer-integrity investigation and current service metrics remain separate. No badge, release or security certification claim beyond verified evidence.
