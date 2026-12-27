# Recognition and supply chain

Recognition describes the project's evidence and practices, not certification of Nexotiva as a company or production-readiness.

| Program | Current evidence |
| --- | --- |
| [OpenSSF Best Practices Passing](https://www.bestpractices.dev/en/projects/18723) | Award received 2026-12-26 and maintainer-confirmed |
| [OSPS Baseline Level 1](https://www.bestpractices.dev/projects/18723/baseline) | Authenticated session reported award under v2026.08.28; live badge authoritative; independent recheck unavailable |
| [OpenSSF Scorecard](https://scorecard.dev/) | Historical 6.4/10 on main a6e4969; post-integration snapshot pending |
| [SLSA](https://slsa.dev/) | Planned provenance evidence; no released artifacts |
| CI / CodeQL | Final candidate matrix passed and CodeQL execution succeeded; official dev workflow badges added; current maintainer alert review tracked separately |

The Baseline form submission covered 24 Level 1 controls according to the authenticated session. The subsequent maintainer screenshot confirmed Passing but did not independently confirm Baseline. Do not substitute a reported-practices badge for an independent audit. The official [Baseline badge embedding guide](https://openssf.org/blog/2026/02/25/getting-an-openssf-baseline-badge-with-the-best-practices-badge-system/) explains usage.

## Evidence

- [Passing criteria](openssf-passing.md), [Baseline worksheet](openssf-baseline.md), [Scorecard assessment](scorecard-assessment.md).
- [Validation record](../validation/evidence.md), [secure development](secure-development.md), [release policy](../release-policy.md).
- [Static project and adoption badges](../getting-started/badges.md): not certification or dynamic verification.

## Next steps

Stage 05.1 is active on the integrated baseline (`bc57e3b`). Run one new Scorecard snapshot using the existing pinned workflow. Public project and badge endpoints were inaccessible during the latest review; no new live award verification or current score is claimed. The [current OSPS Baseline version](https://baseline.openssf.org/versions/2026-08-28.html) is v2026.08.28; Level 2 targets code projects with at least two maintainers and recurring users. Evaluate REUSE, coverage, quality/security analysis and higher maturity against actual evidence in subsequent stages. Prepare release-conditioned licensing, SBOM, OIDC publishing, signed provenance, and genuine contributor/review practices before distribution. No new service or release authorized. Do not optimize scores at the expense of actual security or usefulness.

Full prior record: [immutable recognition evidence](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/docs/security/recognition.md). Current state: [PROJECT_STATUS.md](../../PROJECT_STATUS.md).
