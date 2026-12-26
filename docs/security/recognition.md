# Recognition and supply chain

Targets, not achievements: OpenSSF Best Practices Passing and Baseline level 1, then Scorecard evidence and SLSA Build L1/L2. Review the current official criteria before claiming compliance.

- https://www.bestpractices.dev/en/criteria/0
- https://baseline.openssf.org/
- https://scorecard.dev/
- https://slsa.dev/

Initial CI pins actions by full commit SHA and grants read-only contents. Required before foundation merge: reviewed lockfile and frozen installs; passing CI; dependency audit; maintainer review. Repository settings such as branch protection and private reporting are tracked separately and required before release. Before release: verified SBOM and provenance, OIDC publishing, documented reporting and branch protection. Higher maturity levels require legitimate adoption, contributors and governance. No badge is claimed.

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
| Branch protection and DCO | [Protect main](https://github.com/nexotiva/nexotarget/rules/30539007) | Main protected; DCO and required checks pending |
| Vulnerability handling | SECURITY.md; private reporting settings | Policy present; settings pending |
| Account MFA | Maintainer-side confirmation | Unverified |
| Static analysis and test coverage | Establish baseline and evidence | Pending |
| Release integrity | SBOM, provenance and OIDC publication | Pending; no release yet |
| External recognition | [Best Practices project 18723](https://www.bestpractices.dev/en/projects/18723) | Registered; not assessed or awarded |

Next: review the current official criteria, record each applicable requirement and evidence, configure administrative controls, then conduct a point-in-time assessment without adding redundant CI jobs. Publish badges only when their actual status can be verified. Passing, Baseline, Scorecard and SLSA are distinct programs and must not be conflated.


See [Passing criteria evidence](openssf-passing.md) for the criterion-by-criterion working assessment, and [secure development](secure-development.md) for maintainer study material. New coverage and CodeQL jobs require result review. No badge claim or invented maintainer confirmation.
