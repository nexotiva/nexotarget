# Quickstart — advisory foundation

NexoTarget's current source is an experimental library, not a released CLI, a resource resolver or an enforcement service. Only run these examples with synthetic data.

## Prerequisites and installation
Install Git, Node.js 24 or 26 LTS, and pnpm 10.24.0 from their official sources. No AI account, provider account, database, secret or paid service is needed. Use an ordinary unprivileged account.

```sh
git clone https://github.com/nexotiva/nexotarget.git
cd nexotarget
git switch main
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm demo
```

The demo uses the internal SDK check() with a local synthetic request, policy, grant, clock and evidence. It compares staging with a second fake production identity. Expect two JSON results: matching -> ALLOW/POLICY_MATCH; mismatch -> DENY/TARGET_MISMATCH. Both contain enforcement=false, executionPermitted=false and operationExecuted=false. A failed assertion causes the demo to exit unsuccessfully; it never connects to a database. The result exitCode field is not the demo process exit code.

Read the [example source](../../examples/wrong-database.mjs) and [synthetic fixtures](../../tests/fixtures.mjs). See the [interface reference](../architecture/api.md) for every input/output.

## Verify a checkout
Run pnpm check (build and tests), or for coverage run pnpm build followed by pnpm test:coverage instead of running the same suite twice. For schema generation use pnpm schema. Check out an identified commit for reproducibility; main is a moving branch, not an immutable release. Report non-security problems in [Issues](https://github.com/nexotiva/nexotarget/issues/new/choose) and vulnerabilities privately as described in [SECURITY.md](../../SECURITY.md).

## Safe use and troubleshooting
- Do not supply real credentials, connection strings, customer data or an agent-generated trusted context.
- Never use a result as permission to execute SQL or a shell command. Mode=enforce changes decision exit semantics only.
- An install error should be resolved using the supported Node/pnpm versions and the committed lockfile. Do not bypass frozen installs or enable dependency scripts to force a build.
- If the example fails, record the commit, runtime and sanitized error. Do not attempt a live test to reproduce it.
- No public npm package, authenticated adapter or controlled executor exists at this milestone.

For the optional real Neon lab, see [Phase 02](phase02-lab.md). The built-in JavaScript driver requires no local PostgreSQL or administrator privileges. The offline synthetic demo remains available without any account or API key.
