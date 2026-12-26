# Phase 04 — MVP implementation plan (04.3 authorized)

## Objective and entry gate

Make NexoTarget usable by developers, automation and cooperative coding agents without expanding the protected execution boundary. Phase 03 functional acceptance on disposable PostgreSQL and Neon is recorded in [the specification](phase-03-specification.md#phase-03--live-neon-functional-acceptance-2026-12-26). The maintainer confirmed zero open alerts following the latest dev analysis ([CodeQL 51998252976](https://github.com/nexotiva/nexotarget/actions/runs/51998252976)) on 2026-12-26. The maintainer authorized Phase 04.1 development on dev; review and remediate any new findings before advancing. Subsequent integration stages remain subject to review and authorization. The historical macOS gap is not a waiver: full compatibility on the final integration tree and explicit authorization are required for main integration and distribution.

## Primary developer journey

A developer independently enrolls a disposable target, runs a deterministic advisory check against the intended environment, receives a machine-readable decision and actionable reason, and observes a mismatched destination fail closed. An explicitly separate operator-supervised example may demonstrate the one reviewed typed sandbox artifact with independent approval and durable replay protection. Advisory ALLOW must never be described as execution permission.

## Delivery order

| Stage | Deliverable | Acceptance gate |
| --- | --- | --- |
| 04.1 | CLI vertical slice: Doctor-first onboarding, init, check, help/version, synthetic offline demo and operator-owned verification configuration | Stable existing request/result v1, deterministic JSON and human output, explicit advisory labels, existing reason/exit semantics, invalid-input/unknown-target/expired-evidence tests, no secret output |
| 04.2 | GitHub Action: advisory verification in trusted CI context | Least-privilege permissions; no secrets to untrusted PRs; no privileged contributor-code execution; immutable references; local deterministic fixtures and failure-path tests |
| 04.3 | Claude Code cooperative hook | Verify the actual supported hook interface against official documentation when implementing; known operation mapping, fail closed for unsupported or unverified target where configured, documented bypass limitations; no approval signing or writer credentials |
| 04.4 | Protected operator handoff | Evaluate narrow run command via separate worker and trusted supervisor, independently signed approval for the existing typed create-empty-table artifact, exact enrollment and policy, replay protection, no retries on uncertainty and administrator reconciliation guide |
| 04.5 | Developer experience and MVP acceptance | English quickstart, examples, CLI/Action/hook usage, truthful project/adoption SVG badges and criteria, threat model, compatibility and troubleshooting; full final security and compatibility gates; separate authorization before main integration or any distribution |

Build 04.1 first; verify the interface before extending it to 04.2/04.3. Prefer shared SDK and canonical contracts over reimplementing verification. Keep approval signing out of public requester interfaces. Do not add arbitrary SQL, shell commands, deployment execution, production access, telemetry, hosted infrastructure or new dependencies without a justified review and explicit authorization. Existing phase-specific fixtures remain internal.

## CLI command scope and Doctor-first onboarding

Restore the original MVP command scope: `init`, `doctor`, `check` and `run`. The offline `demo`, help and version commands complement them. Use `check` as the proposed canonical advisory command rather than creating a second independent verifier under `verify`. Reserve `run` for 04.4, subject to review of the protected operator handoff; it must not become a general command, shell or SQL runner.

| Command | Stage | Proposed responsibility |
| --- | --- | --- |
| `doctor` | 04.1 | Read-only environment and configuration diagnostics; offline-first, useful before enrollment or credentials |
| `init` | 04.1 | Explicit creation of a non-secret configuration template; never overwrite existing files or establish trust automatically |
| `check` | 04.1 | Advisory verification through the existing SDK and Result v1; human and JSON formats |
| `demo` | 04.1 | Self-contained synthetic demonstration without credentials or real network access |
| `run` | 04.4 | Narrow independently approved protected execution via a trusted supervisor, if the integration design is accepted |

### Doctor acceptance proposal

Doctor is a first-class adoption feature, not a late troubleshooting afterthought. A default invocation requires no account, database, API key or network connection. It should diagnose runtime support (Node 24/26 as specified by the project), explicitly selected configuration validity and missing prerequisites, expected environment/registered-target inconsistencies, and the presence (not values) of explicitly required credential variables. Where information is unavailable, report SKIP/WARN rather than invent evidence. Do not scan arbitrary directories, .env files, connection strings, shell history, or secret stores. Do not expose credentials, automatically enroll targets, modify files or services, sign approvals, or execute a migration.

An optional explicit operator-controlled live diagnostic may reuse existing read-only PostgreSQL/Neon resolver ports against independently enrolled disposable targets, under the existing TLS/SCRAM, credential and network boundaries. No production connection, discovery of unregistered destinations, cloud provisioning, or live cloud tests in CI. Live checks are skipped by default. No automatic fixes.

Propose stable per-check PASS/WARN/FAIL/SKIP identifiers, concise remediation hints, redacted human and JSON output, and diagnostic exit semantics (0 no failed required checks, 1 required diagnostic failure, 2 malformed invocation or internal failure). Doctor results are separate from the existing advisory Result v1, and cannot grant execution permission. Test missing/invalid configuration, unsupported runtimes, redaction, offline operation, unknown targets and fail-closed live opt-in with offline fixtures. Do not claim supported platforms until the mandatory compatibility matrix passes.

Implement the CLI foundations and Doctor-first onboarding before extending check or downstream integrations. These interface details remain proposed until implementation tests and review.

## Test and cost policy

Use only dev and main. Batch each coherent technical change with README, status, decisions, roadmap and changelog updates. Reuse the current 178-test baseline; add focused regression cases to the existing suite and use one routine Ubuntu/Node 24 CI plus CodeQL per coherent technical batch. No live cloud credentials or mutations in CI, no historical successful-job reruns, no paid resources. Reserve the complete Linux/macOS/Windows Node 24/26 matrix for the final candidate and preserve all required gates. The completed Neon lab must not be reset or rerun.

## MVP exit criteria

The CLI is reproducible from a frozen checkout; supported integrations correctly preserve decisions and security boundaries; negative tests and secret-redaction checks pass; dependency audit and maintainer CodeQL review are recorded; the exact final technical tree passes mandatory compatibility; README and examples explain what is and is not protected. External pilots, approved alpha release, package distribution, namespace/trademark clearance and remaining recognition tasks belong to their existing governance and Phase 05 gates. Vercel, MCP, general migration execution and stable SDK interfaces are out of scope. No production readiness or release is implied.

Status: Phase 04.1 private CLI candidate functionally accepted on dev (196 tests, zero open CodeQL alerts confirmed by maintainer, Windows offline smoke test passed). Phase 04.2 source-based Action functionally accepted on dev (210 tests, successful CodeQL and maintainer review). Phase 04.3 authorized and cooperative hook candidate implemented; validation pending. See [CLI preview](getting-started/cli.md). Later stages, main integration and release remain subject to separate authorization.

## 04.1 validation evidence

On 2026-12-26 [CI 52000397819](https://github.com/nexotiva/nexotarget/actions/runs/52000397819) passed on Ubuntu/Node 24 at technical revision `e22f67e5ec006efcc2f71d0c55bedd6fe5835469`: 182 product tests (including 18 CLI regressions) plus 14 policy tests, 196 total; frozen installation, generated schemas and lockfile consistency, disposable real PostgreSQL integration including protected execution/replay, Git fixture, and dependency audit (no known vulnerabilities found). [CodeQL 52000397811](https://github.com/nexotiva/nexotarget/actions/runs/52000397811) targets the same revision. The corresponding CodeQL analysis completed successfully and the maintainer confirmed zero open alerts after reviewing the latest run. This alert count is maintainer-reported, not independently retrieved through the connector. CLI live-mode tests use synthetic ports; no new live Neon CLI acceptance is claimed. Final compatibility and release gates are unchanged. No new cloud resources, workflow changes or manual reruns.

### Phase 04.1 — Functional acceptance (2026-12-26)

On 2026-12-26 the maintainer reported a successful Windows PowerShell smoke test of `pnpm cli doctor`, `pnpm cli doctor --format json` and `pnpm cli demo`. Doctor reported runtime PASS, missing configuration WARN and seven prerequisite/live checks SKIP; both output formats returned exit code 0 and no operation executed. The synthetic demo returned ALLOW/POLICY_MATCH for staging and DENY/TARGET_MISMATCH for the wrong destination, explicitly without real resources, credentials or execution. These results match the documented offline behavior. The maintainer also confirmed zero open alerts after [CodeQL 52000397811](https://github.com/nexotiva/nexotarget/actions/runs/52000397811), whose successful conclusion was verified through GitHub. Combined with [CI 52000397819](https://github.com/nexotiva/nexotarget/actions/runs/52000397819) (196 tests), this accepts Phase 04.1 for its private workspace-local scope. The Windows smoke test is maintainer-reported; it does not establish full Windows compatibility, real CLI Neon connectivity, or production readiness. CLI live-mode regression tests remain synthetic; the completed Phase 03 Neon lab is not repeated. The mandatory final six-job compatibility matrix, main integration and distribution gates remain unchanged. Phase 04.2 GitHub Action development is next, awaiting separate maintainer authorization.

## 04.2 implementation candidate

Source-based composite Action from a pinned reviewed checkout; caller builds without secrets before preflight. Strict protected hosted runner context and enforce-only canonical CLI check, safe GITHUB_OUTPUT fields, no execution permission. Tests are registered in the existing routine suite and local PostgreSQL integration; the existing primary dev push/manual job exercises actual composite offline refusal. See [Action preview](getting-started/github-action.md). The CI workflow change requires final six-job evidence before main integration; no separate workflow/job or paid service. Routine CI and maintainer CodeQL review passed. Later stages require maintainer authorization.

### Phase 04.2 — Routine validation (2026-12-26)

On 2026-12-26 [CI 52002048993](https://github.com/nexotiva/nexotarget/actions/runs/52002048993) completed successfully on Ubuntu/Node 24 at technical revision `a1164df8d964dacf6cc8ff99ce7223d94d91495e`. Logs confirm 195 product tests (including all 13 Action adapter regressions) and 15 governance tests, 210 total; frozen installation, build, generated schemas/lockfile consistency and dependency audit (no known vulnerabilities reported). The actual Action binary exercised the existing two independent disposable PostgreSQL TLS probe clusters: advisory ALLOW/POLICY_MATCH on staging and DENY/TARGET_MISMATCH on the alternative development target, with canonical output files and execution flags false. The existing protected executor and independent administrator ledger/sentinel assertions passed. The real local composite invocation on the trusted dev push refused missing config (DENY/INVALID_TRUSTED_CONTEXT, exit 2); the independent assertion of expected step failure, canonical outputs and false execution flags passed. No new jobs, real cloud credentials, live Neon connection, paid resource or manual rerun. [CodeQL 52002049104](https://github.com/nexotiva/nexotarget/actions/runs/52002049104) targets the same revision. CodeQL completed successfully on the same technical revision, as verified through GitHub; the maintainer reported the latest alert review was all clear on 2026-12-26. The connector does not independently retrieve the private alert list, and no new numeric alert count is asserted. Full six-job compatibility remains mandatory before authorized integration, especially given the workflow changes. The source-built Action is a private pre-alpha candidate; no external release, direct remote bundled Action or production readiness is claimed.

### Phase 04.2 — Functional acceptance (2026-12-26)

Phase 04.2 is functionally accepted on dev for its source-based advisory Action scope. [CI 52002048993](https://github.com/nexotiva/nexotarget/actions/runs/52002048993) passed all 210 tests (195 product + 15 governance), the real disposable PostgreSQL adapter ALLOW/mismatch denial checks, protected executor regressions, and the actual GitHub composite offline-refusal assertion. [CodeQL 52002049104](https://github.com/nexotiva/nexotarget/actions/runs/52002049104) completed successfully; the maintainer confirmed the review was all clear. Both workflows evaluated technical revision `a1164df8d964dacf6cc8ff99ce7223d94d91495e`. No workflow rerun, production or Neon connection, package publication, or main integration. Full six-job compatibility, final integration and distribution gates remain mandatory. Phase 04.3 Claude Code cooperative hook is next and awaits maintainer authorization.

## 04.3 implementation candidate and badge plan

See [Claude Code preview](getting-started/claude-code.md). Native loopback HTTP hook with explicit operator token and read-only CLI check; exact typed tool mapping; ask on verified advisory ALLOW, deny otherwise, fail closed on handler failure; external MCP adapter not provided. Reuse existing CI/CodeQL and disposable local integration. Actual Claude runtime smoke test and final compatibility remain pending. Phase 04.5 will include an institutional pre-alpha/status badge and a Uses NexoTarget adoption SVG with usage criteria and a link to the project; no claim of protection or certification. Phase 05 may add a dynamic Preflight passing badge bound to a real workflow result and explicit freshness/status criteria. All SVGs and mechanisms must be free and no public release is authorized.

The optional client smoke uses temporary deny-only shell settings with a harmless echo; it does not install an MCP server or claim arbitrary shell coverage. Actual Claude client validation requires an already available free/subscription session, never a paid API call. The managed-only minimum version setting is not included in user settings.
