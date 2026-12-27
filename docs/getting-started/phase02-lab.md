# Phase 02 — Disposable target verification lab

This is an operator-only, pre-alpha read-only smoke test, not a public CLI or protected executor. Never use production, shared, customer or billing-critical resources. Only free-tier resources are authorized; check remaining quota and suspend the lab computes after use. No external PostgreSQL installation, psql, administrator access or additional paid service is required.

## Automated lab (no PostgreSQL installation)

Prerequisites: Node.js 24 or 26, pnpm 10.24.0, the dev branch with its committed lockfile, two independently enrolled disposable Neon branches, and a project-scoped management key stored in an ignored local environment file as NEXOTARGET_NEON_API_KEY.

1. Use a new, isolated free-tier Neon project with branches named lab-stage and lab-other, a database named nexotarget_lab and a restricted probe role named nexotarget_probe in each. Use independent direct read/write endpoints. Do not use the owner role. Reuse the existing disposable lab if already provisioned.
2. Independently record the project ID, branch IDs, exact endpoint IDs and direct hosts, numeric provider DB IDs (via the official database-list API) and database OIDs (via an independently trusted session in each lab). The DB provider ID is not the PostgreSQL OID. For OID enrollment use `SELECT oid::text FROM pg_catalog.pg_database WHERE datname=pg_catalog.current_database();`. Cloned branches can have the same OID, so branch/endpoint/provider DB identity is also mandatory.
3. Generate a project-scoped management key for this lab only, preferably read-only where available. Keep it local in .env.phase02 (already ignored) or an existing ignored .env file. Never print or share the key. The helper corroborates enrolled metadata against official API GET responses and can retrieve the restricted probe role password using the exact enrolled endpoint and database. If access to the password endpoint is unavailable, set NEXOTARGET_STAGE_PASSWORD and NEXOTARGET_OTHER_PASSWORD in the ignored env file using the console. Do not broaden the key to the entire organization.
4. Install frozen dependencies and build:

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
```

5. Run the repository helper with explicit enrolled identifiers (replace the placeholders with your independent values). The tuple is branchId:endpointId:directHost:providerDatabaseId:databaseOid. Use the actual local env filename:

```sh
node --env-file=.env.phase02 examples/phase02-lab-setup.mjs --run-disposable-lab --project PROJECT_ID --stage BRANCH_ID:ENDPOINT_ID:HOST:PROVIDER_DB_ID:DB_OID --other BRANCH_ID:ENDPOINT_ID:HOST:PROVIDER_DB_ID:DB_OID
```

The helper uses Node's bundled public CA roots, makes a temporary public CA file for the pinned registry and cleans it up. Secrets stay in process memory. It never uses arbitrary URLs or follows redirects, prints only sanitized decision output, and never creates or mutates database resources. Expected: matchingTarget.decision=ALLOW, wrongTarget.decision=DENY, wrongTarget.reasonCode=TARGET_MISMATCH, enforcement/executionPermitted/operationExecuted=false for both. Share only sanitized decisions. If the test fails, inspect the enrollment and permissions without disabling TLS or strict SCRAM. A connection may wake the disposable compute; check your free quota first. Revoke the lab key when no longer needed.

## Manual alternative

For a different lab, use the existing `examples/phase02.targets.example.json` template copied into ignored `nexotarget.local.json`, plus local probe passwords and key in `.env.phase02`. Populate all independently enrolled identifiers, a trusted absolute CA bundle path and its SHA-256 digest. The first entry is the expected target and the second is the intentionally mismatched target (fictional production label only). Set NEXOTARGET_DISPOSABLE_ONLY=YES only after verifying both are disposable. Run `node --env-file=.env.phase02 examples/phase02-live.mjs`. No NEXOTARGET_PSQL variable is needed.

## Standalone PostgreSQL and CI

The same built-in driver supports standalone PostgreSQL. Use independent direct clusters, a dedicated trust root for each, independently enrolled system ID and database OID, and an operator-controlled least-privileged probe role with EXECUTE on pg_catalog.pg_control_system(). Reject physical clones that retain shared trust identities, aliases, replicas, pooled endpoints, invalid TLS and unbound authentication. The CI primary Ubuntu job provisions two disposable local clusters using runner-installed server tools, then the SDK connects with the JavaScript driver. Only CI fixture provisioning needs PostgreSQL tools; no local server or client installation is required for ordinary application use or the Neon lab.

## Trust boundary

The independent operator owns the registry, credentials, CA roots, network allowlist and process environment. The agent cannot choose network destinations, trust material, SQL or credentials. All database probes use a direct authenticated connection, verified TLS >= 1.2, required SCRAM channel binding and fixed read-only metadata transaction rolled back before closing the session. Provider metadata is corroborated before and after the live probe. This is not a sandbox against a malicious same-user process, and the later execution is not protected by the closed metadata session. See [resolver design](../architecture/resolvers.md) and [Phase 02 specification](../phase-02-specification.md).
