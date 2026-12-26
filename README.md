# NexoTarget

[![NexoTarget pre-alpha](assets/badges/nexotarget-pre-alpha.svg)](docs/getting-started/quickstart.md)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18723/badge)](https://www.bestpractices.dev/projects/18723)
[![OSPS Baseline](https://www.bestpractices.dev/projects/18723/baseline)](https://www.bestpractices.dev/projects/18723)

**Verify before you execute.**

Execution target verification for developers, AI agents and automation. NexoTarget compares the intended destination of an operation with independently enrolled resource identity, trusted policy and fresh evidence before an operation is performed.

A familiar example: a reviewed database migration is intended for staging, but the configured connection resolves to a different database. NexoTarget can refuse the mismatch. Its separate protected executor supports one independently approved typed sandbox operation; advisory checks alone never authorize or perform a write.

> **Pre-alpha source preview.** The final development candidate has passed CI on Linux, macOS and Windows with Node.js 24 and 26. See [current acceptance status](PROJECT_STATUS.md). No public package, release, production-readiness or universal protection claim.

## Get started in minutes

Install Git, Node.js 24 or 26 and pnpm 10.24.0. No database, API key, cloud account or paid service is required for the offline demo.

```sh
git clone https://github.com/nexotiva/nexotarget.git
cd nexotarget
git switch dev
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm cli doctor
pnpm cli demo
```

Use a reviewed full commit SHA for reproducibility. The default-branch integration status is recorded in [PROJECT_STATUS.md](PROJECT_STATUS.md). Doctor reports prerequisites without changing resources. Demo uses synthetic identities:

| Intended target | Resolved target | Advisory decision |
| --- | --- | --- |
| Staging | Matching staging | ALLOW / POLICY_MATCH |
| Staging | Wrong destination | DENY / TARGET_MISMATCH |

Neither result executes an operation. Machine-readable output: `pnpm --silent cli demo --format json`.

## Choose your integration

| Interface | Purpose | Guide |
| --- | --- | --- |
| CLI / SDK | Offline diagnostics and optional read-only PostgreSQL/Neon verification | [CLI](docs/getting-started/cli.md) · [API](docs/architecture/api.md) |
| GitHub Action | Advisory preflight in trusted protected CI | [Action](docs/getting-started/github-action.md) |
| Claude Code | Cooperative scoped HTTP hook; ask or deny | [Claude Code](docs/getting-started/claude-code.md) |
| Protected run | One reviewed empty sandbox table, signed approval, independent operator, transaction and replay ledger | [Protected run](docs/getting-started/protected-run.md) |

```text
Request -> trusted policy + enrolled identity + fresh evidence -> advisory result
Independent signed approval -> trusted operator -> protected worker -> scoped outcome
```

**Trust boundary:** an advisory ALLOW is not permission to execute. The protected worker is a separate, operator-owned process; it is not a general shell/SQL runner. No automatic approvals, agent-visible writer credentials, production targets, default telemetry or mandatory hosted service. See [trust boundaries](docs/security/trust-boundaries.md).

## Documentation

Start with the [documentation index](docs/README.md) or [quickstart](docs/getting-started/quickstart.md).

- [Architecture and contracts](docs/architecture/contracts.md), [reason codes and API](docs/architecture/api.md), [resolvers](docs/architecture/resolvers.md).
- [Current status](PROJECT_STATUS.md), [roadmap](ROADMAP.md), [decisions](DECISIONS.md), [changelog](CHANGELOG.md), [validation evidence](docs/validation/evidence.md).
- [Security policy](SECURITY.md), [recognition and supply chain](docs/security/recognition.md), [release policy](docs/release-policy.md).
- [Official badges](docs/getting-started/badges.md): static pre-alpha and actual-adoption marks. They are informational, not certificates.

## Development and contributions

```sh
pnpm check
pnpm schema
```

Use frozen dependencies, supported runtimes, `dev` for development and a validated pull request to `main`. Contributors work in forks and target `dev`; upstream has only those two branches. Read [CONTRIBUTING.md](CONTRIBUTING.md), [GOVERNANCE.md](GOVERNANCE.md) and [CI policy](docs/architecture/ci.md). Report security issues privately via [SECURITY.md](SECURITY.md); use [Issues](https://github.com/nexotiva/nexotarget/issues/new/choose) for other feedback.

Apache-2.0. Open source by [Nexotiva](https://nexotiva.com.br).
