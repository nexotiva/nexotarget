# Adversarial tests and coverage

Phase 05 adds bounded, deterministic generated cases to the existing shared security and protected-run registrars. The same tests run in Vitest and Node native coverage; existing cases remain registered. No new runtime or test dependency.

| New test group | Generated inputs | Invariant |
| --- | ---: | --- |
| Malformed advisory requests | 256 | Invalid request, no execution permission, redaction and stable output |
| Valid-shaped scope, identity and time mismatches | 256 | Positive control permits advisory match; mismatches and production writes deny; no mutation |
| Protected envelopes and malformed UTF-8 | 160 | Invalid envelope before worker handoff; zero launches |
| Contradictory worker replies | 64 | Unconfirmed outcome, unknown execution status, no retry, redaction |

Total: 736 generated inputs across four new registered tests, using two fixed nonzero xorshift32 seeds with bounded lengths and iteration counts. Each case is reproducible; an assertion failure identifies its seed and case where applicable. Inputs are synthetic; the protected run tests use isolated temporary config and mock the launch. No provider access, live signing keys or production operations. This is a practical mutation/property-testing baseline, not a claim of exhaustive fuzzing or a guarantee of Scorecard detection. Extend it based on observed gaps and preserve minimized regressions.

## Coverage

Use the existing native runner to measure coverage without running Vitest again for the same cases:

```sh
pnpm build
pnpm test:coverage
```

The CI marker for this batch uses the existing primary Ubuntu/Node 24 coverage step in place of Vitest; governance, schema consistency, disposable PostgreSQL/Git integration, Action refusal and dependency audit still run. CodeQL is separate. The native coverage report covers the included compiled package JavaScript files observed by Node's test coverage instrumentation. Inventory any unreported entrypoints/modules and record them separately; never claim the reported percentage represents every line in the repository or every external/child process path. Record lines, branches, functions, actual files and test count at the validated revision. Do not set a percentage target before understanding gaps.

## Verified baseline — 2026-12-27 UTC

[CI 52048805507](https://github.com/nexotiva/nexotarget/actions/runs/52048805507) at `7d3186f91c7dc3c8ffb21295bade199121f31e51`: 225 product tests passed (including all four new seeded groups), 15 governance tests passed, zero failures/skips in the two native test suites. Schema/lockfile, disposable PostgreSQL/Git and actual Action refusal checks passed; no known dependency vulnerabilities were reported. CodeQL execution succeeded in [52048805538](https://github.com/nexotiva/nexotarget/actions/runs/52048805538).

| Metric | Native runner result |
| --- | ---: |
| Lines | 84.90% |
| Branches | 87.00% |
| Functions | 83.33% |
| Reported compiled package files | 17 of 20 source-module counterparts |

The compiled-module denominator excludes unreported `packages/cli/dist/claude-hook-bin.js`, `packages/cli/dist/protected-worker-bin.js`, and `packages/schemas/dist/generate.js`. These are not counted as covered. Separate subprocess and database integration evidence does not automatically enter the native coverage summary. Do not claim 84.90% statement coverage of the whole repository or Silver eligibility.

| Priority module | Reported line coverage | Review |
| --- | ---: | --- |
| SDK native ports | 32.35% | Credential handling, TLS and failure paths; include disposable integration coverage |
| SDK Git context | 45.83% | Detached and malformed context, failure and timeout cases |
| SDK protected executor | 56.65% | Reconciliation, transaction and uncertainty paths; existing live fixtures are separate |
| CLI Action entrypoint | 69.23% | Output/error paths |
| CLI protected run | 78.81% | Fixed child process and transport failure handling |

Do not add meaningless assertions to chase percentages. Prioritize behavior, include omitted modules in an explicit denominator, and measure statement coverage with a reviewed FLOSS tool when required. See [project status](../../PROJECT_STATUS.md) and [phase plan](../phase-05-plan.md).

## Second Phase 05 candidate — complete source-inventory coverage

The previous 17-module compiled report remains historical. The new candidate adds compiler source maps and a native Node LCOV reporter, with a gate that compares the reported source paths to every tracked package TypeScript module. The native trace may also contain compiled records from subprocesses; these are explicitly excluded from the source-only output rather than silently counted twice. If any source record is missing or malformed, no uploadable source report is produced. This is line/branch/function coverage, not Istanbul statement coverage or proof of OpenSSF Silver eligibility.

Run a reviewed checkout:

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm test:coverage
```

The script writes coverage/native.lcov and, only after inventory validation, coverage/lcov.info (both ignored by Git). The local run does not provision a database. The CI coverage job explicitly opts in to the existing unprivileged, loopback-only PostgreSQL fixture, including actual TLS, protected transaction, concurrent replay, independent ledger/table checks and Git-independent schema generation. The existing Git fixture has moved into the shared platform registrars, so every supported OS/runtime exercises clean, dirty, detached and refusal behavior. New tests check native catalog row cardinality, CA size/digest and invalid input rejection, executor credential-reader failure, actual worker and hook entrypoint refusals and Action output failure. A real supervisor regression verifies that Node's automatic coverage-directory propagation does not reach the privileged worker. Production runtime receives no test-only instrumentation setting; separately executed disposable worker tests contribute bounded refusal coverage. Actual worker commit/replay behavior is validated in the integration fixture, not assumed to be included in source coverage.

Primary validation completed successfully; see the exact run and metrics below. Full platform compatibility remains a separate gate. Codecov/SonarQube Cloud enrollment and reporting configuration are separate; no credentials, raw process coverage data or reports have been uploaded to them.

### Verified second candidate — source-mapped report

Technical revision [5a0dfcc](https://github.com/nexotiva/nexotarget/commit/5a0dfcc06cd354c9fe6cc680883ff3ba3481a955). [Primary CI](https://github.com/nexotiva/nexotarget/actions/runs/52051357646/job/160942931474) passed on Node 24 / Ubuntu. Shared product suite: 236 tests (11 additions), plus 2 coverage-specific checks for deterministic schema regeneration and the actual disposable PostgreSQL fixture. Governance suite: 15 tests. Total 253 registered passing checks/tests; no failures or skips in these native suites. Real TLS, concurrent approval replay and independent durable ledger/table checks, Action refusal, schema/lockfile consistency and dependency audit passed. [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/52051357701) execution succeeded. The alert list still requires review.

| Native TypeScript coverage metric | Hits / total | Result |
| --- | ---: | ---: |
| Tracked package modules | 20 / 20 | Complete file inventory |
| Lines | 1348 / 1371 | 98.32% |
| Branches | 892 / 1005 | 88.76% |
| Functions | 167 / 182 | 91.76% |
| Unmapped compiled records | 0 | None excluded |

The report uses native V8 source mapping with inline public TypeScript sources. It is not directly comparable to the prior 17-module compiled denominator, does not establish statement coverage, and does not establish whole-repository coverage. In particular, direct worker refusal tests contribute entrypoint coverage, while actual protected worker execution is intentionally not instrumented and is verified independently in the disposable fixture. Do not interpret a line percentage of 100 as exhaustive behavior coverage. The source-only LCOV was produced in the runner; no raw process coverage or report has been uploaded to an external service.

Remaining priorities from the actual report include hook startup/shutdown paths (25% branches), CLI binary (50% branches), SDK index (71.43% branches), protected configuration (78.33% branches), executor (80.39% branches) and native HTTPS failure paths. Add meaningful offline/disposable regressions, and evaluate a reviewed statement-coverage tool with a frozen dependency lockfile when accessible. No external Neon lab repetition. All six Linux, Windows and macOS Node 24/26 jobs passed in CI attempt 2. The isolated macOS/24 retry passed 236 shared tests across nine test files ([job](https://github.com/nexotiva/nexotarget/actions/runs/52051357646/job/160949229973)); the five previously successful jobs were preserved.
