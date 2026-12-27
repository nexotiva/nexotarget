# Coverage and quality service onboarding

The project uses only free resources. The public repository has a local native source-mapped LCOV producer; [coverage evidence](adversarial-testing.md) explains its scope. External enrollment and measured service results remain pending. No automatic external upload is configured.

## Codecov

Official references: [open source](https://about.codecov.io/for/open-source/), [pricing](https://about.codecov.io/pricing/), [GitHub app](https://github.com/marketplace/codecov).

- The maintainer can enroll the public repository nexotiva/nexotarget under the free open-source plan. Grant the GitHub App access to this repository only, not private company repositories; do not select paid or trial plans.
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
