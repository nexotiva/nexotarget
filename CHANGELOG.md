# Changelog

## Unreleased
- Initial deterministic advisory decision model.
- Strict request and context contracts, response codes and schema generation.
- Synthetic decision and contract test suites.
- Project governance, security boundaries and CI bootstrap.
- Adopt dev-to-main upstream workflow; bootstrap reproducible dependency lockfile.

- Reduce redundant CI triggers and use a single routine runner; retain milestone compatibility validation.
- Update Vitest to 5.1.2 to remove the vulnerable tinypool dependency; Linux bootstrap and final locked compatibility validation passed.

- Commit reviewed dependency lockfile and generated request/result JSON Schemas; enforce frozen installs and schema consistency.

- Validate the technical foundation: all six Node/OS CI jobs passed, with 74 tests, schema consistency and dependency audit confirmed on the primary runner.
- Add Phase 01.1 recognition preparation and record remaining administrative controls.

- Add quickstart, synthetic demonstration, complete interface/reason reference, release and security review policies.
- Add deterministic malformed-input, identity, expiry and fail-closed tests; reuse cases for native coverage without a new dependency.
- Configure SHA-pinned CodeQL advanced scanning for relevant dev changes.
- Record verified branch protection and initial OpenSSF Passing criteria evidence.

- Record Phase 01.1: 80 tests passed; measured module coverage and dependency audit verified; CodeQL SARIF uploaded; maintainer reported zero open alerts on dev.

- Record OpenSSF Best Practices Passing award notification (2026-12-26, project 18723) and add the official linked badge. No software release or product security certification is implied.

- Prepare read-only trusted-base integration and contribution DCO checks with deterministic unit tests, SHA-pinned checkout v7.0.1, tighter documentation-only filtering and broader CodeQL input coverage.
- Add point-in-time Scorecard assessment, OSPS Baseline worksheet, Phase 01 completion criteria and Phase 02 specification. Validation and administrative enforcement are pending.

- Record Phase 01.2 six-job CI success, 80 product and 10 policy tests, dependency audit, CodeQL upload and initial Scorecard 6.4/10 on preceding main.
- Address medium CodeQL finding #1 by replacing event-file input with validated scalar metadata and exact API endpoint allowlist; add regression tests. Remediation CI (94 tests) and CodeQL SARIF upload passed; alert closure confirmed by the maintainer.
- Validate the integration gate in run 51968616203, activate strict mandatory enforcement and merge PR #7 under the ruleset; PRs #8–#10 subsequently passed the gate.
- Record the authenticated Work session's reported Baseline Level 1 submission and award (v2026.08.28); preserve Passing. Independent live Baseline recheck was unavailable.
- Correct the Baseline badge to the official SVG endpoint `/projects/18723/baseline`, reconcile current status and historical evidence, remove malformed literal newline sequences and clarify outstanding governance tasks.

- Implement the Phase 02 candidate: independent target registry, bounded PostgreSQL/Neon metadata resolvers, supplementary Git context, and advisory checkResolved integration. Add shared negative tests, disposable PostgreSQL/Git CI fixtures, and operator-only Neon lab templates. Validation pending; no schema change or additional npm dependency.

- Record initial Phase 02 validation: 123 product + 14 policy tests passed, real disposable TLS/identity/Git checks passed, five compatibility jobs passed and macOS/Node 26 was cancelled. CodeQL completed; alert review remains separate.
- Replace external psql with Postgres.js 4.3.0 (strict channel binding and SCRAM, no transitive dependencies), preserve read-only rollback/cleanup and add negative authentication tests. Add operator-only automated Neon lab setup, using the local API key and independently enrolled targets, with no secret output. Generate the pinned lockfile via pnpm; fresh CI and live Neon validation pending.

- Record replacement-driver validation: 127 product and 14 policy tests, disposable PostgreSQL/Git integration, no known dependency vulnerabilities, and successful CodeQL analysis with maintainer-confirmed 0 open / 1 fixed alert. Live Neon lab passed on Windows: intended target ALLOW/POLICY_MATCH, wrong target DENY/TARGET_MISMATCH, advisory only. Both lab computes confirmed idle. 4 of six compatibility jobs passed (validate (ubuntu-latest, 24); validate (windows-latest, 24); validate (ubuntu-latest, 26); validate (windows-latest, 26)). Remaining: validate (macos-latest, 24): queued; validate (macos-latest, 26): queued. Formal integration pending.

- Record maintainer-authorized macOS compatibility deferral for development only; preserve full final compatibility gate and free-tier restriction.
- Implement Phase 03 protected executor candidate: typed sandbox DDL, independent Ed25519 approval and canonical digests, same-transaction revalidation, dedicated writer and durable replay ledger, distinct commit uncertainty, reference worker and disposable tests. Validation pending; no request/verification schema change or new dependency.

- Preserve sanitized setup error messages after shared-session refactor; routine CI 51991092875 passed all 152 product and 14 policy tests, real protected PostgreSQL execution/replay/wrong-target state checks, schema consistency and dependency audit. CodeQL completed successfully on the exact revision; private alert review remains maintainer-only and must be confirmed. Compatibility and live Neon write support remain unvalidated.

- Address CodeQL High finding #2 (potential file-system race in reference worker): bind validation and bounded reads to one file descriptor, compare metadata, reject unsafe POSIX file types/permissions, preserve operator ACL trust boundary, add six regression tests. CI/CodeQL and closure review pending.

- Remediation validation (2026-12-26): [CI 51992258132](https://github.com/nexotiva/nexotarget/actions/runs/51992258132) passed at `04b2a0350fb158e10a1ad030bee1ed70a2312977` (Ubuntu/Node 24): 158 product tests, including all six new descriptor-bound config regressions, 14 policy tests, frozen dependency install, schema consistency, disposable PostgreSQL protected-executor/ledger and Git integration, independently unchanged wrong target, and no known dependency vulnerabilities reported. [CodeQL 51992258137](https://github.com/nexotiva/nexotarget/actions/runs/51992258137) analyzes that exact revision. CodeQL status at evidence capture: in_progress. Completion and maintainer confirmation of alert #2 closure are required. No new dependency, paid service, production connection, gate change or merge; final compatibility and live Neon writer validation remain pending.

- On 2026-12-26 the maintainer supplied a dev CodeQL screenshot confirming alerts #1 and #2 closed as fixed and a new High alert #3 (Potential file system race condition, Test) at tests/executor-cases.mjs:49. CodeQL run 51992258137 completed successfully, but that is analysis completion, not a clean alert list. The reported test deliberately replaced the configuration pathname. To retain the regression without a pathname check/use sequence, prepare the original and replacement files exclusively via descriptors before opening the original; on POSIX perform a single atomic rename of the prepared replacement over the original, then verify the already-open descriptor still yields the original content. Mutate the growing-file fixture through its existing descriptor, create an independent oversized fixture, and set unsafe fixture permissions through a descriptor. No test removed, no query suppressed, no alert dismissed, no product executor changes. Windows still requires ACL protection; the rename regression exercises POSIX only. Fresh routine CI, CodeQL and maintainer-confirmed closure of #3 remain required.

- Alert #3 remediation validation (2026-12-26): [CI 51994435675](https://github.com/nexotiva/nexotarget/actions/runs/51994435675) passed at `90d1361c5317f4be859485b46521b3456b072971` on Ubuntu/Node 24: all 158 product tests and 14 policy tests, frozen install, schema consistency, disposable PostgreSQL protected execution/ledger and Git integration, unchanged wrong target, and dependency audit (no known vulnerabilities reported). The six configuration regressions remain intact. [CodeQL 51994435581](https://github.com/nexotiva/nexotarget/actions/runs/51994435581) analyzes the same revision. CodeQL analysis is not yet confirmed complete; maintainer confirmation of alert #3 closure remains required. No production change, gate modification, new dependency, paid resource or merge.

- Phase 03 security review (2026-12-26): [CodeQL 51994435581](https://github.com/nexotiva/nexotarget/actions/runs/51994435581) and [CI 51994435675](https://github.com/nexotiva/nexotarget/actions/runs/51994435675) completed successfully on `90d1361c5317f4be859485b46521b3456b072971`. The maintainer subsequently confirmed all three dev CodeQL alerts closed, with zero open. Earlier screenshots establish #1 and #2 closed as fixed; the latest closure of #3 is maintainer-reported, not independently inspected via the authenticated alerts API. No alert was dismissed or query disabled by the automation. Security review of this candidate is recorded as complete for the observed CodeQL results, not a guarantee of zero vulnerabilities. Live Neon protected-write validation, the final six-job compatibility matrix and authorized main integration remain pending. Only documentation is changed here; no new CI run is required.

- Prepare one-shot operator-only Neon protected acceptance helper with explicit enrollment/write opt-in, separate ephemeral test approval, fixed artifact, wrong-target/forgery/commit/replay checks, restricted read-only before/after audits and offline orchestration regressions. Reuse the Phase 02 key and existing free lab; live execution, independent reconciliation and fresh CI/CodeQL pending.

- Record Phase 03 live Neon functional acceptance and independent read-only administrator reconciliation (2026-12-26). [CI 51998253002](https://github.com/nexotiva/nexotarget/actions/runs/51998253002) passed 164 product + 14 policy tests; [CodeQL 51998252976](https://github.com/nexotiva/nexotarget/actions/runs/51998252976) completed and uploaded SARIF on the same technical revision. Final alert review, compatibility and integration remain pending. Preserve the completed lab and keep computes idle. Add the Phase 04 MVP implementation plan without authorizing implementation or distribution.

- Record maintainer-confirmed zero open CodeQL alerts after the Phase 03 Neon acceptance revision; final compatibility and authorized integration remain pending.

- Clarify the authorized Phase 04.1 plan: restore Doctor-first onboarding, init/check and later narrow run scope; specify offline diagnostic and secret-redaction acceptance criteria. Documentation only; no CLI implementation or release.

- Implement the Phase 04.1 private CLI candidate (Doctor, init, check, demo, help/version), offline default, opt-in read-only operator diagnostics, shared descriptor-bound config reader, 18 focused CLI regressions and English quickstart. Fresh CI/CodeQL pending; no new external dependency, schema change, workflow change or release.

- Record successful Phase 04.1 routine CI with 196 tests and existing integration/security regressions; latest CodeQL review and CLI acceptance remain pending. See PROJECT_STATUS.md.

- Record successful Phase 04.1 Windows offline Doctor (human and JSON) and demo smoke tests, maintainer-confirmed zero open CodeQL alerts, and private CLI functional acceptance on dev. Phase 04.2 authorization and final integration gates remain pending. Documentation only; no CI rerun.

- Implement Phase 04.2 source-based composite advisory Action candidate, protected hosted runner guard, forced enforce CLI check and canonical output file handling. Add 13 focused regressions, real disposable local PostgreSQL binary checks and an expected-refusal composite smoke test in the existing primary CI job. Document pinned source build before secrets; no new dependency, schema change, package publication or release. Routine CI and CodeQL pending.

- Record Phase 04.2 routine CI success: 210 tests, real disposable PostgreSQL Action binary ALLOW and mismatch denial, and actual composite offline-refusal assertion. Latest CodeQL review and final compatibility remain pending. Documentation only.

- Record Phase 04.2 functional acceptance on dev, successful CodeQL and maintainer all-clear review. Phase 04.3 authorization and final integration gates remain pending. Documentation only; no CI rerun.

- Implement Phase 04.3 local cooperative Claude Code HTTP hook candidate and shared Action/hook advisory validation. Add 14 focused regression cases, native settings example, existing local PostgreSQL loopback checks and threat-boundary documentation. Record static NexoTarget badges for 04.5 and dynamic verification badge for 05. CI/CodeQL and actual Claude client smoke test pending; no distribution.

- Correct a malformed test-source substitution in the Claude hook settings regression (initial CI 52003108838 failed to parse the new suite; 195 existing product tests passed). Preserve all 14 new cases and all prior security checks; fresh validation required.

- Record Phase 04.3 CI success (224 tests) after the test-source correction; real disposable PostgreSQL cooperative hook verification, Action/executor regressions and audit passed. CodeQL review, actual Claude client smoke and final compatibility remain pending. Documentation only.

- Record Phase 04.3 functional acceptance: 224 tests, successful CodeQL and maintainer clean review, Windows VS Code extension smoke with server-active `UNTRUSTED_TOOL` and server-off native fail-closed refusal. Document workspace-local setup and scope limits. Phase 04.4 authorization and final integration gates remain pending. Documentation only.

- Implement consolidated Phase 04.4/04.5: operator-only protected run supervisor and fixed worker, canonical envelope and transport outcome, bounded snapshot/credential handoff, no automatic retry, 12 focused handoff/DX cases, actual disposable PostgreSQL CLI race and refusal checks, refreshed docs and official static stage/adoption SVG badges. Full compatibility, security review and maintainer smoke pending. No public distribution or main integration.

- Record consolidated primary CI success: 236 tests and disposable protected CLI checks; Linux and Windows Node 24/26 passed, CodeQL completed successfully, macOS jobs queued. Maintainer alert review and offline smoke still required. Documentation only.

- Record final compatibility: both previously queued macOS jobs passed 221 product tests each; all six Linux/macOS/Windows Node 24/26 jobs passed on the final technical tree. No rerun; maintainer security review and smoke pending. Documentation only.

No released versions.
