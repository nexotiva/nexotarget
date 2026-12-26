# NexoTarget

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

See [roadmap](ROADMAP.md), [status](PROJECT_STATUS.md), [security boundaries](docs/security/trust-boundaries.md), [contribution guide](CONTRIBUTING.md) [security policy](SECURITY.md) and [open source recognition plan](docs/security/recognition.md).

Apache-2.0. Open source by [Nexotiva](https://nexotiva.com.br).

### CI policy

Routine code changes run one Linux / Node 24 validation. The `dev` push is the single source of CI for upstream changes; PRs into `main` and pushes to `main` do not duplicate the same suite. External PRs into `dev` receive their own validation. Markdown-only changes do not trigger the suite. Full Node 24/26 and Linux/macOS/Windows coverage is required at milestones, runtime or dependency changes, and before the first foundation merge; request it with `[ci full]` in a trusted `dev` commit or the manual compatibility input when available. See [CI policy](docs/architecture/ci.md).
