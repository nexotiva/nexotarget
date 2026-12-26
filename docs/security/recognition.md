# Recognition and supply chain

| Program | Status |
|---|---|
| OpenSSF Best Practices Passing | Award notification received 2026-12-26; maintainer screenshot confirms Passing |
| OSPS Baseline Level 1 | Authenticated Work session reported submission and award under v2026.08.28; independent live recheck unavailable |
| OpenSSF Scorecard | Initial point-in-time assessment 6.4/10 on preceding main |
| SLSA Build | Pending; no released artifacts |

The authenticated Work session reported successful submission of all 24 Baseline Level 1 controls (v2026.08.28) and verification of the award on 2026-12-26. The maintainer's subsequent account screenshot confirms Passing, but does not show Baseline status. The follow-up reviewer could not retrieve project 18723's live Baseline page or SVG independently. The [official live Baseline badge](https://www.bestpractices.dev/projects/18723/baseline) is authoritative for current status; see [OpenSSF's embedding guide](https://openssf.org/blog/2026/02/25/getting-an-openssf-baseline-badge-with-the-best-practices-badge-system/). Do not represent a reported-practices badge as an independent security audit or a production-readiness guarantee.

## Evidence and remaining work

The initial medium CodeQL finding was remediated by removing event-file reads, validating scalar PR metadata and restricting API requests to fixed HTTPS endpoints. [CI 51966253756](https://github.com/nexotiva/nexotarget/actions/runs/51966253756) and [CodeQL 51966253647](https://github.com/nexotiva/nexotarget/actions/runs/51966253647) passed at `954f9edb870ce6734dc57999602e13fad065a51a` (80 product + 14 policy tests, frozen install, schema consistency, no known dependency vulnerabilities reported). The maintainer confirmed 0 open / 1 closed CodeQL alert on dev; private alert state was not independently verified. The earlier [six-job matrix](https://github.com/nexotiva/nexotarget/actions/runs/51960220282) passed at `875630ccb1149aed994f0b6cd11e05659579f91c`; product/runtime/dependency inputs were unchanged by the policy-script remediation. The initial [Scorecard snapshot](https://github.com/nexotiva/nexotarget/actions/runs/51960220453) scored 6.4/10 on preceding main `a6e49690beb66db7abcb7066b747e1c91b2fd6a7`, not on the current revision.

The integration gate was validated in [run 51968616203](https://github.com/nexotiva/nexotarget/actions/runs/51968616203) and made mandatory on `main` with strict up-to-date enforcement and no bypass actors. [PR #7](https://github.com/nexotiva/nexotarget/pull/7) merged under these rules. Documentation PRs [#8](https://github.com/nexotiva/nexotarget/pull/8), [#9](https://github.com/nexotiva/nexotarget/pull/9) and [#10](https://github.com/nexotiva/nexotarget/pull/10) also passed the gate (runs 51971173559, 51971321354 and 51971769635). DCO has unit-test evidence but no live contribution PR validation yet.

- [Passing criteria evidence](openssf-passing.md)
- [Baseline Level 1 evidence worksheet](openssf-baseline.md)
- [Scorecard assessment](scorecard-assessment.md)
- [Secure development](secure-development.md)
- [Release policy](../release-policy.md)

Before release, verify SBOM, provenance, OIDC publication, reporting channels, branch protection and all release-conditioned criteria. Higher maturity levels must reflect actual adoption, contributors and governance, not score optimization.

Official references: https://baseline.openssf.org/, https://scorecard.dev/, https://slsa.dev/ and https://www.bestpractices.dev/en/criteria/0.

Remaining: reconcile private founder documents outside the public repository; obtain explicit maintainer approval of Phase 02; exercise DCO on a genuine contribution PR when available; revisit release-conditioned controls and namespace/trademark checks before distribution. No release or Phase 02 implementation is authorized by this documentation change.
