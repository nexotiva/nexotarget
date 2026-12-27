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
