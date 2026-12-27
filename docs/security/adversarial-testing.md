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
