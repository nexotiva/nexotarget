# Roadmap

Upstream development uses `dev`; `main` receives validated changes through mandatory integration checks. The foundation milestone is advisory, not a protected-execution alpha.

| Phase | Scope | Status |
|---|---|---|
| 00 | Foundation and scope | Approved; namespace/trademark clearance pending before distribution |
| 01 | Governance, contracts, decision engine, reviewed lockfile and CI | Technical foundation complete |
| 01.1 | Quickstart, API, release/security documentation, coverage, CodeQL and Passing | Complete |
| 01.2 | Administrative review, integration gate, DCO, Baseline evidence and Scorecard | Technically complete; governance follow-ups remain |
| 02 | PostgreSQL and Neon evidence resolvers; Git context only | Live Neon and primary CI passed; CodeQL reviewed; final compatibility/integration pending |
| 03 | Isolated typed executor; same-session revalidation and disposable database demonstration | Implemented on dev; functional PostgreSQL CI passed; CodeQL review complete; live Neon protected-write and final compatibility/integration pending |
| 04 | CLI, GitHub Action, cooperative Claude Code hook and documentation | Planned |
| 05 | External pilots, security review, approved alpha release and OpenSSF evidence | Planned |
| 06 | Vercel, advisory MCP and agent integrations | Planned |
| 07 | Stable SDK candidate, community adapters and external approval | Planned |
| 08 | Stable interfaces and independent security review | Planned |

## Recognition and validation

Passing awarded 2026-12-26. Baseline Level 1 submission and award reported by the authenticated Work session; [live badge](https://www.bestpractices.dev/projects/18723/baseline) is authoritative. The independent follow-up could not retrieve the live Baseline status. Initial Scorecard: 6.4/10 on preceding main. See [current status](PROJECT_STATUS.md) and [recognition evidence](docs/security/recognition.md).

Remaining: reconcile private founder documents outside the public repository; exercise DCO on a genuine contribution PR when available; revisit release-conditioned controls and namespace/trademark checks before distribution. No release or Phase 04 implementation is authorized.

Do not delay the functional MVP merely to optimize scores. No future dates, production readiness or certification achievements are asserted.

Phase 02 uses the existing advisory contract with JavaScript read-only probes, independently enrolled disposable identities and a bounded live Neon check. [Implementation and lab](docs/architecture/resolvers.md). Completion depends on recorded CI and live evidence, not merely code preparation.

The maintainer approved eliminating the external psql installation before Phase 02 acceptance. The product uses a pinned driver; the remote Neon lab remains free-tier only. See [D02-02](DECISIONS.md#d02-02--driver-without-external-installation).

The live Neon lab was accepted from the maintainer's sanitized Windows result on 2026-12-26. See [current evidence](PROJECT_STATUS.md#phase-02-validation-evidence-2026-12-26). 4 of six compatibility jobs passed (validate (ubuntu-latest, 24); validate (windows-latest, 24); validate (ubuntu-latest, 26); validate (windows-latest, 26)). Remaining: validate (macos-latest, 24): queued; validate (macos-latest, 26): queued. Phase 03 development on dev is now separately authorized; formal main integration remains gated.

On 2026-12-26 the maintainer authorized development of Phase 03 on `dev` while the Phase 02 macOS compatibility jobs remain unavailable. CI 51986888068 passed the four Linux/Windows Node 24/26 jobs; the macOS jobs had no assigned runner or executed steps. The third attempt still showed macOS/24 cancelled and macOS/26 queued. This is an outstanding infrastructure validation gap, not a code failure or macOS support claim. The new development iteration uses the routine Ubuntu/24 CI and CodeQL; the pending historical run may be superseded by the dev push's normal concurrency policy. Full six-job evidence on the final technical tree is mandatory before main integration/release; no modification of the existing integration gate or paid resource use.

Phase 03 scope and acceptance: [specification](docs/phase-03-specification.md). Phase 04 remains planned; the MVP is not yet released.

On 2026-12-26, [routine CI 51991092875](https://github.com/nexotiva/nexotarget/actions/runs/51991092875) completed successfully at `1002e8e704766b7a001d1b1d76b7a93b42e2fb3e` on Ubuntu / Node 24. Primary job logs confirm 152 product tests (including 25 new cases), 14 policy tests, frozen installation, unchanged generated request/advisory-result schemas and no known dependency vulnerabilities. The isolated real PostgreSQL integration confirmed the Phase 02 resolver and TLS checks, wrong target and forged approval denial, exactly one commit with a separate worker participating in concurrent approval consumption, subsequent replay denial, duplicate-DDL failure handled without retry, and independent administrator verification of exactly one empty table and one durable approval record in staging, zero in the wrong destination, with both pre-existing sentinels unchanged. Disposable Git checks passed. The initial [CI 51990986451](https://github.com/nexotiva/nexotarget/actions/runs/51990986451) compiled successfully but had two failing legacy setup-error assertions; the sanitized messages were restored without weakening the tests, then the full routine job passed. [CodeQL 51991092881](https://github.com/nexotiva/nexotarget/actions/runs/51991092881) targets the same corrected revision. CodeQL completed successfully on the exact revision; private alert review remains maintainer-only and must be confirmed.

Historical Phase 02 macOS attempt 3 was superseded by the normal dev concurrency policy. Linux and Windows results remain historical evidence for Phase 02 only. Final six-job compatibility on the eventual integration tree, maintainer security review and approved integration remain required. No workflow or ruleset changed, no new package dependency, no paid service and no live Neon write. The automated protected PostgreSQL demonstration is accepted as functional evidence, not a production/Neon write guarantee.

The maintainer reported CodeQL alert #2 during Phase 03 review. Descriptor-bound config remediation and regression tests are prepared; acceptance remains gated by fresh evidence and closure confirmation.

On 2026-12-26 the maintainer supplied a dev CodeQL screenshot confirming alerts #1 and #2 closed as fixed and a new High alert #3 (Potential file system race condition, Test) at tests/executor-cases.mjs:49. CodeQL run 51992258137 completed successfully, but that is analysis completion, not a clean alert list. The reported test deliberately replaced the configuration pathname. To retain the regression without a pathname check/use sequence, prepare the original and replacement files exclusively via descriptors before opening the original; on POSIX perform a single atomic rename of the prepared replacement over the original, then verify the already-open descriptor still yields the original content. Mutate the growing-file fixture through its existing descriptor, create an independent oversized fixture, and set unsafe fixture permissions through a descriptor. No test removed, no query suppressed, no alert dismissed, no product executor changes. Windows still requires ACL protection; the rename regression exercises POSIX only. Fresh routine CI, CodeQL and maintainer-confirmed closure of #3 remain required.

Phase 03 security review (2026-12-26): [CodeQL 51994435581](https://github.com/nexotiva/nexotarget/actions/runs/51994435581) and [CI 51994435675](https://github.com/nexotiva/nexotarget/actions/runs/51994435675) completed successfully on `90d1361c5317f4be859485b46521b3456b072971`. The maintainer subsequently confirmed all three dev CodeQL alerts closed, with zero open. Earlier screenshots establish #1 and #2 closed as fixed; the latest closure of #3 is maintainer-reported, not independently inspected via the authenticated alerts API. No alert was dismissed or query disabled by the automation. Security review of this candidate is recorded as complete for the observed CodeQL results, not a guarantee of zero vulnerabilities. Live Neon protected-write validation, the final six-job compatibility matrix and authorized main integration remain pending. Only documentation is changed here; no new CI run is required.

Phase 03 live Neon acceptance candidate: [operator-only helper](docs/getting-started/phase03-executor.md#phase-03--one-shot-live-neon-acceptance-candidate), existing free lab confirmed empty and restricted. Live execution and independent administrator verification remain pending. Phase 04 planning may be finalized after this evidence; no implementation or release is authorized. See [provisional MVP plan](docs/phase-04-plan.md).
