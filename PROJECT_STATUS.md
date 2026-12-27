# Project status

**2026-12-26 — Pre-alpha MVP development candidate.** The implementation of Phases 00–04 is complete; final automated validation passed. The maintainer expressly authorized synchronizing `main` with the validated source on 2026-12-26, after the remaining manual evidence was disclosed. [PR #12](https://github.com/nexotiva/nexotarget/pull/12) merged successfully; both branches were synchronized at `bc57e3b5bd24b10edb442136a8a07a0650e66a46`. Final offline maintainer smoke and current CodeQL alert-view review have not been reported and remain open for formal acceptance and release readiness. Phase 05 implementation is in progress; the initial hardening batch passed CI, CodeQL execution and official REUSE lint and was integrated through [PR #13](https://github.com/nexotiva/nexotarget/pull/13). The second coverage and worker-isolation batch passed primary CI, all six compatibility jobs and CodeQL and was integrated through [PR #15](https://github.com/nexotiva/nexotarget/pull/15). The maintainer authorized the free Codecov setup; its isolated upload workflow passed full compatibility validation and the first Codecov upload on dev, and merged via [PR #16](https://github.com/nexotiva/nexotarget/pull/16). The maintainer-confirmed dev coverage is 90.61%; main coverage publication succeeded; the official branch badge is linked in README. SonarQube for OSS migration is maintainer-confirmed; the first CI-based analysis and focused hardening changes are a dev candidate. No release or package publication is authorized.

## Current gates

| Gate | Evidence / status |
| --- | --- |
| Phase 05 technical candidate | [7d3186f](https://github.com/nexotiva/nexotarget/commit/7d3186f91c7dc3c8ffb21295bade199121f31e51) — 225 product + 15 governance tests, official REUSE 3.3 lint 128/128, CodeQL execution passed; no product source or lockfile changes |
| Technical candidate | [9e900f5](https://github.com/nexotiva/nexotarget/commit/9e900f50b1ab5feed913abbf58025ffa9850564a); Phase 04 integrated evidence; the subsequent Phase 05 technical candidate is tracked separately |
| Primary CI | [52054220532](https://github.com/nexotiva/nexotarget/actions/runs/52054220532) on Codecov workflow candidate: 253 passing registered checks/tests, frozen build, schemas, Action, disposable PostgreSQL/Git integration and audit passed |
| Historical native coverage | 84.90% lines / 87.00% branches / 83.33% functions across 17 reported compiled modules; 3 modules unreported; [scope and gaps](docs/security/adversarial-testing.md) |
| Source-mapped native coverage | 20/20 tracked TypeScript package modules; 98.32% lines (1348/1371), 89.02% branches (892/1002), 91.76% functions (167/182); no unmapped compiled records. Not statement coverage. |
| Phase 05.3–05.4 second candidate | Source-mapped LCOV inventory gate, real Git tests on all supported systems, native-port and credential regressions, worker and hook entrypoint tests, explicit worker coverage-directory isolation. [CI](https://github.com/nexotiva/nexotarget/actions/runs/52051357646) primary 253 passed (236 product + 2 coverage checks + 15 governance), 6/6 compatibility jobs passed; cancelled macOS/24 was individually retried and passed. [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/52051357701) execution passed; source integrated in PR #15. Codecov workflow validation is separate. |
| Codecov | Free enrollment confirmed; [isolated OIDC publication](docs/security/quality-services.md) passed in [CI](https://github.com/nexotiva/nexotarget/actions/runs/52054220532); [commit status](https://app.codecov.io/gh/nexotiva/nexotarget/commit/917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e) codecov/patch success. Maintainer screenshot confirms 90.61% service coverage on dev 917bbc2; [Main publication](https://github.com/nexotiva/nexotarget/actions/runs/52056894259) passed; [main report](https://app.codecov.io/gh/nexotiva/nexotarget/commit/92cc765e56339c10fea7a87fe9cf68020884bba9) returned codecov/patch success. Official dynamic main badge linked; displayed main percentage not independently retrieved. |
| SonarQube Cloud OSS | Maintainer-confirmed public free enrollment, US region, CI scanner candidate on dev; current OSS results and Quality Gate pending. [Historical findings and triage](docs/security/sonarqube-assessment.md) |
| REUSE | [52048805590](https://github.com/nexotiva/nexotarget/actions/runs/52048805590) official REUSE 3.3 lint passed on 128/128 covered files; official public [REUSE badge endpoint](https://api.reuse.software/info/github.com/nexotiva/nexotarget) supplied by maintainer and linked in README; independent live-status retrieval unavailable |
| Full compatibility | 6/6 Linux/macOS/Windows × Node 24/26 jobs passed in [CI 52051357646](https://github.com/nexotiva/nexotarget/actions/runs/52051357646) attempt 2; earlier Phase 04 evidence retained |
| CodeQL | [52051357701](https://github.com/nexotiva/nexotarget/actions/runs/52051357701) succeeded with job-scoped write permissions; latest alert-view review pending |
| Dependency audit | No known vulnerabilities reported in that run |
| Final offline smoke | Maintainer confirmation pending; [instructions](docs/phase-04-plan.md#final-maintainer-smoke) |
| Main integration | Complete — [PR #12](https://github.com/nexotiva/nexotarget/pull/12), [mandatory integration gate](https://github.com/nexotiva/nexotarget/actions/runs/52047409519), merge `bc57e3b`; Phase 05 first batch [PR #13](https://github.com/nexotiva/nexotarget/pull/13), [integration gate](https://github.com/nexotiva/nexotarget/actions/runs/52049285642), merge `bc8b5a2`; badge-only [PR #14](https://github.com/nexotiva/nexotarget/pull/14), merge `1379190`; second Phase 05 batch [PR #15](https://github.com/nexotiva/nexotarget/pull/15), [integration gate](https://github.com/nexotiva/nexotarget/actions/runs/52054078878), merge `d1a9488`; Codecov workflow [PR #16](https://github.com/nexotiva/nexotarget/pull/16), [gate](https://github.com/nexotiva/nexotarget/actions/runs/52056179722), merge `92cc765`; Codecov badge [PR #17](https://github.com/nexotiva/nexotarget/pull/17), merge `0c4f5b4`; no bypass |
| Distribution | Not authorized; namespace/trademark, release and provenance gates remain |

## Product and recognition

| Area | Status |
| --- | --- |
| Phase 01 | Foundation, governance and integration gate implemented |
| Phase 02 | PostgreSQL/Neon read-only resolver and Git context accepted for tested disposable scope |
| Phase 03 | Typed protected executor; disposable PostgreSQL and Neon acceptance recorded |
| Phase 04.1–04.3 | CLI, source Action and VS Code cooperative-hook scope accepted |
| Phase 04.4–04.5 | Protected run handoff, developer experience and static badges implemented; consolidated automated gates passed |
| Phase 05 | 05.1 assessment recorded; 05.2 official lint passed; 05.3 native coverage baseline and 05.4 initial hardening passed automated checks; public recognition/coverage and governance gaps remain; [plan](docs/phase-05-plan.md) |
| OpenSSF Passing | Award confirmed by maintainer |
| OSPS Baseline Level 1 | Award reported by authenticated session; official live badge authoritative, independent recheck unavailable |
| OpenSSF Scorecard | [5.6/10](https://github.com/nexotiva/nexotarget/actions/runs/52048093022) on integrated main `bc57e3b` (2026-12-27 UTC); CI-Tests 10 and Branch-Protection 4 improved; Dangerous-Workflow 0 includes a confirmed detector false-positive pattern; [analysis](docs/security/scorecard-assessment.md) |
| DCO | Contribution workflow implemented; genuine external contribution test pending |

The six-job matrix resolves the historical macOS queue gap. No repeat of the completed Neon lab, paid resources, public package or production claim. Full historical evidence, exact revisions and limitations are in [validation evidence](docs/validation/evidence.md). Future work is in [ROADMAP.md](ROADMAP.md).
