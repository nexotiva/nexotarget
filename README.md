# NexoTarget

[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18723/badge)](https://www.bestpractices.dev/projects/18723)
[![OpenSSF Baseline Level 1](https://www.bestpractices.dev/projects/18723/baseline-1/badge)](https://www.bestpractices.dev/en/projects/18723/baseline-1)

**Verify before you execute.**

Execution target verification for developers, AI agents and automation.

> **Pre-alpha:** only the decision model and contracts exist. No adapter, CLI, protected executor, package or release is available. Do not rely on this code to protect real infrastructure.

NexoTarget compares operator-authorized intent with a resolved resource identity, trusted policy and evidence. Even an ALLOW from the current decision engine is advisory: it does not authorize execution.

The first planned demonstration is a reviewed PostgreSQL migration intended for staging with a connection pointing to production. A future isolated executor must reject the mismatch without writing to either database.

## Foundation milestone

Phase 01 technical foundation validated on Linux, macOS and Windows with Node.js 24 and 26 using frozen dependencies. The [final CI run](https://github.com/nexotiva/nexotarget/actions/runs/51892118343) passed all six jobs, including the primary runner's 74-test suite, generated-schema check and dependency audit. This is an internal advisory foundation, not a product release or enforcement guarantee.

## Development

Use Node.js 24 or 26 and pnpm 10.24.0. Dependencies are pinned in the reviewed pnpm lockfile. Use frozen installs; never bypass lockfile validation.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm check
pnpm schema
```

Development takes place on `dev`; validated changes enter `main` by pull request. Do not create feature branches in this repository.

Generated [request](packages/schemas/json-schema/request.schema.json) and [result](packages/schemas/json-schema/result.schema.json) schemas are available for tooling; they do not grant execution authority.

Start with the [quickstart and synthetic demo](docs/getting-started/quickstart.md), [API and reason codes](docs/architecture/api.md) and [release policy](docs/release-policy.md). To report bugs or request improvements, use [GitHub Issues](https://github.com/nexotiva/nexotarget/issues/new/choose); see SECURITY.md for private reports.

See [roadmap](ROADMAP.md), [status](PROJECT_STATUS.md), [security boundaries](docs/security/trust-boundaries.md), [contribution guide](CONTRIBUTING.md), [security policy](SECURITY.md) and [open source recognition plan](docs/security/recognition.md).

Apache-2.0. Open source by [Nexotiva](https://nexotiva.com.br).

### CI policy

Routine code changes run one Linux / Node 24 validation. The `dev` push is the single source of CI for upstream changes; PRs into `main` and pushes to `main` do not duplicate the same suite. External PRs into `dev` receive their own validation. Markdown-only changes do not trigger the suite. Full Node 24/26 and Linux/macOS/Windows coverage is required at milestones, runtime or dependency changes, and before the first foundation merge; request it with `[ci full]` in a trusted `dev` commit or the manual compatibility input when available. See [CI policy](docs/architecture/ci.md).


Phase 01.1 [CI](https://github.com/nexotiva/nexotarget/actions/runs/51894933313) passed 80/80 shared tests on Ubuntu/Node 24, with frozen installation, schema consistency and no known vulnerabilities reported by the dependency audit. Native coverage of the three compiled workspace index modules was 100% lines, 100% functions and 93.94% branches. [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/51894933371) completed and uploaded SARIF results; the maintainer reported zero open alerts on dev after reviewing the alert view. Both runs evaluated commit `85ab8e301153487ca041283c1b2d18a61eac04f6`. No full compatibility matrix was repeated for this test/documentation change.

Security analysis: CodeQL is configured on relevant dev source changes and on demand. Run `pnpm demo` after the build for an offline synthetic example. To measure coverage use `pnpm build` then `pnpm test:coverage` instead of rerunning the same suite. OpenSSF Best Practices Passing awarded (maintainer received the award notice on 2026-12-26); see [project 18723](https://www.bestpractices.dev/en/projects/18723) for the live status. The badge recognizes reported practices and does not certify production readiness or the absence of vulnerabilities. See [criteria evidence](docs/security/openssf-passing.md).

## Phase 01.2 — Consolidation

Both permanent branches are protected against deletion and force pushes. The [CI policy](docs/architecture/ci.md) describes the lightweight integration-evidence check and contribution DCO workflow. Policy helper tests passed on the initial candidate; the medium CodeQL finding remediation passed CI and a fresh scan; alert closure was confirmed by the maintainer. Required ruleset enforcement must be confirmed after live checks are observed. See the [OSPS Baseline worksheet](docs/security/openssf-baseline.md), [Scorecard snapshot plan](docs/security/scorecard-assessment.md), [Phase 01 completion checklist](docs/phase-01-completion.md) and [Phase 02 specification](docs/phase-02-specification.md). No additional award or release is claimed.

Phase 01.2 validation (2026-12-26): [CI run 51960220282](https://github.com/nexotiva/nexotarget/actions/runs/51960220282), attempt 2, passed all six OS/Node combinations at `875630ccb1149aed994f0b6cd11e05659579f91c`. Primary logs report 80 product tests and 10 policy tests passed, schema/lockfile consistency and no known dependency vulnerabilities. The initial macOS/24 job was cancelled before steps ran; the rerun succeeded. [CodeQL run 51960220280](https://github.com/nexotiva/nexotarget/actions/runs/51960220280) completed and uploaded SARIF at the same revision; the maintainer screenshot then showed one open medium finding on dev, #1, File data in outbound network request, scripts/pr-policy.mjs:135. This is not evidence of actual secret exfiltration. [Scorecard run 51960220453](https://github.com/nexotiva/nexotarget/actions/runs/51960220453) scored the preceding main revision 6.4/10.

Remediation candidate: remove filesystem event reads; accept only the three event scalars (PR number, base SHA, head SHA) via workflow env, validate their format and repository/event, verify the current PR against the snapshot, restrict outbound GETs to explicit GitHub API paths with a fixed HTTPS repository origin and no redirects, and reject a changed DCO base. Four new regression cases cover input validation, stale PRs, API path restrictions and DCO base changes. No rule suppression or dismissal. Run routine CI and CodeQL on this revision; the preceding full matrix remains evidence for unchanged product/runtime/dependency inputs. Do not claim this finding is closed until the new alert view confirms remediation.

Remediation validation (2026-12-26): [CI 51966253756](https://github.com/nexotiva/nexotarget/actions/runs/51966253756) succeeded at `954f9edb870ce6734dc57999602e13fad065a51a` on Ubuntu/Node 24. The log confirms 80 product tests, 14 policy tests, frozen dependency install, schema consistency and no known dependency vulnerabilities. [CodeQL 51966253647](https://github.com/nexotiva/nexotarget/actions/runs/51966253647) succeeded and uploaded SARIF for that exact revision. The earlier six-platform matrix remains evidence for the unchanged product and dependency tree. The connector cannot access the private alert list; the maintainer subsequently confirmed 0 open and 1 closed on dev. No additional badge or release is claimed.

On 2026-12-26, after remediation CI 51966253756 and CodeQL 51966253647 at `954f9edb870ce6734dc57999602e13fad065a51a`, the maintainer confirmed the dev alert view showed 0 open and 1 closed alert. Closure is maintainer-confirmed, not independently inspected through the connector; no alert dismissal was performed by the automation. The product/dependency/runtime inputs remain unchanged from the successful six-job matrix. Only allowlisted documentation changed after the remediation validation. Live PR check and required-rule enforcement remain separate acceptance steps.

The validated consolidation was integrated through [PR #6](https://github.com/nexotiva/nexotarget/pull/6). Live integration check verification and required ruleset enforcement are tracked in the completion checklist.


## OpenSSF Baseline Level 1 assessment

The repository evidence worksheet now matches criteria version v2026.08.28 and records each of the 24 controls, including the distinction between public verification and maintainer-confirmed administrative settings: [Baseline evidence worksheet](docs/security/openssf-baseline.md). The authenticated form was submitted successfully and the official Baseline Level 1 badge is now public: https://www.bestpractices.dev/en/projects/18723/baseline-1 The existing OpenSSF Best Practices Passing badge remains unchanged.
\n\nBaseline Level 1 awarded on 2026-12-26 under criteria v2026.08.28. The official badge is linked above; Passing remains active at https://www.bestpractices.dev/en/projects/18723/passing.\n