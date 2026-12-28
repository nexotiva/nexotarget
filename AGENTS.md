# Agent instructions

NexoTarget is an independent open-source project. Use strict TypeScript, pnpm workspaces, Vitest and canonical Zod contracts. Public documentation is in English.

## Boundaries
- Never fabricate evidence, self-approve operations, select operator trust/actual routes from agent input, or connect to real resources during automated tests.
- Advisory ALLOW (even enforce mode) is not execution permission. The protected worker supports only the existing typed reviewed sandbox DDL with independent Ed25519 approval, same-session validation and durable replay ledger.
- Never expose writer or signer credentials, add generic shell/SQL execution, privileged contributor workflows, telemetry, proprietary Nexotiva code or automatic uncertain retries.
- Keep the Action advisory and the hook cooperative ask/deny; no broad enforcement or shipped MCP claim.
- Use only independently enrolled disposable targets and free-tier resources. Never repeat or reset the completed Neon lab. No paid resources without explicit approval.

## Workflow
- Upstream branches: dev and main only. Develop on dev; merge to main via mandatory integration gate after validation and explicit maintainer authorization. Do not bypass required checks. No publication without separate approval.
- Batch coherent changes, update README when user-facing behavior changes, record decisions, current status, roadmap and changelog as applicable.
- Use frozen install, pnpm check and pnpm schema for technical changes. Reuse relevant valid CI evidence for Markdown-only changes. Reserve full matrix for milestones, release/platform/dependency/runtime changes; do not rerun successful jobs unnecessarily.
- Record actual tests, limitations and missing evidence honestly. See [CI policy](docs/architecture/ci.md) and [trust boundaries](docs/security/trust-boundaries.md).

## Current milestone

Phase 04 development complete, six compatibility jobs and primary CI passed on the final technical candidate. The maintainer expressly authorized synchronizing the validated pre-alpha source via PR #12 under the mandatory integration gate. On 2026-12-27 the maintainer accepted the recorded Linux Codex Cloud smoke and existing automated compatibility matrix, and the authenticated review of five known alerts. Do not claim a manual Windows smoke or zero vulnerabilities. Phase 05.5 release preparation is next; publication and release-candidate gates remain separate. See [PROJECT_STATUS.md](PROJECT_STATUS.md) for current gates. Phase 05 implementation is authorized; see [plan](docs/phase-05-plan.md). Stage 05.1 is active on the integrated baseline, without paid resources or release publication. Post-integration Scorecard result recorded (5.6/10); preserve trusted-base checkout and required checks despite the documented upstream false-positive pattern. Do not repeat the same assessment or successful compatibility jobs without material changes.

Phase 05 coverage: preserve the complete tracked TypeScript source inventory, do not synthesize missing records or label native line coverage as statement coverage. Run one full matrix for compiler/CI changes; do not repeat the primary suite or disposable database fixture just for coverage. Explicitly prevent NODE_V8_COVERAGE forwarding into the protected worker; never introduce an instrumentation bypass. External quality and coverage service enrollment requires approval and verified free usage.

Codecov free public repository enrollment and limited LCOV upload are maintainer-authorized. Keep OIDC scoped to the isolated publisher job; no private repository, fork or PR uploads, no raw coverage, no permanent token or unverified badge. Preserve the required CI-change compatibility gate and inspect actual publication results. SonarQube Cloud enrollment, release and paid resources remain separately gated.

SonarQube for OSS public project enrollment and limited trusted scan are authorized by the maintainer. Preserve Sonar way and actual source/test scope. Token only at the scanner step; never expose or log it. No scans with secret on fork or untrusted PR context; do not rewrite branch attribution, disable verification or suppress findings for ratings. Rotate the project token before 2027-01-25 through authenticated administration. Current historical findings are not the new scan results; review exact revision before declaring a fix.

For the SonarQube coverage follow-up, require all tracked package TypeScript sources and the four named operational sources (scripts/pr-policy.mjs, examples/phase03-executor.mjs, scripts/coverage-report.mjs, scripts/coverage.mjs). Native coverage runs real product, governance and report-validation tests once; keep the named governance check, reject missing report records, and retain separate package/combined metrics. Do not count synthetic fixture LCOV as measured output. No coverage suppression, relaxed gate, extra branches or external secret-bearing PR scan. Recheck the unresolved Protobuf diagnostic and reported metrics scope before claiming whole-project health.

CI topology: only the Ubuntu/24 validate job supplies the coverage artifact. Compatibility uses five independent jobs on the existing full trigger, without duplicating Ubuntu/24. Keep both publisher dependencies scoped to validate and all existing trust controls. Never infer full compatibility from publisher success; the main gate still requires a completed successful matching run and all six named jobs when needsMatrix is true.

Coverage-driver Git inventory must use fixed system installation paths and a restricted environment, never a PATH or repository-index override. Keep fixture coverage isolated; require actual reports for publication, include the driver and all registered sources, and run tests once. Do not forward arbitrary instrumentation into the supported privileged worker. No S4036 suppression, quality-profile change or artificial badge claim.

## Public Alpha release preparation

The proposed `v0.1.0-alpha.1` candidate is prepared but not published. The four public package manifests, clean-install dry run, CycloneDX SBOM and SHA-256 manifest are generated locally by `pnpm release:dry-run`; local Linux evidence must be distinguished from native Windows/macOS compatibility evidence. The release dry-run uses an isolated npm configuration and safe Windows `.cmd` execution. The manual `.github/workflows/release-candidate.yml` workflow must remain behind the reviewer-protected `npm-release` environment and is never run with publication during preparation. Do not create a tag, publish npm packages or announce the release without separate maintainer authorization. The recurring SonarQube UTF-8 diagnostic, npm namespace ownership, environment administration and final main baseline remain explicit release limitations.

The final candidate `8e086bb` was validated by CI 52136775542 (6/6 native tarball installations), CodeQL 52136775540 and the rerun integration gate 52136777532. Current Codecov Patch is 92.36% against 91.29%; do not cite the historical 95.45% as current. The maintainer has confirmed the `npm-release` environment and the Free `@nexotiva` organization. Prevent self-review is intentionally disabled because the only maintainer is `einelucas`; administrative bypass remains blocked and only `main` is allowed. Trusted Publisher configuration and any first publication remain separate maintainer actions. A disabled-by-default workflow bootstrap mode is documented for a short-lived `NPM_BOOTSTRAP_TOKEN`; no token, package, tag or release may be created by routine development work, and the temporary credential must be revoked and the bootstrap path removed immediately after OIDC is established.


## v0.1.0-alpha.2 preparation

The next public Alpha candidate updates all four packages to `0.1.0-alpha.2`. It corrects SonarQube `javascript:S8786` in `scripts/release-dry-run.mjs` with bounded ordered output checks, adds focused regressions and derives release tarball names from the reviewed `RELEASE_VERSION` artifact. The published `0.1.0-alpha.1` remains immutable.

Validation remains on `dev` only. The release workflow preserves the protected `npm-release` environment, job-scoped OIDC, npm provenance, SHA-256 verification and the explicit `alpha` dist-tag. It does not move or remove `latest` automatically. No alpha.2 publication, tag, GitHub Release, token, secret, bypass or merge to `main` is part of this preparation.
