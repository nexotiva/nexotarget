# Changelog

Entries below include historical preparation work. The public alpha entry at the end records the first published package version.

## Unreleased — first-publication bootstrap

- Documented the controlled bootstrap for the still-unpublished `@nexotiva` packages. The workflow accepts `NPM_BOOTSTRAP_TOKEN` only through the protected `npm-release` environment when explicitly dispatched with `bootstrap=true`; no credential or package was created.
- Corrected the administrative record: `Prevent self-review` is disabled because `einelucas` is the only maintainer; administrative bypass remains disabled.
- Updated the release workflow's npm CLI to 11.21.0 so the eventual OIDC path can manage the explicit `alpha` dist-tag, while retaining `id-token: write`, artifact hash verification and provenance.

## Unreleased — pre-alpha MVP

### Added
- Canonical advisory requests, results, reasons, JSON Schemas and deterministic evaluator.
- PostgreSQL and Neon read-only identity resolution and contextual Git metadata.
- Independent typed sandbox executor with Ed25519 approval, transaction-bound revalidation and replay ledger.
- Doctor-first CLI: init, doctor, check, demo, help/version and operator-only protected run.
- Source-based GitHub Action and scoped cooperative Claude Code HTTP hook.
- Strict protected envelope and separate transport outcome, including unconfirmed handoff.
- English integration guides, recovery procedure and official informational project/adoption SVGs.
- Product-first README and a dedicated project story, with a reproducible offline example, clear integration paths and linked evidence.
- DCO, main integration gate, reproducible CI, security reporting and OpenSSF evidence.

### Security and reliability
- Phase 05 SonarQube candidate: use exact enumerable-key membership instead of sorting/joining configuration and hook field names; prevent combined-key collisions and inherited-field acceptance. Tighten reference executor envelope and SDK registration shape checks.
- Parse the final DCO trailer block by lines, avoiding the previous whitespace/backtracking delimiter and rejecting bodyless attestations. Preserve trusted-base checkout and fixed read-only API allowlist.
- Phase 05 second candidate: prevent automatic Node coverage-directory propagation into the protected worker; add a real subprocess regression. No instrumentation opt-in or new runtime dependency.
- Add real disposable Git tests to the shared registrars, native-port validation and metadata row checks, executor credential-reader failure tests, and actual worker/Action/hook startup refusal tests.
- Phase 05 candidate: scope CodeQL security-events write permission to the analysis job, preserving upload capability.
- Add four deterministic, seeded adversarial test groups (736 generated inputs) to the existing shared test registrars; preserve all earlier tests.
- Add REUSE 3.3-compatible metadata, the existing Apache-2.0 text in LICENSES and a read-only, digest-pinned official FSFE lint workflow; official lint passed on the first Phase 05 technical candidate, integrated in PR #13. Link the maintainer-supplied public REUSE badge in README without asserting an unverified live result.
- Restrict operator credentials, fixed execution routes, pinned TLS and descriptor-bound bounded configuration reads.
- Keep advisory ALLOW distinct from execution permission; reject unsupported targets and operations.
- Preserve independent approval, concurrent replay protection, and no automatic retry for uncertain outcomes.
- Fail closed in the advisory Action and configured native Claude hook; no arbitrary SQL or shell.

### Validation
- Add three shared regressions for hook/config/registry key shape and one governance DCO regression; use Number.NaN in the existing malformed-clock test. First SonarQube OSS CI-based scan uses the already validated native LCOV, with signature-verified pinned scanner and isolated token. [CI](https://github.com/nexotiva/nexotarget/actions/runs/52061892388) passed all six compatibility jobs, 257 tests/checks and Codecov publication; [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/52061892477) succeeded. First SonarQube OSS scan uploaded successfully but Quality Gate failed. Native coverage 98.33% lines, 89.12% branches, 91.89% functions across all 20 package modules. No passing SonarQube badge claim.
- Codecov free public-project enrollment confirmed by the maintainer. Activated the isolated pinned OIDC publication candidate on dev after PR #15 merged; first external submission passed; Codecov patch status successful on dev. All six compatibility jobs passed after the isolated retry of the cancelled macOS/24 job. Maintainer dashboard confirms 90.61% Codecov coverage for dev 917bbc2; PR #16 merged. [Main publication](https://github.com/nexotiva/nexotarget/actions/runs/52056894259) passed with Codecov patch success; linked the official dynamic main badge. No hard-coded external main percentage.
- Second Phase 05 candidate: generate source-mapped native LCOV for the tracked package TypeScript inventory; refuse incomplete reports. Exercise schema generation and the existing disposable PostgreSQL fixture within the coverage invocation instead of repeating them; preserve independent ledger checks. Primary [CI](https://github.com/nexotiva/nexotarget/actions/runs/52051357646) passed 253 registered checks/tests (236 shared product tests, 2 coverage-specific checks, 15 governance tests); 20/20 TypeScript package modules, 98.32% lines, 88.76% branches, 91.76% functions. All six Linux, Windows and macOS jobs passed in attempt 2. [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/52051357701) execution passed. No external upload.
- Phase 05 technical batch: use one primary coverage run in place of Vitest for the same cases, plus CodeQL and a single new REUSE check. No runtime or lockfile change; no new matrix solely for this test/tooling batch. CI 52048805507 passed 240 tests and all primary integration/audit checks, CodeQL 52048805538 succeeded, and REUSE 52048805590 confirmed 128/128 covered files.
- Final technical candidate: 236 tests in primary CI, 221 product tests per runtime/OS job, six successful compatibility jobs, successful CodeQL execution, disposable PostgreSQL/Git integration and dependency audit without known findings.
- Prior independent disposable Neon functional acceptance remains recorded; no repeat.
- Maintainer authorized synchronization of the validated source through PR #12 under the mandatory integration gate. Final offline smoke and latest CodeQL alert review remain pending for formal acceptance and alpha readiness. Phase 05 implementation authorized; 05.1 started from the integrated source baseline. Added official GitHub CI and CodeQL dev workflow indicators, recorded the recognition inventory and the completed post-integration Scorecard assessment (5.6/10; documented upstream trusted-base checkout false positive and improvement priorities). No release authorized.

Detailed history and security remediation records: [immutable changelog](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/CHANGELOG.md) and [validation evidence](docs/validation/evidence.md).

### SonarQube coverage follow-up
- Record maintainer-supplied A/A/A ratings, zero active issues and failed New Code coverage 66.67% (required 80%); retain the Protobuf diagnostic as unresolved.
- Measure actual governance and reference-worker execution in LCOV, plus the tested coverage report validator. Preserve complete tracked package inventory and report separate scopes; require each named operational record. Keep governance tests once per job and add four actual reference-worker regressions, one DCO trailer regression and four report-validation tests. Full compatibility/CodeQL and the next SonarQube gate pending.

### CI execution independence
- Separate primary Ubuntu/24 validation from the five additional compatibility jobs. Codecov and SonarQube can publish after the primary succeeds even while macOS is queued. Preserve exact check names and the trusted mandatory six-job integration gate; add a regression for incomplete/failed full compatibility evidence. Prior primary CI passed 266 checks; four environments and CodeQL passed, macOS cancellations prevented publication. No product code, dependency, quality gate or branch-rule change.

### Coverage driver security and regression validation
- Resolve Git through fixed absolute system locations with a controlled environment; preserve tracked-file inventory and reject stale, missing or incomplete reports.
- Include coverage.mjs in the native LCOV; require 24 source records; add four driver, five governance and four credential-free reference-worker tests. No product dependencies or quality-setting changes.
- Prior af4f64e: 267 primary checks and six compatibility jobs passed, Codecov and CodeQL execution passed; SonarQube audit reports 96% new coverage but one S4036 security issue. Focused local 13 tests passed; [final CI](https://github.com/nexotiva/nexotarget/actions/runs/52070299246) passed 280 checks and 6/6 environments. [SonarQube](https://github.com/nexotiva/nexotarget/actions/runs/52070299246/job/161003537204) Quality Gate PASSED; native coverage 98.55% lines, 88.85% branches, 93.89% functions across 24 sources. Codecov publication succeeded, separate patch status failed; analyzer UTF-8 review and main baseline remain open.


### Codecov Patch diagnosis

The f161768 Patch failure was traced to the two new Windows Git-inventory lines in scripts/coverage.mjs, which were not exercised by the Linux coverage job. The fix adds a controlled cross-platform contract test while preserving fixed executable paths, restricted Git configuration and real LCOV validation.

### Final coverage remediation validation
- Make fixed Git platform selection testable, reject unsupported platforms and invalid repository roots; add three regression tests without changing workflow or dependency configuration.
- [ca8c86f CI](https://github.com/nexotiva/nexotarget/actions/runs/52079246335): 283 passed, 6/6 environments; 24/24 measured sources (98.67% lines, 89.35% branches, 93.89% functions). [Codecov Patch](https://app.codecov.io/gh/nexotiva/nexotarget/commit/ca8c86fb2513b7e85a28c7a15057141487ab7e7c) and [SonarQube Quality Gate](https://github.com/nexotiva/nexotarget/actions/runs/52079246335/job/161032000936) passed; [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/52079246407) execution succeeded. Main promotion authorized via required gate; main scan and unresolved analyzer diagnostic remain separate.


## Unreleased — segurança e Fase 04

- Registrada a auditoria individual dos quatro alertas SonarCloud na `main` e do alerta CodeQL na `dev`.
- Documentado o smoke test Linux do Codex Cloud na revisão `aa3a2ead`, incluindo a limitação de não ter havido teste manual Windows.
- Preservados os workflows de checkout do SHA confiável da base, o allowlist da API GitHub e a leitura protegida da configuração do operador.
- Five individually justified false-positive dispositions recorded; authenticated audit reported zero open alerts on main and dev.
- Maintainer accepted Phase 04 on 2026-12-27, with Linux smoke and existing six-job compatibility evidence. PR #21 integrates documentation under the mandatory gate; no manual Windows smoke or fresh analyzer run is claimed.
- Phase 05.5 verifiable release preparation is next. No release or publication; analyzer UTF-8 integrity remains open.

## Unreleased — Phase 05 Public Alpha candidate

- Prepared the proposed `v0.1.0-alpha.1` public package manifests for the CLI, SDK, core and schemas without publishing them.
- Added explicit package metadata, public README/NOTICE files and package allowlists that exclude workspace and laboratory artifacts.
- Added a reproducible `pnpm release:dry-run` covering tarball inspection, clean installation, CLI smoke, protected-execution refusal, CycloneDX SBOM and SHA-256 hashes.
- Added a manual, protected release workflow designed for npm Trusted Publishing/OIDC; publication remains disabled during this preparation.
- Recorded release scope, support limitations, SonarQube analyzer limitation, namespace check and authorization gates in the candidate notes and release policy.

## Unreleased — Alpha audit closure batch

- Hardened the release dry-run for real Windows npm, pnpm and CLI shim execution without enabling shell interpolation or weakening command-argument validation.
- Isolated temporary npm configuration and operator environment variables during tarball installation and installed-package smoke tests.
- Added the release dry-run to the deliberate release-candidate compatibility path, preserving the existing six-job matrix and avoiding routine duplicate execution.
- Kept `v0.1.0-alpha.1` unpublished; no package, tag, release, permanent npm token or Trusted Publisher claim was created by this batch.

## Unreleased — Phase 05.5 final closure

- Confirmed CI run 52136775542 on `8e086bb` passed the complete six-job native tarball installation matrix and confirmed CodeQL run 52136775540 passed.
- Confirmed the current Codecov Patch is 92.36% against the automatic 91.29% target; the prior 95.45% value is historical.
- Reran only the failed integration-gate job after its initial timing race with CI completion; the gate then passed.
- Reconciled the documented npm-release environment, Free npm organization state, direct/transitive license review and unpublished-package boundary. No npm mutation was performed.

## 2026-12-27 — v0.1.0-alpha.1 public alpha

- Published `@nexotiva/nexotarget-schemas`, `@nexotiva/nexotarget-core`, `@nexotiva/nexotarget-sdk` and `@nexotiva/nexotarget-cli` at `0.1.0-alpha.1` with the `alpha` dist-tag.
- Confirmed public npm integrity metadata and Sigstore/SLSA provenance for each package.
- Removed the temporary GitHub environment secret and revoked the bootstrap npm credential after publication.
- Replaced the temporary token path with an OIDC-only release workflow and a propagation-aware verifier; npm Trusted Publisher entries remain an administrative prerequisite.
- Administrative follow-up: remove the accidental `latest` pointers and decide whether the earlier `0.0.0-stage` placeholders meet npm's unpublish policy. No version is reused.


## v0.1.0-alpha.2 preparation

The next public Alpha candidate updates all four packages to `0.1.0-alpha.2`. It corrects SonarQube `javascript:S8786` in `scripts/release-dry-run.mjs` with bounded ordered output checks, adds focused regressions and derives release tarball names from the reviewed `RELEASE_VERSION` artifact. The published `0.1.0-alpha.1` remains immutable.

Validation remains on `dev` only. The release workflow preserves the protected `npm-release` environment, job-scoped OIDC, npm provenance, SHA-256 verification and the explicit `alpha` dist-tag. It does not move or remove `latest` automatically. No alpha.2 publication, tag, GitHub Release, token, secret, bypass or merge to `main` is part of this preparation.
