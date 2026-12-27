# Architecture and engineering decisions

The decisions below summarize the current approved design. The original dated decision records remain available in the [immutable history](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/DECISIONS.md); evidence is tracked separately in [validation evidence](docs/validation/evidence.md).

| ID | Decision | Rationale |
| --- | --- | --- |
| D00-01–06 | Target verification, independent operator authority, canonical identities, fresh evidence, advisory/protected separation | A name or agent-provided context cannot authorize a write |
| D00-07–10 | Strict TypeScript, Node 24/26, pnpm, Zod, JSON Schema, Vitest, Apache-2.0, DCO, English docs, local-first | Reproducibility and openness without required hosted infrastructure |
| D01-01–05 | Only dev/main upstream; frozen lockfile; one routine CI, full matrix at milestones | Avoid duplicate jobs while keeping integration evidence |
| D01-06–10 | Passing/Baseline on real evidence, DCO, mandatory main integration gate | No score gaming, no bypass, no false certification |
| D02-01–02 | Direct independently enrolled PostgreSQL/Neon identity, pinned TLS and restricted read-only probe; Git context only | Actual connection identity matters more than aliases |
| D02-03 | Development-only macOS deferral | Historical exception expired; full matrix passed on final Phase 04 technical candidate |
| D03-01 | Only typed create_empty_table in dedicated disposable sandbox; independently signed Ed25519 approval; same-transaction verification and unique ledger | Narrow authority, replay protection and auditable scoped execution |
| D03-02 | Descriptor-bound bounded operator config reader, independent OS permissions | Reject unsafe files and avoid pathname substitution; not authentication |
| D03 live | One-shot disposable Neon acceptance, separate restricted role and admin reconciliation | Preserve lab evidence; never repeat or reset completed run |
| D04.1 | Doctor-first, offline default; init cannot create trust; canonical advisory check | Useful onboarding without credentials or mutation |
| D04.2 | Trusted protected source-based Action, pinned build before secrets, enforce-mode advisory check | Fail closed on unavailable evidence without granting execution |
| D04.3 | Native loopback HTTP hook, limited capability token, exact typed matching; ask/deny | Cooperative client boundary, not universal enforcement or shipped MCP |
| D04.4 | Operator-only run supervisor; bounded envelope/config snapshot; fixed worker; selected credential environment | Preserve independent approval, no arbitrary code or routing |
| D04.4 uncertainty | Distinguish NOT_SUBMITTED, worker RESULT and UNCONFIRMED; never retry unknown outcomes | Missing response cannot prove absence of mutation |
| D04.5 | Static pre-alpha/adoption badges and integration guides | Accurate informational marks; dynamic result badge deferred to Phase 05 |

## Non-negotiable boundaries

No generic command or SQL execution, self-approval, fabricated evidence, production or shared resource testing, agent-visible writer secrets, privileged contributor workflows, automatic retries of uncertain writes, default telemetry, or paid resources without explicit authorization. Do not weaken branch protection, review or compatibility requirements to ship faster. All protected execution remains scoped to the approved typed artifact and independent operator environment.

See [trust boundaries](docs/security/trust-boundaries.md), [CI policy](docs/architecture/ci.md) and [release policy](docs/release-policy.md). New architectural or security decisions require a recorded ADR and maintainer approval.

## D04 integration authorization — 2026-12-26

After reviewing the completed six-job compatibility matrix and disclosing the remaining manual evidence, the maintainer expressly requested synchronization of the public default branch with the validated pre-alpha source. For this integration, preserve the mandatory GitHub integration gate and the exact validated technical tree. Record actual merge status in [PR #12](https://github.com/nexotiva/nexotarget/pull/12). This is not a claim that the final offline smoke or current alert review passed; both remain open for formal acceptance and alpha release readiness. No protection changes, paid resources, package publication or release authorized.

## D05 — First hardening batch

Preserve exact trusted-base checkout and all required integration checks despite the upstream Scorecard false-positive pattern. Grant CodeQL security-events write only to its analysis job. Use dependency-free deterministic mutation tests in the existing registrars; do not add a library solely to influence a recognition score. Measure native coverage once for the same suite and explicitly distinguish loaded JavaScript coverage from full-repository coverage. Adopt REUSE 3.3 metadata using the existing Apache-2.0 and NOTICE attribution, preserving specific contributor notices. Use an official digest-pinned, read-only licensing checker on metadata changes or explicit dispatch. No public registration, new runtime dependencies, external publication or branch-protection changes authorized by this decision.

## D05.3–05.4 — Complete coverage inventory and isolated worker
Use native Node source-map coverage and LCOV as a dependency-free first step to auditable source coverage. Require one record per tracked package TypeScript source before producing the uploadable source report; explicitly distinguish unmapped compiled records and line/branch/function metrics from statement coverage. Do not synthesize coverage of missing sources, change runtime logic solely to increase a metric, or repeat the same suite. Move the existing Git fixture into shared test registrars for all supported OS/runtime jobs and run disposable PostgreSQL plus schema regeneration once within the CI coverage run. Keep the independent ledger and schema/lockfile consistency checks. Node automatically propagates NODE_V8_COVERAGE to spawned children despite explicit environments; set it to the empty string at the protected launch boundary and verify that with a real isolated subprocess. Direct worker refusal tests have no real credentials or database access. Source maps are generated from public sources; no external coverage/quality submission is authorized by this change. Because compiler options and CI changed, run one full compatibility matrix plus the normal CodeQL scan.

## D05.3 — Scoped external coverage publication

After the maintainer confirmed the free public-project plan and authorized proceeding, integrate the validated source through PR #15, then enable Codecov with a pinned official action/CLI, a source-only same-run LCOV artifact retained three days, verified digest and exact assessed commit. Grant OIDC only to the separate publication job after successful trusted validation. No permanent token, upload from pull requests/forks/private repositories, raw coverage data or external scanner rerun. External service success is verified independently of local gates; do not assert a badge until real service evidence is available. Preserve the existing full-matrix requirement for CI changes.

## D05.3–05.4 — SonarQube OSS analysis and targeted hardening

SonarQube for OSS enrollment confirmed by the maintainer on 2026-12-27: free public-project plan, US region, organization nexotiva, project nexotiva_nexotarget, GitHub App scoped to this repository only. Automatic analysis disabled; repository SONAR_TOKEN updated, previous token revoked, new token expires 2027-01-25. Administrative report is maintainer-supplied, not independently authenticated in this session. Old Free organization and its scan history were removed during the authorized migration; the 30 reported findings are historical and not current OSS scan results.

The separate SonarQube analysis job in the existing CI depends on successful validation and consumes the same digest-verified source LCOV artifact as Codecov. It runs only for trusted upstream dev coverage pushes or coverage-enabled manual dispatch on main/dev of the public repository. Pin official SonarSource scan action v9.0.0 to df8fcbf68e4d0aa897a60b23717c13dec6bfe079 and scanner CLI 8.5.0.16571, preserving signature verification. Use SONAR_REGION=us; pass the token only to the scanner step. Full Git history; frozen dependency install without lifecycle scripts for TypeScript resolution, no duplicate build/test. Analyze the repository source tree including workflows, scripts and examples, classify tests/** as test code without excluding them from analysis, and import coverage/lcov.info. No rule suppression, custom exclusions, gate relaxation or credentials in logs. Wait for Sonar way Quality Gate, record failures separately from the mandatory local gate during onboarding. Do not confuse successful job conclusion with passing scanner/quality gate. No secret-bearing scan for external PRs or forks; OSS branch/PR entitlement is broader than the currently configured trusted branch workflow. First analysis may require a main baseline; if so integrate only after mandatory local checks and maintainer authorization, then dispatch coverage once on main. No external badge until verified results.

Replace joined-key equality with exact enumerable membership (including key count); retain strict schemas and resource identity checks. Parse final DCO trailers linearly with a real body and preserve read-only base-only gate execution. Existing synthetic credential fixtures, conservative PostgreSQL cleanup, trusted GitHub URL allowlist and CI PATH assumptions need evidence-driven review, not blanket dismissal or unsafe edits for scanner scores.
