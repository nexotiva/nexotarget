<div align="center">

# NexoTarget

### Verify before you execute.

Execution target verification for developers, AI agents and automation.

[![NexoTarget pre-alpha](assets/badges/nexotarget-pre-alpha.svg)](PROJECT_STATUS.md)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18723/badge)](https://www.bestpractices.dev/projects/18723)
[![OSPS Baseline](https://www.bestpractices.dev/projects/18723/baseline)](https://www.bestpractices.dev/projects/18723)
[![REUSE status](https://api.reuse.software/badge/github.com/nexotiva/nexotarget)](https://api.reuse.software/info/github.com/nexotiva/nexotarget)
[![Codecov](https://codecov.io/gh/nexotiva/nexotarget/branch/main/graph/badge.svg)](https://app.codecov.io/gh/nexotiva/nexotarget)
[![SonarQube Quality Gate](https://sonarqube.us/api/project_badges/measure?project=nexotiva_nexotarget&metric=alert_status)](https://sonarqube.us/dashboard?id=nexotiva_nexotarget&branch=main)

[Quickstart](#quickstart) · [How it works](#how-it-works) · [Integrations](#integrations) · [Our story](docs/STORY.md) · [Documentation](docs/README.md)

An open-source project by [Nexotiva](https://nexotiva.com.br).

</div>

### Public alpha published

The four public alpha packages were published from the authorized `main` candidate as version `0.1.0-alpha.1`. They are available through the explicit `alpha` dist-tag, with npm integrity metadata and Sigstore provenance:

- [CLI](https://www.npmjs.com/package/@nexotiva/nexotarget-cli)
- [SDK](https://www.npmjs.com/package/@nexotiva/nexotarget-sdk)
- [Core](https://www.npmjs.com/package/@nexotiva/nexotarget-core)
- [Schemas](https://www.npmjs.com/package/@nexotiva/nexotarget-schemas)

The release workflow is now OIDC-only and prepared for npm Trusted Publishing through the protected `npm-release` environment. The four Trusted Publisher entries still require maintainer configuration. The alpha remains an early, non-production release. Registry cleanup of the earlier `0.0.0-stage` placeholder and the accidental `latest` pointer is documented in the release policy.


## v0.1.0-alpha.2 preparation

The next public Alpha candidate updates all four packages to `0.1.0-alpha.2`. It corrects SonarQube `javascript:S8786` in `scripts/release-dry-run.mjs` with bounded ordered output checks, adds focused regressions and derives release tarball names from the reviewed `RELEASE_VERSION` artifact. The published `0.1.0-alpha.1` remains immutable.

Validation remains on `dev` only. The release workflow preserves the protected `npm-release` environment, job-scoped OIDC, npm provenance, SHA-256 verification and the explicit `alpha` dist-tag. It does not move or remove `latest` automatically. No alpha.2 publication, tag, GitHub Release, token, secret, bypass or merge to `main` is part of this preparation.

---

## The right action. The wrong destination.

An AI agent can generate a valid database migration. A developer can review it. A CI workflow can be ready to run it.

But what if the connection points to the wrong database?

NexoTarget helps answer a question that is easy to overlook:

**Is the destination of this operation really the one we intended?**

| Intended destination | Actual destination | Advisory decision |
| :--- | :--- | :--- |
| Staging | Matching staging | `ALLOW / POLICY_MATCH` |
| Staging | Different enrolled destination | `DENY / TARGET_MISMATCH` |

NexoTarget compares the intended operation with independently enrolled resource identity, trusted policy and fresh evidence. A database name or an environment label alone is not proof of identity.

> **Public alpha, not intended for production.** The source candidate passed automated validation across Linux, macOS and Windows. The published packages are available through the explicit `alpha` dist-tag. Use disposable or synthetic resources and review the documented limitations.

## Quickstart

### Public package candidate

Install the public alpha explicitly from the `alpha` dist-tag. The CLI and SDK are the supported entry points; the core and schemas packages are lower-level integration dependencies.

Install the CLI:

```sh
npm install --global @nexotiva/nexotarget-cli@alpha
```

For the SDK:

```sh
npm install @nexotiva/nexotarget-sdk@alpha
```

Try the synthetic offline demo. No database, API key, AI account or cloud service is required.

**Prerequisites:** Git, Node.js 24 or 26 and pnpm 10.24.0.

```sh
git clone https://github.com/nexotiva/nexotarget.git
cd nexotarget
git switch main
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm --silent cli demo
```

Expected output:

```text
NEXOTARGET — synthetic offline demonstration
Matching staging: ALLOW / POLICY_MATCH
Wrong destination: DENY / TARGET_MISMATCH
No real resources or credentials used. No operation executed.
```

Run `pnpm cli doctor` for read-only diagnostics, or `pnpm --silent cli demo --format json` for the machine-readable result. Use a reviewed immutable commit when evaluating or integrating the source.

[Full quickstart →](docs/getting-started/quickstart.md)

## How it works

```mermaid
flowchart TD
    A["Intended operation"] --> D["Verify target"]
    B["Actual resource identity"] --> D
    C["Trusted policy and fresh evidence"] --> D
    D --> E["Advisory decision and reason"]
```

The advisory decision is intentionally separate from execution. An `ALLOW` is **not** permission to execute.

For one supported typed operation, an independent operator can use the separate protected worker. It requires a signed approval, verifies the enrolled destination within the transaction and prevents replay through a durable approval ledger. If the outcome is uncertain, it stops and requires independent reconciliation rather than retrying.

[Understand the trust boundaries →](docs/security/trust-boundaries.md)

## Integrations

| Interface | What it does | Get started |
| :--- | :--- | :--- |
| **CLI and SDK** | Diagnose prerequisites and verify read-only PostgreSQL/Neon identities | [CLI guide](docs/getting-started/cli.md) · [API](docs/architecture/api.md) |
| **GitHub Actions** | Advisory preflight for trusted, protected CI workflows | [Action guide](docs/getting-started/github-action.md) |
| **Claude Code** | Cooperative native HTTP hook for scoped typed calls; ask or deny | [Hook guide](docs/getting-started/claude-code.md) |
| **Protected run** | Execute one independently approved empty sandbox table operation through a separate trusted worker | [Operator guide](docs/getting-started/protected-run.md) |

**Available scope:** PostgreSQL, Neon and supplementary Git context. The Claude hook does not ship an external MCP adapter. General SQL execution, deployment execution, production enforcement and public package distribution are outside the current scope.

## Built with evidence

[![CI workflow on main](https://github.com/nexotiva/nexotarget/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nexotiva/nexotarget/actions/workflows/ci.yml?query=branch%3Amain)
[![CI workflow on dev](https://github.com/nexotiva/nexotarget/actions/workflows/ci.yml/badge.svg?branch=dev&event=push)](https://github.com/nexotiva/nexotarget/actions/workflows/ci.yml?query=branch%3Adev)
[![CodeQL workflow on dev](https://github.com/nexotiva/nexotarget/actions/workflows/codeql.yml/badge.svg?branch=dev&event=push)](https://github.com/nexotiva/nexotarget/actions/workflows/codeql.yml?query=branch%3Adev)
[![REUSE lint workflow on dev](https://github.com/nexotiva/nexotarget/actions/workflows/reuse.yml/badge.svg?branch=dev&event=push)](https://github.com/nexotiva/nexotarget/actions/workflows/reuse.yml?query=branch%3Adev)

| **283** | **6/6** | **98.67%** |
| :---: | :---: | :---: |
| Tests/checks passed | Compatibility jobs passed | Native line coverage (24 sources) |

**Quality Gate: Passed · Codecov Patch: Success · CodeQL execution: Success**

The validated Phase 05 revision [`ca8c86f`](https://github.com/nexotiva/nexotarget/commit/ca8c86fb2513b7e85a28c7a15057141487ab7e7c) passed the complete Linux, Windows and macOS matrix on Node 24 and 26. Native coverage of the measured sources is 98.67% lines, 89.35% branches and 93.89% functions. Package-only line coverage is 98.33%. The dependency audit reported no known vulnerabilities.

[CI results](https://github.com/nexotiva/nexotarget/actions/runs/52079246335) · [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/52079246407) · [Codecov commit](https://app.codecov.io/gh/nexotiva/nexotarget/commit/ca8c86fb2513b7e85a28c7a15057141487ab7e7c) · [SonarQube Quality Gate](https://github.com/nexotiva/nexotarget/actions/runs/52079246335/job/161032000936)

The Codecov Patch correction preserves the fixed system Git executable paths, restricted environment and validated LCOV. Official REUSE 3.3 lint previously passed on the first Phase 05 candidate; the live REUSE and OpenSSF badges reflect their respective program records. See [validation history](docs/validation/evidence.md), [recognition](docs/security/recognition.md), [coverage scope](docs/security/quality-services.md) and [Scorecard assessment](docs/security/scorecard-assessment.md).

Results are revision-specific, not whole-repository statement coverage, a security certification or a guarantee of production safety. Codecov/SonarQube calculate coverage separately. The main-branch SonarQube Quality Gate is now confirmed as passed on the validated merge revision. The recurring internal UTF-8 diagnostic remains documented as a separate analyzer issue; the scanner reported 58/58 JavaScript/TypeScript files processed, but analysis integrity remains under review. The [Phase 04 alert audit](docs/security/phase-04-alert-audit.md) records five individually justified false-positive dispositions and zero open alerts reported in the two branch filters; this is not a zero-vulnerability claim. The Linux smoke and existing cross-platform evidence have been accepted by the maintainer.

## Why we built NexoTarget

### Public Alpha release preparation

The proposed `v0.1.0-alpha.1` is still unpublished. The release dry-run validates real npm shims through a non-shell Windows command path, uses an isolated temporary npm configuration, and exercises the four package tarballs outside the workspace. Native Windows/macOS installation evidence is accepted only from the release-candidate compatibility jobs; local simulation is labeled separately. Publication requires a reviewer-protected `npm-release` environment and a separately authorized exact `main` commit. Because npm cannot create Trusted Publisher entries before a package exists, the workflow has a disabled-by-default temporary bootstrap mode documented in the [release policy](docs/release-policy.md); no token has been created, and the final state must be OIDC-only.

We believe that as software becomes more capable of taking action, verifying **where** that action will happen should become a first-class part of the developer experience.

NexoTarget started within Nexotiva Open Source as an effort to turn that idea into something useful, inspectable and testable.

Not a general-purpose firewall. Not another agent framework. A focused project built around the moment before an operation.

[Read our story →](docs/STORY.md)

## Explore and contribute

| Learn | Participate |
| :--- | :--- |
| [Documentation index](docs/README.md) | [Contribution guide](CONTRIBUTING.md) |
| [Architecture and contracts](docs/architecture/contracts.md) | [Report an issue or share an idea](https://github.com/nexotiva/nexotarget/issues/new/choose) |
| [Current status](PROJECT_STATUS.md) · [Roadmap](ROADMAP.md) | [Governance](GOVERNANCE.md) |
| [Decisions](DECISIONS.md) · [Changelog](CHANGELOG.md) | [Official adoption badges](docs/getting-started/badges.md) |

Contributions, feedback and reproducible examples are welcome. Please report vulnerabilities privately through the [security policy](SECURITY.md). Development uses `dev`; validated changes enter `main` through the required integration gate. Use frozen dependencies and the [CI policy](docs/architecture/ci.md).

---

<div align="center">

**Build with intent. Verify with evidence.**

[Nexotiva](https://nexotiva.com.br) · [Our story](docs/STORY.md) · [Apache-2.0 License](LICENSE)

</div>
