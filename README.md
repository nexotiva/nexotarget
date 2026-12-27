<div align="center">

# NexoTarget

### Verify before you execute.

Execution target verification for developers, AI agents and automation.

[![NexoTarget pre-alpha](assets/badges/nexotarget-pre-alpha.svg)](PROJECT_STATUS.md)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18723/badge)](https://www.bestpractices.dev/projects/18723)
[![OSPS Baseline](https://www.bestpractices.dev/projects/18723/baseline)](https://www.bestpractices.dev/projects/18723)
[![REUSE status](https://api.reuse.software/badge/github.com/nexotiva/nexotarget)](https://api.reuse.software/info/github.com/nexotiva/nexotarget)
[![Codecov](https://codecov.io/gh/nexotiva/nexotarget/branch/main/graph/badge.svg)](https://app.codecov.io/gh/nexotiva/nexotarget)

[Quickstart](#quickstart) · [How it works](#how-it-works) · [Integrations](#integrations) · [Our story](docs/STORY.md) · [Documentation](docs/README.md)

An open-source project by [Nexotiva](https://nexotiva.com.br).

</div>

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

> **Pre-alpha source preview.** The MVP development candidate passed automated validation across Linux, macOS and Windows. Final maintainer acceptance is tracked in the [project status](PROJECT_STATUS.md). No npm package or public release is available yet. Not intended for production.

## Quickstart

Try the synthetic offline demo. No database, API key, AI account or cloud service is required.

**Prerequisites:** Git, Node.js 24 or 26 and pnpm 10.24.0.

```sh
git clone https://github.com/nexotiva/nexotarget.git
cd nexotarget
git switch dev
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

[![CI workflow on dev](https://github.com/nexotiva/nexotarget/actions/workflows/ci.yml/badge.svg?branch=dev&event=push)](https://github.com/nexotiva/nexotarget/actions/workflows/ci.yml?query=branch%3Adev)
[![CodeQL workflow on dev](https://github.com/nexotiva/nexotarget/actions/workflows/codeql.yml/badge.svg?branch=dev&event=push)](https://github.com/nexotiva/nexotarget/actions/workflows/codeql.yml?query=branch%3Adev)
[![REUSE lint workflow on dev](https://github.com/nexotiva/nexotarget/actions/workflows/reuse.yml/badge.svg?branch=dev&event=push)](https://github.com/nexotiva/nexotarget/actions/workflows/reuse.yml?query=branch%3Adev)

These live workflow indicators refer to the latest relevant push runs on `dev`; they are not a security certification or a claim of zero open alerts. The integrated source evidence is linked below.

| **253** | **6/6** | **Apache-2.0** |
| :---: | :---: | :---: |
| Tests passed in latest primary CI | Latest compatibility jobs passed | Open-source license |

The integrated Phase 04 candidate passed 221 product tests on each Node 24/26 and Linux/macOS/Windows combination, plus 15 governance tests in primary CI. The first Phase 05 hardening candidate (integrated through [PR #13](https://github.com/nexotiva/nexotarget/pull/13)) passed 225 product tests (including four groups of 736 generated inputs in total) plus 15 governance tests, disposable integration, CodeQL execution and dependency audit. Official REUSE 3.3 lint passed for 128/128 covered files. Native coverage of 17 reported compiled modules was 84.90% lines, 87.00% branches and 83.33% functions; three entrypoint/generator files were unreported. See the scoped evidence; no full-project statement coverage is claimed. The public REUSE badge above uses the maintainer-supplied official endpoint; its live result is authoritative and is separate from the recorded lint.

- [Phase 04 compatibility evidence](https://github.com/nexotiva/nexotarget/actions/runs/52008256685) · [Phase 05 primary coverage CI](https://github.com/nexotiva/nexotarget/actions/runs/52048805507)
- [Phase 05 CodeQL analysis](https://github.com/nexotiva/nexotarget/actions/runs/52048805538) · [Official REUSE lint](https://github.com/nexotiva/nexotarget/actions/runs/52048805590)
- [Validation record](docs/validation/evidence.md) and [recognition](docs/security/recognition.md)
- [Scorecard assessment and review](docs/security/scorecard-assessment.md) — measured results, limitations and improvement priorities.
- [Licensing](docs/security/licensing.md) and [adversarial testing](docs/security/adversarial-testing.md) — Phase 05 hardening and evidence.
- The second Phase 05 candidate (integrated through [PR #15](https://github.com/nexotiva/nexotarget/pull/15)) passed primary CI (236 shared product tests + 2 coverage-specific schema/integration checks + 15 governance tests). Native source-mapped coverage: 98.32% lines, 88.76% branches, 91.76% functions across all 20 tracked package TypeScript modules. All six Linux, Windows and macOS compatibility jobs passed, as did CodeQL. The isolated retry of macOS/24 passed without repeating the five successful jobs. [CI evidence](https://github.com/nexotiva/nexotarget/actions/runs/52051357646) · [coverage scope](docs/security/adversarial-testing.md). The native source metric is not statement coverage and is not directly comparable to the historical compiled-only report.

These results are revision-specific. They do not represent an independent security audit or a guarantee of production safety. The official OpenSSF badges reflect their respective program records; see the recognition document for scope and verification status.

## Why we built NexoTarget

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

Codecov received its first report via OIDC and returned a successful patch status on dev. [View the exact report](https://app.codecov.io/gh/nexotiva/nexotarget/commit/917bbc2d126af69c6c9e6cb0a8832ae4e3a3864e) · [Publication evidence](https://github.com/nexotiva/nexotarget/actions/runs/52054220532) · [Coverage service scope](docs/security/quality-services.md). The maintainer-confirmed Codecov dashboard shows **90.61%** for that dev commit. The native Node line metric remains 98.32%; the measures differ. The validated workflow merged through [PR #16](https://github.com/nexotiva/nexotarget/pull/16); the [main report](https://app.codecov.io/gh/nexotiva/nexotarget/commit/92cc765e56339c10fea7a87fe9cf68020884bba9) was subsequently published successfully in [CI 52056894259](https://github.com/nexotiva/nexotarget/actions/runs/52056894259). Its dynamic Codecov badge is linked above; the service determines the displayed percentage. SonarQube for OSS is configured administratively and the first CI-based scan on dev uploaded successfully, but its Quality Gate failed; all six local compatibility jobs and 257 registered tests/checks passed; see [quality assessment](docs/security/sonarqube-assessment.md).

**SonarQube OSS Quality Gate passed on dev.** [CI 52070299246](https://github.com/nexotiva/nexotarget/actions/runs/52070299246) passed 280 checks and all six compatibility environments; [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/52070299311) execution succeeded. Native LCOV covers 24/24 expected sources: 98.55% lines, 88.85% branches and 93.89% functions. [SonarQube scanner evidence](https://github.com/nexotiva/nexotarget/actions/runs/52070299246/job/161003537204) confirms PASSED. Codecov upload succeeded, but its separate [patch status](https://app.codecov.io/gh/nexotiva/nexotarget/commit/f1617681b63677f9aaa758284529830d9d69daf6) reports failure; review pending. The analyzer UTF-8 diagnostic, independent service metrics and main baseline remain open. [Assessment and scope](docs/security/sonarqube-assessment.md).


## Coverage validation

The native coverage driver resolves Git only from fixed system installations: /usr/bin/git on Linux/macOS and C:\\Program Files\\Git\\cmd\\git.exe on Windows. The Codecov Patch check remains enabled; coverage is measured from real source execution and validated LCOV records, without exclusions or artificial reports.
