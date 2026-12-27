# CI efficiency and validation gates

## Workflow policy

| Change / event | Validation |
| --- | --- |
| Routine technical dev push | Ubuntu / Node 24, CodeQL as configured |
| External PR into dev | CI and DCO under the trusted workflow policies |
| Milestone / runtime / dependency / platform change | Full Linux/macOS/Windows × Node 24/26 |
| Enumerated Markdown-only change | Reuse exact technical-tree evidence; no redundant CI |
| dev-to-main PR | Mandatory integration gate; do not repeat the same technical suite |

Use frozen dependencies, pinned actions, minimum permissions and standard hosted runners. No paid larger runners, real cloud writes, secrets in logs or privileged contributor code. Superseded runs are cancelled by existing concurrency policy.

## Commands and primary CI

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm check
pnpm schema
```

For coverage, build once and use `pnpm test:coverage` in place of repeating the same cases in Vitest. The script invokes native Node coverage with source maps, emits a local LCOV trace, checks the complete tracked package TypeScript inventory and refuses to produce a source report with missing or contradictory records. The CI coverage invocation opts in only to the existing disposable loopback PostgreSQL fixture (including independent ledger checks) and generates schemas once; subsequent named steps verify consistency without repeating those operations. Primary Ubuntu/24 CI also verifies governance helpers, actual Action offline refusal and dependency audit. All matrix jobs exercise the shared disposable Git fixture. Other jobs verify frozen build and product tests. Coverage must never instrument the privileged worker through an inherited environment path. The source report stays local to the runner unless a separately reviewed free-tier upload is configured. Request full validation through the trusted dev commit marker `[ci full]` or workflow_dispatch compatibility=true when available. Retry failed jobs only when relevant; never repeat successful jobs solely to refresh a badge.

## Main integration

The mandatory integration-gate workflow on main checks the exact dev source and expected merge tree, validates matching trusted CI and CodeQL evidence, and runs only trusted base code. Main requires reviewed pull requests and the integration status check with no bypass; preserve branch rules. Dev blocks force pushes and deletion. Independent human review/continuity is still a governance maturity item. Do not use direct main ref updates or bypass the gate. Documentation-only commits can reuse matching technical evidence after verifying paths/modes and no executable/config change. A missing or failed required check is not a waiver.

The final candidate passed all six jobs in [CI 52008256685](https://github.com/nexotiva/nexotarget/actions/runs/52008256685) and CodeQL execution in [52008256703](https://github.com/nexotiva/nexotarget/actions/runs/52008256703), technical commit 9e900f5. Primary CI passed 236 tests; each platform job passed 221 product tests. Final maintainer alert review and offline smoke are separate gates; see [current status](../../PROJECT_STATUS.md).

See [validation evidence](../validation/evidence.md) for results and [historical CI record](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/docs/architecture/ci.md) for earlier policy decisions, failures and remediations. The completed Neon lab must not be repeated. A passing suite does not certify production security or universal enforcement.

## External coverage publication

The reviewed Codecov integration is restricted to trusted coverage-enabled pushes on dev or explicit coverage-enabled manual dispatch on dev/main of the public upstream repository. The primary job retains only the validated source LCOV as a named same-run artifact for three days. The publication job waits only for successful primary Ubuntu/24 validation, not the additional compatibility matrix, checks out the exact assessed commit without persisted credentials, downloads the named artifact with digest verification, and receives job-scoped OIDC permission. Official actions and CLI versions are pinned; report discovery, additional plugins and automatic file fixes are disabled. No permanent token, private-repository or fork upload, raw coverage JSON or separate test rerun. External publication failure is visible but non-gating; successful CI alone does not establish upload or badge success. Inspect the publisher job and exact external report before any recognition claim. CI configuration changes continue to require the full existing compatibility gate.

## SonarQube Cloud OSS analysis

The separate SonarQube analysis job in the existing CI depends only on successful primary Ubuntu/24 validation and consumes the same digest-verified source LCOV artifact as Codecov. It runs only for trusted upstream dev coverage pushes or coverage-enabled manual dispatch on main/dev of the public repository. Pin official SonarSource scan action v9.0.0 to df8fcbf68e4d0aa897a60b23717c13dec6bfe079 and scanner CLI 8.5.0.16571, preserving signature verification. Use SONAR_REGION=us; pass the token only to the scanner step. Full Git history; frozen dependency install without lifecycle scripts for TypeScript resolution, no duplicate build/test. Analyze the repository source tree including workflows, scripts and examples, classify tests/** as test code without excluding them from analysis, and import coverage/lcov.info. No rule suppression, custom exclusions, gate relaxation or credentials in logs. Wait for Sonar way Quality Gate, record failures separately from the mandatory local gate during onboarding. Do not confuse successful job conclusion with passing scanner/quality gate. No secret-bearing scan for external PRs or forks; OSS branch/PR entitlement is broader than the currently configured trusted branch workflow. First analysis may require a main baseline; if so integrate only after mandatory local checks and maintainer authorization, then dispatch coverage once on main. No external badge until verified results.

## Governance coverage and validation

The native coverage command executes the product registrar, actual PR policy tests and coverage report validator tests once. It publishes only validated records for tracked package TypeScript sources plus the three named operational sources. The named governance check requires the two governance/report source records after successful coverage, or runs both actual test files on routine non-coverage CI. Existing schema, disposable fixture, dependency, Action and integration-gate requirements are preserved. Both external publishers reuse the same artifact; the report distinguishes package and combined metrics. No additional test matrix beyond the existing required matrix for CI changes.

## Independent primary and compatibility jobs

Maintainer authorized separating the primary CI path from compatibility on 2026-12-27. In ci.yml, validate is now a single Ubuntu/24 job (single-entry matrix); the remaining five environments run independently under compatibility only for the existing full-validation trigger. Both publishers still need successful validate, consume the same verified same-run LCOV and retain all existing trust, credential, signature, and publication restrictions. They no longer depend on macOS or Windows availability. All six displayed validate check names and primary step names are unchanged. The existing trusted main gate implementation, required full-matrix rule for CI changes, workflow-wide completion requirement, CodeQL requirements and branch protections are unchanged. A new governance regression proves that missing, cancelled, failed, skipped or unexecuted compatibility jobs cannot satisfy a required full matrix even when both publishers pass. A passing primary/publisher job is not a complete compatibility claim. Routine CI and coverage-only manual runs still use only Ubuntu/24. No paid runners. This technical workflow revision requires one fresh full CI run; the existing concurrency rule supersedes the old attempt. Do not repeat successful jobs independently or change the Quality Gate. Main remains preserved until validated integration.

The prior evidence is revision-specific. A successful quality-service upload is independent of compatibility; it cannot replace a mandatory full-matrix pass.
