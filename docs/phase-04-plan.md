# Phase 04 — MVP scope and acceptance

Make NexoTarget useful to developers, automation and cooperative coding agents without enlarging the protected execution boundary. The full previous plan is archived in the [immutable history](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/docs/phase-04-plan.md). Current progress: [project status](../PROJECT_STATUS.md).

| Stage | Delivery | Acceptance |
| --- | --- | --- |
| 04.1 | Doctor-first CLI, init, check, demo, help/version | Offline diagnostics, canonical advisory result, refusal and redaction tests; accepted |
| 04.2 | Source-based GitHub Action | Trusted CI, fixed enforce check, no secrets to untrusted code, refusal tested; accepted |
| 04.3 | Cooperative native HTTP hook | Exact typed mapping, ask/deny, server-off fail-closed Windows VS Code smoke; accepted for tested scope |
| 04.4 | One-shot protected run | Independent approval, fixed worker, bounded private handoff, uncertainty/replay handling; implementation and automated integration passed |
| 04.5 | Developer experience and consolidation | Quickstart, docs, static truthful badges, full matrix and security evidence; implemented, final maintainer acceptance pending |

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
- [ ] Maintainer reviewed latest alert view and confirmed or remediated findings.
- [ ] Maintainer final offline smoke recorded.
- [x] Maintainer explicitly authorized synchronization of the validated pre-alpha source on 2026-12-26, after disclosure of the remaining manual evidence.
- Source integration status: [PR #12](https://github.com/nexotiva/nexotarget/pull/12) records the actual merge and mandatory integration check.

For this source-only integration, the maintainer's direction permits merging the unchanged, automatically validated technical tree under the existing GitHub rules. This does not record either manual test as passed or close formal acceptance. Both manual items remain required before alpha release; no branch-rule change, bypass or publication is authorized.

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

A auditoria de segurança atual está em [phase-04-alert-audit.md](security/phase-04-alert-audit.md). O smoke test Linux foi registrado e os cinco alertas conhecidos foram investigados individualmente. A aceitação formal continua pendente porque a evidência Windows manual não foi executada e os gates necessários ainda precisam ser confirmados após o tratamento. Os cinco alertas foram tratados individualmente como “False positive” no Code Scanning. A Fase 04 não deve ser marcada como encerrada antes do aceite do mantenedor.
