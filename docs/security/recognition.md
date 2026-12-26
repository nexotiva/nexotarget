# Recognition and supply chain

Targets, not achievements: OpenSSF Best Practices Passing and Baseline level 1, then Scorecard evidence and SLSA Build L1/L2. Review the current official criteria before claiming compliance.

- https://www.bestpractices.dev/en/criteria/0
- https://baseline.openssf.org/
- https://scorecard.dev/
- https://slsa.dev/

Initial CI pins actions by full commit SHA and grants read-only contents. Required before foundation merge: reviewed lockfile and frozen installs; passing CI; dependency audit; maintainer review. Repository settings such as branch protection and private reporting are tracked separately and required before release. Before release: verified SBOM and provenance, OIDC publishing, documented reporting and branch protection. Higher maturity levels require legitimate adoption, contributors and governance. No badge is claimed.

Initial dependency remediation: dev CI run 51891740942 passed the 74 tests and reported no known vulnerabilities. The reviewed dependency lockfile excludes tinypool. This is a point-in-time result, not a guarantee of zero vulnerabilities. Frozen-install final validation is pending.
