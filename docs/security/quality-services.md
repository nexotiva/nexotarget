# Coverage and quality service onboarding

The project uses only free resources. The public repository has a local native source-mapped LCOV producer; [coverage evidence](adversarial-testing.md) explains its scope. Codecov enrollment was confirmed by the maintainer (free plan and GitHub App scoped to nexotiva/nexotarget). The upload workflow is activated on dev following integration of the second coverage/isolation batch. CI validation and first OIDC submission passed; the Codecov patch status succeeded. The maintainer dashboard confirms 90.61% for dev; PR #16 merged. Main baseline remains pending. SonarQube Cloud enrollment is separate.

## Codecov

Official references: [open source](https://about.codecov.io/for/open-source/), [pricing](https://about.codecov.io/pricing/), [GitHub app](https://github.com/marketplace/codecov).

- Maintainer confirmed installation and free-plan enrollment in the conversation; screenshots showed the GitHub App with only nexotiva/nexotarget selected and the Codecov onboarding screen. No paid or trial plan authorized.
- After confirming the account and supported authentication, review and pin the official uploader. Prefer supported OIDC with job-scoped minimum permissions if applicable; otherwise store a repository-scoped upload token in GitHub Actions secrets, not in chat, code or logs.
- Upload only coverage/lcov.info from a successful trusted coverage job and bind the report to the exact assessed commit. Do not upload native raw coverage JSON, operator configuration, credentials, artifacts or unrelated files. Do not rerun the same suite in a separate coverage job.
- Verify the actual published report, file inventory and measured percentage before embedding the official badge. Avoid blocking integration solely on a new unverified external status; review any policy change separately.

## SonarQube Cloud

Official references: [plans](https://docs.sonarsource.com/sonarqube-cloud/administering-sonarcloud/managing-subscription/subscription-plans), [JS/TS LCOV](https://docs.sonarsource.com/sonarqube-cloud/analyzing-source-code/test-coverage/javascript-typescript-test-coverage).

- Import only nexotiva/nexotarget as a public project using an eligible free plan; confirm the actual account entitlement and no billing. Do not enroll unrelated private repositories.
- Record the assigned organization and project keys. Use CI-based analysis with automatic analysis disabled for this coverage integration. Configure sonar.javascript.lcov.reportPaths=coverage/lcov.info and the actual source/test scope. Review exclusions rather than removing security-critical code from analysis.
- Pin the official scanner action; use a project-scoped token in GitHub Actions secrets, never share its value. Reuse the validated coverage invocation, do not duplicate unit or disposable integration suites. Run on trusted source only.
- Verify analysis scope and results before claiming a Quality Gate or displaying badges. Review confirmed reliability/security issues and hotspots; no blanket dismissals or score-driven unsafe changes.

## Remaining quality gates

The full matrix, current CodeQL alert review, exact revision matching and mandatory main integration gate remain independent. Native line coverage does not establish the OpenSSF Silver statement-coverage requirement; a reviewed source statement coverage measurement and independent governance evidence are still needed. No package release is authorized by service enrollment.

## Codecov implementation — integrated

The reviewed additive CI configuration is available in [prepared commit 0d693c2](https://github.com/nexotiva/nexotarget/commit/0d693c29225b6ea8ca5f0df807b40240bada4451) (parent 172f0d8; no branch created or updated to this technical commit). It changes only the CI workflow. The additive workflow was rechecked and applied unchanged to the integrated baseline after PR #15.

- Save the validated source-only LCOV as a same-run GitHub artifact, scoped by assessed commit, for three days. Do not upload native raw data.
- A separate publication job depends on successful validation, checks out the exact assessed commit without persistent credentials, and downloads the named artifact with digest checking. It alone has job-scoped OIDC permission; no permanent secret, private-repository upload, or fork/PR publication.
- Official pinned Codecov Action v7.2.0 (84b928902c8a96b3233d9019a0c1384c2a593d32), Codecov CLI v11.4.0 with integrity checking enabled, and GitHub artifact actions v7.0.2/v8.0.2 pinned by full SHA. Restrict discovery to the explicitly validated coverage/lcov.info and disable automatic file fixes and additional plugins. Submit exact commit/branch metadata. External publisher errors remain visible but do not replace the required local validation.
- Enable only trusted dev coverage-marker pushes or explicit coverage-enabled manual dispatch on dev/main of the public repository. Initial main report, if needed after integration, is a single coverage-enabled primary run, not another compatibility matrix. Do not claim a Codecov badge until the actual service report is verified.

The isolated macOS/24 retry completed successfully and the full six-job matrix passed. [PR #15](https://github.com/nexotiva/nexotarget/pull/15) merged at `d1a9488` under the mandatory check, reusing CI 52051357646 and CodeQL 52051357701. The reviewed upload workflow is now activated on dev. Because the existing integration policy requires a full matrix for changes to CI, run that matrix once with native source coverage in the primary job and the isolated publication job, not a separate duplicate coverage suite. The previous LCOV was not retained as an artifact. The first publication is tied to this new revision. No external submission or verified badge is asserted until actual results are reviewed.

## First verified submission

[CI 52054220532](https://github.com/nexotiva/nexotarget/actions/runs/52054220532) passed all six compatibility jobs and 253 primary registered checks/tests (236 shared, 2 coverage-specific, 15 governance). Native source coverage: 20/20 tracked modules, 98.32% lines (1348/1371), 88.67% branches (892/1006), 91.76% functions (167/182). The isolated publisher verified the same-run LCOV artifact and completed OIDC upload successfully; Codecov returned `codecov/patch: success` for [the exact dev commit](https://app.codecov.io/gh/nexotiva/nexotarget/commit/917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e). The previous native branch denominator was 1005; the actual current result has 1006 branches and is recorded without adjustment. At initial verification the dashboard/API was not independently accessible. Subsequent maintainer screenshot confirmed 90.61% for dev 917bbc2; the main badge remains pending.
[Publisher job](https://github.com/nexotiva/nexotarget/actions/runs/52054220532/job/160955633603) verified the official uploader signature and successfully queued processing. GitHub reported the successful Codecov status for revision `917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e`. The saved source-only LCOV artifact ID is 17952789348 (three-day retention). No raw process coverage or secrets were uploaded as reports. Once the CI configuration is integrated, use a single explicitly coverage-enabled main run if the default branch lacks a report; do not rerun the full matrix. Verify the dashboard's project/branch/commit, file inventory and percentage before adding the badge.

## Codecov dashboard confirmation and main integration

The maintainer supplied the Codecov dashboard screenshot on 2026-12-27: [dev commit 917bbc2](https://app.codecov.io/gh/nexotiva/nexotarget/commit/917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e), HEAD coverage 90.61%, CI Passed, one merged coverage report named nexotarget-source-coverage. The dashboard reports Missing Base Commit, consistent with first-report onboarding; patch and change percentages are unavailable. This is screenshot-confirmed service coverage, not an independently retrieved API result or a report for main. [Codecov's calculation](https://docs.codecov.com/docs/frequently-asked-questions) counts partially covered lines as misses; its percentage differs from native Node line coverage (98.32%). Neither is a statement-coverage claim. [PR #16](https://github.com/nexotiva/nexotarget/pull/16) integrated the validated CI configuration at 92cc765e56339c10fea7a87fe9cf68020884bba9, using the [mandatory gate](https://github.com/nexotiva/nexotarget/actions/runs/52056179722) and CI 52054220532; the gate required no new CodeQL run because scan-relevant content was unchanged. Both branches synchronized at integration. The next step is one manual CI dispatch on main, coverage=true and compatibility=false, to establish the default-branch baseline and confirm its dynamic badge. No redundant full matrix or paid resource.
