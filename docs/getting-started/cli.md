# CLI preview — Phase 04

Private, workspace-local pre-alpha candidate. It is not a published npm package or a general execution tool. Use the reviewed lockfile and Node.js 24 or 26; the complete platform matrix is still pending.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm cli --help
pnpm cli doctor
pnpm cli demo
pnpm cli demo --format json
pnpm cli --version
```

Doctor defaults to offline. With no configuration it reports missing prerequisites as WARN and skips live checks; this is not a successful target verification. It reports PASS/WARN/FAIL/SKIP per diagnostic, with stable identifiers and fixed English remediation messages. JSON output is one object with schemaVersion 1, kind doctor, checks, operationExecuted=false and exitCode. 0 means no failed required diagnostic (warnings may remain), 1 means a failed diagnostic, and 2 means malformed invocation/internal error. It does not inspect .env files, arbitrary directories or secret stores. Credentials are checked only for presence/valid scalar shape; no values, hosts or paths are printed. No automatic repair or mutation.

```sh
pnpm cli init
pnpm cli doctor --config ./nexotarget.local.json
pnpm cli doctor --config ./nexotarget.local.json --format json
```

Init explicitly creates an incomplete non-secret template at the ignored path nexotarget.local.json (or --config PATH). It never overwrites a file, creates trust or contacts a provider. Doctor reports the incomplete template as invalid until an independent operator supplies all required fields. Protect the file and every parent directory from untrusted writers (POSIX ownership/mode; Windows protected ACLs/non-reparse paths). The shared descriptor-bound reader is limited to 128 KiB; it does not replace OS isolation.

## Independently prepared configuration

The root object must contain exactly schemaVersion:1, principalId, policy, grant, actualHandle, registrations. Policy and Grant use the canonical [contracts](../architecture/contracts.md); policy revisionDigest is the SDK policyDigest of the policy without that digest field. The independent operator supplies the principal, policy, grant, grant validity, exact physical registrations and actual handle. The CLI will not generate an authorized grant, auto-enroll, accept evidence from a file or select the actual handle from request arguments. Use Phase 02 [registration examples](phase02-lab.md) for independently enrolled identity fields, absolute pinned CA path/digest and dedicated non-admin probe role `nexotarget_probe`. Each registration additionally declares passwordEnv (NEXOTARGET_..._PASSWORD) and for Neon apiKeyEnv (NEXOTARGET_..._API_KEY); never place their values in JSON. All registrations must map to unique entries in the trusted policy inventory. The config shape is not authentication: only a separate trusted operator/supervisor may supply it. Do not allow an agent to choose its configuration, actual route, policy, grant, secrets or process environment.

```sh
pnpm cli check --config ./nexotarget.local.json --environment staging --resource lab-db --operation read_metadata --format json
```

Check defaults to enforce-mode advisory verification and offline evidence unavailable. It cannot return ALLOW from configuration alone. Explicit observe mode preserves the existing SDK exit semantics (a valid observed DENY can return 0; errors return 2); consumers must inspect the decision and enforcement fields. Machine output is the existing Result v1; malformed command-line options return a fixed stderr usage error and exit 2. Only read_metadata and apply_reviewed_migration are modeled; other operation classes are rejected without a live probe. No SQL or execution argument is accepted.

## Optional live advisory check (operator only)

Use an independently enrolled **disposable** non-production target and restricted probe role. Set NEXOTARGET_OPERATOR_CONFIG to its absolute protected path and NEXOTARGET_DISPOSABLE_ONLY=YES in the separate operator environment, along with only the required credential variables. Do not supply --config for live mode. Disable neither TLS nor SCRAM. Do not use the completed Phase 03 writer lab or any production/shared data for fresh tests. Live mode uses the existing bounded read-only SDK resolver, never the protected writer. The CLI rejects production and unknown registered routes before connecting. Doctor skips the probe if its prerequisite diagnostics fail, including registered identity mismatch. Check may resolve an independently registered alternative development target to produce the existing advisory mismatch result. No execution is authorized by either command.

```sh
pnpm cli doctor --live --format json
pnpm cli check --live --environment staging --resource lab-db --operation read_metadata --format json
```

No cloud credentials or live cloud calls are used by automated CLI tests; they use synthetic resolver ports. The existing PostgreSQL CI integration remains the real transport test. The completed Neon Phase 03 evidence is retained and is not reset or repeated. The separate [protected run command](protected-run.md) is now implemented as an operator-only one-shot handoff; it is not an advisory check or a general execution interface. No arbitrary shell/SQL, telemetry, hosted service, public CLI distribution or release is authorized.

## Validation evidence

On 2026-12-26 [CI 52000397819](https://github.com/nexotiva/nexotarget/actions/runs/52000397819) passed on Ubuntu/Node 24 at technical revision `e22f67e5ec006efcc2f71d0c55bedd6fe5835469`: 182 product tests (including 18 CLI regressions) plus 14 policy tests, 196 total; frozen installation, generated schemas and lockfile consistency, disposable real PostgreSQL integration including protected execution/replay, Git fixture, and dependency audit (no known vulnerabilities found). [CodeQL 52000397811](https://github.com/nexotiva/nexotarget/actions/runs/52000397811) targets the same revision. The corresponding CodeQL analysis completed successfully and the maintainer confirmed zero open alerts after reviewing the latest run. This alert count is maintainer-reported, not independently retrieved through the connector. CLI live-mode tests use synthetic ports; no new live Neon CLI acceptance is claimed. Final compatibility and release gates are unchanged. No new cloud resources, workflow changes or manual reruns.

### Phase 04.1 — Functional acceptance (2026-12-26)

On 2026-12-26 the maintainer reported a successful Windows PowerShell smoke test of `pnpm cli doctor`, `pnpm cli doctor --format json` and `pnpm cli demo`. Doctor reported runtime PASS, missing configuration WARN and seven prerequisite/live checks SKIP; both output formats returned exit code 0 and no operation executed. The synthetic demo returned ALLOW/POLICY_MATCH for staging and DENY/TARGET_MISMATCH for the wrong destination, explicitly without real resources, credentials or execution. These results match the documented offline behavior. The maintainer also confirmed zero open alerts after [CodeQL 52000397811](https://github.com/nexotiva/nexotarget/actions/runs/52000397811), whose successful conclusion was verified through GitHub. Combined with [CI 52000397819](https://github.com/nexotiva/nexotarget/actions/runs/52000397819) (196 tests), this accepts Phase 04.1 for its private workspace-local scope. The Windows smoke test is maintainer-reported; it does not establish full Windows compatibility, real CLI Neon connectivity, or production readiness. CLI live-mode regression tests remain synthetic; the completed Phase 03 Neon lab is not repeated. The mandatory final six-job compatibility matrix, main integration and distribution gates remain unchanged. Phase 04.2 GitHub Action development is next, awaiting separate maintainer authorization.
