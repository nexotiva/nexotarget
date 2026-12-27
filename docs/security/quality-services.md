# Coverage and quality service onboarding

The project uses only free resources. The public repository has a local native source-mapped LCOV producer; [coverage evidence](adversarial-testing.md) explains its scope. Codecov enrollment was confirmed by the maintainer (free plan and GitHub App scoped to nexotiva/nexotarget). The upload workflow is prepared, not active; actual measured service results remain pending. SonarQube Cloud enrollment is separate.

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

## Codecov implementation candidate — not activated

The reviewed additive CI configuration is available in [prepared commit 0d693c2](https://github.com/nexotiva/nexotarget/commit/0d693c29225b6ea8ca5f0df807b40240bada4451) (parent 172f0d8; no branch created or updated to this technical commit). It changes only the CI workflow. Preserve the proposed changes when applying them to the then-current dev head; recheck the pins and existing workflow before application.

- Save the validated source-only LCOV as a same-run GitHub artifact, scoped by assessed commit, for three days. Do not upload native raw data.
- A separate publication job depends on successful validation, checks out the exact assessed commit without persistent credentials, and downloads the named artifact with digest checking. It alone has job-scoped OIDC permission; no permanent secret, private-repository upload, or fork/PR publication.
- Official pinned Codecov Action v7.2.0 (84b928902c8a96b3233d9019a0c1384c2a593d32), Codecov CLI v11.4.0 with integrity checking enabled, and GitHub artifact actions v7.0.2/v8.0.2 pinned by full SHA. Restrict discovery to the explicitly validated coverage/lcov.info and disable automatic file fixes and additional plugins. Submit exact commit/branch metadata. External publisher errors remain visible but do not replace the required local validation.
- Enable only trusted dev coverage-marker pushes or explicit coverage-enabled manual dispatch on dev/main of the public repository. Initial main report, if needed after integration, is a single coverage-enabled primary run, not another compatibility matrix. Do not claim a Codecov badge until the actual service report is verified.

Activation is deliberately deferred while [CI attempt 2](https://github.com/nexotiva/nexotarget/actions/runs/52051357646) of the previous technical candidate is in progress: five compatibility jobs passed; only macOS/Node 24 was cancelled and individually retried, currently queued at review. Changing the technical tree and CI now would supersede that evidence and risk cancelling the queued job. First finish the existing mandatory integration gate without rerunning passed jobs; then apply the prepared workflow on dev and perform the relevant compatibility validation mandated for CI changes. The preceding report was not retained as an artifact, so no prior LCOV upload can be reused. No external submission or Codecov badge has occurred.
