# NexoTarget

**Verify before you execute.**

Execution target verification for developers, AI agents and automation.

> **Pre-alpha:** only the decision model and contracts exist. No adapter, CLI, protected executor, package or release is available. Do not rely on this code to protect real infrastructure.

NexoTarget compares operator-authorized intent with a resolved resource identity, trusted policy and evidence. Even an ALLOW from the current decision engine is advisory: it does not authorize execution.

The first planned demonstration is a reviewed PostgreSQL migration intended for staging with a connection pointing to production. A future isolated executor must reject the mismatch without writing to either database.

## Development

Use Node.js 24 or 26 and pnpm 10.24.0. The bootstrap branch does not yet have a reviewed lockfile; dependency resolution must be reviewed before merge.

```sh
pnpm install --no-frozen-lockfile --ignore-scripts
pnpm check
pnpm schema
```

Development takes place on `dev`; validated changes enter `main` by pull request. Do not create feature branches in this repository.

See [roadmap](ROADMAP.md), [status](PROJECT_STATUS.md), [security boundaries](docs/security/trust-boundaries.md), [contribution guide](CONTRIBUTING.md) and [security policy](SECURITY.md).

Apache-2.0. Open source by [Nexotiva](https://nexotiva.com.br).
