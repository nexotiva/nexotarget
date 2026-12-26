# NexoTarget

[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18723/badge)](https://www.bestpractices.dev/projects/18723)
[![OpenSSF Baseline](https://www.bestpractices.dev/projects/18723/baseline)](https://www.bestpractices.dev/projects/18723)

**Verify before you execute.**

Execution target verification for developers, AI agents and automation.

> **Pre-alpha:** the advisory decision model, contracts and Phase 02 operator-side resolver candidate are in development. No public CLI, protected executor, package or release is available. Do not rely on this code to protect real infrastructure.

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

The initial medium CodeQL finding was remediated by removing event-file reads, validating scalar PR metadata and restricting API requests to fixed HTTPS endpoints. [CI 51966253756](https://github.com/nexotiva/nexotarget/actions/runs/51966253756) and [CodeQL 51966253647](https://github.com/nexotiva/nexotarget/actions/runs/51966253647) passed at `954f9edb870ce6734dc57999602e13fad065a51a` (80 product + 14 policy tests, frozen install, schema consistency, no known dependency vulnerabilities reported). The maintainer confirmed 0 open / 1 closed CodeQL alert on dev; private alert state was not independently verified. The earlier [six-job matrix](https://github.com/nexotiva/nexotarget/actions/runs/51960220282) passed at `875630ccb1149aed994f0b6cd11e05659579f91c`; product/runtime/dependency inputs were unchanged by the policy-script remediation. The initial [Scorecard snapshot](https://github.com/nexotiva/nexotarget/actions/runs/51960220453) scored 6.4/10 on preceding main `a6e49690beb66db7abcb7066b747e1c91b2fd6a7`, not on the current revision.

The integration gate was validated in [run 51968616203](https://github.com/nexotiva/nexotarget/actions/runs/51968616203) and made mandatory on `main` with strict up-to-date enforcement and no bypass actors. [PR #7](https://github.com/nexotiva/nexotarget/pull/7) merged under these rules. Documentation PRs [#8](https://github.com/nexotiva/nexotarget/pull/8), [#9](https://github.com/nexotiva/nexotarget/pull/9) and [#10](https://github.com/nexotiva/nexotarget/pull/10) also passed the gate (runs 51971173559, 51971321354 and 51971769635). DCO has unit-test evidence but no live contribution PR validation yet.

## OpenSSF recognition

The authenticated Work session reported successful submission of all 24 Baseline Level 1 controls (v2026.08.28) and verification of the award on 2026-12-26. The maintainer's subsequent account screenshot confirms Passing, but does not show Baseline status. The follow-up reviewer could not retrieve project 18723's live Baseline page or SVG independently. The [official live Baseline badge](https://www.bestpractices.dev/projects/18723/baseline) is authoritative for current status; see [OpenSSF's embedding guide](https://openssf.org/blog/2026/02/25/getting-an-openssf-baseline-badge-with-the-best-practices-badge-system/). Do not represent a reported-practices badge as an independent security audit or a production-readiness guarantee.

See the [Baseline evidence worksheet](docs/security/openssf-baseline.md), [Scorecard assessment](docs/security/scorecard-assessment.md), [completion checklist](docs/phase-01-completion.md) and [Phase 02 specification](docs/phase-02-specification.md). Remaining: reconcile private founder documents outside the public repository; exercise DCO on a genuine contribution PR when available; revisit release-conditioned controls and namespace/trademark checks before distribution. No release is authorized. Phase 03 development on dev is now authorized; see below.

## Phase 02 — Resolver candidate

Operator-side PostgreSQL and Neon target resolution and supplementary Git context are implemented as a candidate on `dev`. The database transport now uses a pinned pure-JavaScript driver, so users only need Node.js and pnpm; no PostgreSQL installation or admin access. The live Neon lab still requires operator-owned credentials and independently enrolled targets. The new driver has passed the primary CI integration and the maintainer's live Neon lab. See [resolver design](docs/architecture/resolvers.md) and [disposable lab instructions](docs/getting-started/phase02-lab.md). This remains advisory only: no protected execution, release or production connection.

Use the repository's [automated Neon lab setup](docs/getting-started/phase02-lab.md#automated-lab-no-postgresql-installation) with a project-scoped key stored locally. Never send the key to an agent or commit it.

At candidate commit `4a55cf426b49e80cff996716cde785bc5dfb64eb`, [CI 51986888068](https://github.com/nexotiva/nexotarget/actions/runs/51986888068) recorded 127 product tests, 14 policy tests, frozen install, schema consistency, disposable PostgreSQL TLS/identity/no-write integration (including strict authentication), Git context integration and no known dependency vulnerabilities on the primary Ubuntu/Node 24 job. 4 of six compatibility jobs passed (validate (ubuntu-latest, 24); validate (windows-latest, 24); validate (ubuntu-latest, 26); validate (windows-latest, 26)). Remaining: validate (macos-latest, 24): queued; validate (macos-latest, 26): queued. [CodeQL 51986888073](https://github.com/nexotiva/nexotarget/actions/runs/51986888073) completed successfully on the same commit. The maintainer's authenticated dev CodeQL screenshot on 2026-12-26 showed 0 open and 1 closed alert (#1, medium, fixed rather than dismissed); the connector could not independently retrieve the private alert list.

On 2026-12-26, the maintainer provided the sanitized output of the live Neon disposable lab on Windows, using the integrated JavaScript driver without an external psql installation. Both provider metadata checks succeeded. The intended staging target returned ALLOW/POLICY_MATCH; the other disposable target, labeled fictional production, returned DENY/TARGET_MISMATCH. Both results reported protectionLevel=verification, enforcement=false, executionPermitted=false and operationExecuted=false. The helper ended with `Neon disposable lab: PASS. No operation executed.` This is operator-reported live evidence, not an independently rerun test or a protected-execution guarantee. Both disposable computes were subsequently confirmed idle via the Neon connector. No production data, credentials or operator machine paths are recorded.

Phase 02 formal integration remains pending until all mandatory checks pass and the maintainer authorizes the merge.

## Phase 03 — Protected executor candidate

On 2026-12-26 the maintainer authorized development of Phase 03 on `dev` while the Phase 02 macOS compatibility jobs remain unavailable. CI 51986888068 passed the four Linux/Windows Node 24/26 jobs; the macOS jobs had no assigned runner or executed steps. The third attempt still showed macOS/24 cancelled and macOS/26 queued. This is an outstanding infrastructure validation gap, not a code failure or macOS support claim. The new development iteration uses the routine Ubuntu/24 CI and CodeQL; the pending historical run may be superseded by the dev push's normal concurrency policy. Full six-job evidence on the final technical tree is mandatory before main integration/release; no modification of the existing integration gate or paid resource use.

Phase 03 candidate implements independent Ed25519 approval of a canonical typed artifact, exact policy/principal/target/expiry binding, direct same-transaction metadata revalidation, production denial, a dedicated non-admin writer, atomic append-only approval ledger, narrowly scoped create-empty-table DDL in an isolated sandbox schema, and distinct committed/blocked/failed/indeterminate outcomes. A reference one-shot worker accepts only an untrusted request/artifact/signed approval envelope; trusted setup stays under a separate operator identity. Existing advisory Result v1, request schema, TLS/strict SCRAM and free-tier policy remain unchanged. Unit/negative and disposable PostgreSQL integration tests passed on the primary routine CI. Live Neon mutation remains untested and no cloud lab or production resource has been modified. See [Phase 03 specification](docs/phase-03-specification.md).

### Phase 03 functional validation

On 2026-12-26, [routine CI 51991092875](https://github.com/nexotiva/nexotarget/actions/runs/51991092875) completed successfully at `1002e8e704766b7a001d1b1d76b7a93b42e2fb3e` on Ubuntu / Node 24. Primary job logs confirm 152 product tests (including 25 new cases), 14 policy tests, frozen installation, unchanged generated request/advisory-result schemas and no known dependency vulnerabilities. The isolated real PostgreSQL integration confirmed the Phase 02 resolver and TLS checks, wrong target and forged approval denial, exactly one commit with a separate worker participating in concurrent approval consumption, subsequent replay denial, duplicate-DDL failure handled without retry, and independent administrator verification of exactly one empty table and one durable approval record in staging, zero in the wrong destination, with both pre-existing sentinels unchanged. Disposable Git checks passed. The initial [CI 51990986451](https://github.com/nexotiva/nexotarget/actions/runs/51990986451) compiled successfully but had two failing legacy setup-error assertions; the sanitized messages were restored without weakening the tests, then the full routine job passed. [CodeQL 51991092881](https://github.com/nexotiva/nexotarget/actions/runs/51991092881) targets the same corrected revision. CodeQL completed successfully on the exact revision; private alert review remains maintainer-only and must be confirmed.

Historical Phase 02 macOS attempt 3 was superseded by the normal dev concurrency policy. Linux and Windows results remain historical evidence for Phase 02 only. Final six-job compatibility on the eventual integration tree, maintainer security review and approved integration remain required. No workflow or ruleset changed, no new package dependency, no paid service and no live Neon write. The automated protected PostgreSQL demonstration is accepted as functional evidence, not a production/Neon write guarantee.

### Phase 03 security review

On 2026-12-26 the maintainer's authenticated CodeQL screenshot showed 1 open / 1 closed alert on dev. New alert #2, High, Potential file system race condition, was reported in examples/phase03-executor.mjs:27. The previous stat(path) then readFile(path) performed two pathname lookups. This could validate one file and read a replacement; the screenshot does not establish exploitation. Remediation: open the operator-owned file once and validate/read the same descriptor; use bounded positional reads (128 KiB + one byte), compare descriptor identity/version/size before and after reading, require valid UTF-8 JSON object, close in finally, reject POSIX final-component symlinks and group/other-writable or unexpected-owner files, and avoid blocking on POSIX FIFOs. Windows depends on operator-protected path and ACLs; no claim of equivalent symlink/ownership enforcement. Protect all parent directories, configuration, worker identity and credentials against untrusted writers; use immutable configuration per invocation. No suppression, dismissal, gate change or dependency change. Six regression cases cover valid config, invalid files/path/encoding, exact size limit, deterministic pathname replacement, growth during read, and POSIX symlink/write permission rejection. Fresh routine CI and CodeQL plus maintainer confirmation of alert closure are required.

Remediation validation (2026-12-26): [CI 51992258132](https://github.com/nexotiva/nexotarget/actions/runs/51992258132) passed at `04b2a0350fb158e10a1ad030bee1ed70a2312977` (Ubuntu/Node 24): 158 product tests, including all six new descriptor-bound config regressions, 14 policy tests, frozen dependency install, schema consistency, disposable PostgreSQL protected-executor/ledger and Git integration, independently unchanged wrong target, and no known dependency vulnerabilities reported. [CodeQL 51992258137](https://github.com/nexotiva/nexotarget/actions/runs/51992258137) analyzes that exact revision. CodeQL status at evidence capture: in_progress. Completion and maintainer confirmation of alert #2 closure are required. No new dependency, paid service, production connection, gate change or merge; final compatibility and live Neon writer validation remain pending.

On 2026-12-26 the maintainer supplied a dev CodeQL screenshot confirming alerts #1 and #2 closed as fixed and a new High alert #3 (Potential file system race condition, Test) at tests/executor-cases.mjs:49. CodeQL run 51992258137 completed successfully, but that is analysis completion, not a clean alert list. The reported test deliberately replaced the configuration pathname. To retain the regression without a pathname check/use sequence, prepare the original and replacement files exclusively via descriptors before opening the original; on POSIX perform a single atomic rename of the prepared replacement over the original, then verify the already-open descriptor still yields the original content. Mutate the growing-file fixture through its existing descriptor, create an independent oversized fixture, and set unsafe fixture permissions through a descriptor. No test removed, no query suppressed, no alert dismissed, no product executor changes. Windows still requires ACL protection; the rename regression exercises POSIX only. Fresh routine CI, CodeQL and maintainer-confirmed closure of #3 remain required.

Alert #3 remediation validation (2026-12-26): [CI 51994435675](https://github.com/nexotiva/nexotarget/actions/runs/51994435675) passed at `90d1361c5317f4be859485b46521b3456b072971` on Ubuntu/Node 24: all 158 product tests and 14 policy tests, frozen install, schema consistency, disposable PostgreSQL protected execution/ledger and Git integration, unchanged wrong target, and dependency audit (no known vulnerabilities reported). The six configuration regressions remain intact. [CodeQL 51994435581](https://github.com/nexotiva/nexotarget/actions/runs/51994435581) analyzes the same revision. CodeQL analysis is not yet confirmed complete; maintainer confirmation of alert #3 closure remains required. No production change, gate modification, new dependency, paid resource or merge.
