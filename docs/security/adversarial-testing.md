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

Status: implementation candidate; validation results pending. See [project status](../../PROJECT_STATUS.md) and [phase plan](../phase-05-plan.md).
