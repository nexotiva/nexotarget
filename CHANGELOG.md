# Changelog

All changes below are unreleased. There are no public package versions or tags.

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
- Restrict operator credentials, fixed execution routes, pinned TLS and descriptor-bound bounded configuration reads.
- Keep advisory ALLOW distinct from execution permission; reject unsupported targets and operations.
- Preserve independent approval, concurrent replay protection, and no automatic retry for uncertain outcomes.
- Fail closed in the advisory Action and configured native Claude hook; no arbitrary SQL or shell.

### Validation
- Final technical candidate: 236 tests in primary CI, 221 product tests per runtime/OS job, six successful compatibility jobs, successful CodeQL execution, disposable PostgreSQL/Git integration and dependency audit without known findings.
- Prior independent disposable Neon functional acceptance remains recorded; no repeat.
- Maintainer authorized synchronization of the validated source through PR #12 under the mandatory integration gate. Final offline smoke and latest CodeQL alert review remain pending for formal acceptance and alpha readiness. Phase 05 implementation authorized; 05.1 started from the integrated source baseline. Added official GitHub CI and CodeQL dev workflow indicators, recorded the recognition inventory and the completed post-integration Scorecard assessment (5.6/10; documented upstream trusted-base checkout false positive and improvement priorities). No release authorized.

Detailed history and security remediation records: [immutable changelog](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/CHANGELOG.md) and [validation evidence](docs/validation/evidence.md).
