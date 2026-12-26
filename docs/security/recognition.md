# Recognition and supply chain

OpenSSF Best Practices Passing award notification received. Remaining targets: Baseline Level 1, Scorecard evidence and SLSA Build L1/L2. Review the current official criteria before claiming compliance.

- https://www.bestpractices.dev/en/criteria/0
- https://baseline.openssf.org/
- https://scorecard.dev/
- https://slsa.dev/

Initial CI pins actions by full commit SHA and grants read-only contents. Required before foundation merge: reviewed lockfile and frozen installs; passing CI; dependency audit; maintainer review. Repository settings such as branch protection and private reporting are tracked separately and required before release. Before release: verified SBOM and provenance, OIDC publishing, documented reporting and branch protection. Higher maturity levels require legitimate adoption, contributors and governance. Only the Passing award is recorded; see the live official badge.

Initial dependency remediation: dev CI run 51891740942 passed the 74 tests and reported no known vulnerabilities. The reviewed dependency lockfile excludes tinypool. This is a point-in-time result, not a guarantee of zero vulnerabilities. Final frozen-install CI run [51892118343](https://github.com/nexotiva/nexotarget/actions/runs/51892118343) passed all six jobs, including schema consistency and an audit reporting no known vulnerabilities.

## Phase 01.1 — Evidence inventory (not an assessment)

| Area | Evidence or action | Status |
|---|---|---|
| Open source license | LICENSE, NOTICE | Present |
| Project documentation | README, roadmap, contracts, trust boundaries | Present |
| Contribution and governance | CONTRIBUTING, CODE_OF_CONDUCT, GOVERNANCE, AGENTS | Present; verify processes in practice |
| Tests and build | Final CI run 51892118343 | Verified for foundation |
| Dependency hygiene | pnpm-lock.yaml, frozen installs, audit log | Verified at that revision |
| Workflow permissions | CI read-only permissions and SHA-pinned actions | Present |
| Branch protection and DCO | [Protect main](https://github.com/nexotiva/nexotarget/rules/30539007) | Main and dev protected; PR DCO and integration-check implementation under validation; mandatory check pending |
| Vulnerability handling | SECURITY.md; private reporting settings | Policy present; private reporting maintainer-confirmed |
| Account MFA | Maintainer-side confirmation | Maintainer-confirmed; not independently verified |
| Static analysis and test coverage | [CI](https://github.com/nexotiva/nexotarget/actions/runs/51894933313), [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/51894933371) | 80 tests passed; coverage measured; maintainer reported zero open CodeQL alerts on dev |
| Release integrity | SBOM, provenance and OIDC publication | Pending; no release yet |
| External recognition | [Best Practices project 18723](https://www.bestpractices.dev/en/projects/18723) | Passing award notification received 2026-12-26; Baseline and Scorecard pending |

Next: review remaining administrative controls, evaluate Baseline Level 1 and conduct a point-in-time Scorecard assessment without adding redundant CI jobs. Publish badges only when their actual status can be verified. Passing, Baseline, Scorecard and SLSA are distinct programs and must not be conflated.


See [Passing criteria evidence](openssf-passing.md) for the criterion-by-criterion working assessment, and [secure development](secure-development.md) for maintainer study material. Coverage results verified; CodeQL execution and SARIF upload verified, and the maintainer reported zero open alerts on dev. No unverified additional badge or invented maintainer confirmation.


Phase 01.1 [CI](https://github.com/nexotiva/nexotarget/actions/runs/51894933313) passed 80/80 shared tests on Ubuntu/Node 24, with frozen installation, schema consistency and no known vulnerabilities reported by the dependency audit. Native coverage of the three compiled workspace index modules was 100% lines, 100% functions and 93.94% branches. [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/51894933371) completed and uploaded SARIF results; the maintainer reported zero open alerts on dev after reviewing the alert view. Both runs evaluated commit `85ab8e301153487ca041283c1b2d18a61eac04f6`. No full compatibility matrix was repeated for this test/documentation change.

On 2026-12-26, the maintainer reported zero open CodeQL alerts after filtering to the analyzed dev branch. This is maintainer-confirmed evidence, not an independent API verification; the connector cannot read the alert list. The result applies to the analyzed revision and is not a guarantee of absence of vulnerabilities.

## Passing award

The maintainer received the OpenSSF Best Practices Passing award notification on 2026-12-26 for [project 18723](https://www.bestpractices.dev/en/projects/18723). The linked official badge reflects the live program status. Passing is based on the project's reported practices, not an independent security audit, product certification or production-readiness guarantee. Baseline, Scorecard and higher levels remain separate goals.

## Phase 01.2 evidence

See the [OSPS Baseline Level 1 worksheet](openssf-baseline.md) and [Scorecard assessment](scorecard-assessment.md). A worksheet is not an award; Scorecard is an assessment, not a certification. Administrative confirmation and screenshot evidence are distinguished from API evidence. Pending final CI and live ruleset activation.

Phase 01.2 validation (2026-12-26): [CI run 51960220282](https://github.com/nexotiva/nexotarget/actions/runs/51960220282), attempt 2, passed all six OS/Node combinations at `875630ccb1149aed994f0b6cd11e05659579f91c`. Primary logs report 80 product tests and 10 policy tests passed, schema/lockfile consistency and no known dependency vulnerabilities. The initial macOS/24 job was cancelled before steps ran; the rerun succeeded. [CodeQL run 51960220280](https://github.com/nexotiva/nexotarget/actions/runs/51960220280) completed and uploaded SARIF at the same revision; the maintainer screenshot then showed one open medium finding on dev, #1, File data in outbound network request, scripts/pr-policy.mjs:135. This is not evidence of actual secret exfiltration. [Scorecard run 51960220453](https://github.com/nexotiva/nexotarget/actions/runs/51960220453) scored the preceding main revision 6.4/10.

Remediation candidate: remove filesystem event reads; accept only the three event scalars (PR number, base SHA, head SHA) via workflow env, validate their format and repository/event, verify the current PR against the snapshot, restrict outbound GETs to explicit GitHub API paths with a fixed HTTPS repository origin and no redirects, and reject a changed DCO base. Four new regression cases cover input validation, stale PRs, API path restrictions and DCO base changes. No rule suppression or dismissal. Run routine CI and CodeQL on this revision; the preceding full matrix remains evidence for unchanged product/runtime/dependency inputs. Do not claim this finding is closed until the new alert view confirms remediation.

Remediation validation (2026-12-26): [CI 51966253756](https://github.com/nexotiva/nexotarget/actions/runs/51966253756) succeeded at `954f9edb870ce6734dc57999602e13fad065a51a` on Ubuntu/Node 24. The log confirms 80 product tests, 14 policy tests, frozen dependency install, schema consistency and no known dependency vulnerabilities. [CodeQL 51966253647](https://github.com/nexotiva/nexotarget/actions/runs/51966253647) succeeded and uploaded SARIF for that exact revision. The earlier six-platform matrix remains evidence for the unchanged product and dependency tree. The connector cannot access the private alert list; the maintainer subsequently confirmed 0 open and 1 closed on dev. No additional badge or release is claimed.

On 2026-12-26, after remediation CI 51966253756 and CodeQL 51966253647 at `954f9edb870ce6734dc57999602e13fad065a51a`, the maintainer confirmed the dev alert view showed 0 open and 1 closed alert. Closure is maintainer-confirmed, not independently inspected through the connector; no alert dismissal was performed by the automation. The product/dependency/runtime inputs remain unchanged from the successful six-job matrix. Only allowlisted documentation changed after the remediation validation. Live PR check and required-rule enforcement remain separate acceptance steps.
