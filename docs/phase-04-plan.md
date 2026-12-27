# Phase 04 — MVP scope and acceptance

Make NexoTarget useful to developers, automation and cooperative coding agents without enlarging the protected execution boundary. The full previous plan is archived in the [immutable history](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/docs/phase-04-plan.md). Current progress: [project status](../PROJECT_STATUS.md).

| Stage | Delivery | Acceptance |
| --- | --- | --- |
| 04.1 | Doctor-first CLI, init, check, demo, help/version | Offline diagnostics, canonical advisory result, refusal and redaction tests; accepted |
| 04.2 | Source-based GitHub Action | Trusted CI, fixed enforce check, no secrets to untrusted code, refusal tested; accepted |
| 04.3 | Cooperative native HTTP hook | Exact typed mapping, ask/deny, server-off fail-closed Windows VS Code smoke; accepted for tested scope |
| 04.4 | One-shot protected run | Independent approval, fixed worker, bounded private handoff, uncertainty/replay handling; implementation and automated integration passed |
| 04.5 | Developer experience and consolidation | Quickstart, docs, static truthful badges, full matrix and security evidence; implemented, maintainer-accepted 2026-12-27 |

## CLI command scope and Doctor-first onboarding

| Command | Responsibility |
| --- | --- |
| doctor | Read-only PASS/WARN/FAIL/SKIP diagnostics; offline default, no auto repair |
| init | Exclusively creates an incomplete non-secret template, never grants trust |
| check | Canonical advisory verification; never execution authority |
| demo | Synthetic offline matching and mismatched destinations |
| run --execute | Independent operator-owned one-shot typed handoff; not general execution |

Use [CLI guide](getting-started/cli.md), [protected run](getting-started/protected-run.md), [Action](getting-started/github-action.md), and [Claude Code](getting-started/claude-code.md). No production, generic SQL, arbitrary commands, signer in requester/worker or live external MCP adapter.

## MVP exit criteria and source integration

- [x] Implementation complete and frozen checkout validated.
- [x] Primary automated tests, disposable PostgreSQL/Git integration and dependency audit passed.
- [x] Exact technical tree passed Linux/macOS/Windows × Node 24/26.
- [x] CodeQL execution succeeded.
- [x] Authenticated Work audit reviewed the branch alert views; five known findings individually dispositioned as false positives, with zero open alerts reported. Maintainer accepted the recorded evidence.
- [x] Final offline Linux smoke recorded and accepted alongside existing automated compatibility results; manual Windows smoke not performed.
- [x] Maintainer explicitly authorized synchronization of the validated pre-alpha source on 2026-12-26, after disclosure of the remaining manual evidence.
- Source integration status: [PR #12](https://github.com/nexotiva/nexotarget/pull/12) records the actual merge and mandatory integration check.

For this source-only integration, the maintainer's direction permits merging the unchanged, automatically validated technical tree under the existing GitHub rules. That earlier source integration did not close formal acceptance. Subsequent acceptance on 2026-12-27 is recorded below; no branch-rule change, bypass or publication is authorized.

The [validation record](validation/evidence.md) contains the exact commit, CI links and accepted prior smoke tests. Do not repeat approved Neon or Claude tests without a relevant change. External pilots, namespace/trademark, provenance, release and publication require separate Phase 05 authorization.

## Final maintainer smoke

Use a clean ordinary PowerShell session in a reviewed repository checkout, without loading the laboratory .env or operator secrets. Remove only the process-local protected opt-ins/config selection so the run is explicitly offline:

```powershell
Remove-Item Env:NEXOTARGET_PROTECTED_RUN, Env:NEXOTARGET_DISPOSABLE_ONLY, Env:NEXOTARGET_PHASE04_OPERATOR_CONFIG, Env:NEXOTARGET_OPERATOR_CONFIG -ErrorAction SilentlyContinue
git switch dev
git pull --ff-only origin dev
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
node packages/cli/dist/bin.js --help
node packages/cli/dist/bin.js doctor
node packages/cli/dist/bin.js demo
node packages/cli/dist/bin.js run --execute --format json
$LASTEXITCODE
```

Expected: help lists run; Doctor reports missing config WARN and live SKIP; demo synthetic ALLOW/DENY without execution; run returns NOT_SUBMITTED / OPERATOR_OPT_IN_REQUIRED, operationExecuted false, exit 2. No database needed. Check the [latest CodeQL alerts](https://github.com/nexotiva/nexotarget/security/code-scanning) on dev. Record actual outcomes, not assumed acceptance.


## Auditoria final de alertas — 2026-12-27

A auditoria de segurança atual está em [phase-04-alert-audit.md](security/phase-04-alert-audit.md). O smoke test Linux foi registrado e os cinco alertas conhecidos foram investigados individualmente. All five alerts were individually treated as false positives. On 2026-12-27 the maintainer authorized final Phase 04 acceptance and integration of the audit documentation through PR #21. The Linux Codex Cloud smoke at `aa3a2ead` is accepted together with the existing six-job Linux/macOS/Windows compatibility evidence; no manual Windows smoke is claimed. The authenticated Work audit reported zero open Code Scanning alerts in both branch filters after five individually justified false-positive dispositions. This is not an independent security certification or a zero-vulnerability claim.

The GitHub comparison from `ca8c86f` to `4062acaf` contains only Markdown documentation and the pre-alpha badge SVG; runtime source, tests, scripts, workflows, dependency manifests and lockfile are unchanged. The original 283-check, 6/6 compatibility, CodeQL, Codecov Patch and SonarQube Quality Gate results remain applicable to their unchanged technical scope. CI run [52117908015](https://github.com/nexotiva/nexotarget/actions/runs/52117908015) independently reports success for `aa3a2ead`. Official REUSE 3.3 lint remains historical; the existing `REUSE.toml` annotation covers `docs/**`, root documentation and `assets/**`. No fresh REUSE lint, dependency audit, CodeQL scan, coverage run or live service metric is claimed for this Markdown-only acceptance revision. The prior gate on `4062acaf` passed ([integration gate 52124625979](https://github.com/nexotiva/nexotarget/actions/runs/52124625979/job/161177202637)); the updated PR must pass its own mandatory gate before integration. No duplicate full matrix is needed for this documentation-only change.

The recurring SonarQube Protobuf UTF-8 diagnostic remains an unresolved analysis-integrity limitation; do not assume complete analysis merely from scanner success. Before any Alpha publication, verify current analyzer scope, service status, relevant release-candidate security/compatibility checks and licensing, package namespace, artifact integrity, SBOM and provenance under the release policy. Phase 05.5 release preparation is the next workstream; no npm publication, tag or release is authorized by this acceptance.
