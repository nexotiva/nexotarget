# Phase 02 — Disposable target verification lab

This is an internal developer smoke test, not the public CLI or a protected executor. It reads only fixed database metadata and returns advisory decisions. Do not use any Nexotiva customer, production, shared, or billing-critical resource. No package publication is authorized.

## What is automated

The upstream CI primary job creates two independent loopback-only PostgreSQL clusters with separate TLS trust roots, randomly generated disposable passwords, metadata-only probe roles and a sentinel table. It tests matching and mismatched destinations, wrong CA, mismatched instance/database identifiers, and verifies the sentinel is unchanged. It also tests supplementary Git context using a temporary repository. The shared Vitest/Node coverage cases cover failure, ambiguity, expiry, cancellation, registry and mocked Neon API evidence. CI results must be reviewed; a prepared test is not a passed test.

## Manual checklist: live Neon

Only the isolated Neon lab and its credentials require operator input. Do not copy an existing production branch. A new project may incur usage or consume a free project slot; review your plan before creating it.

1. In the Neon console create a separate disposable project, for example NexoTarget Lab. Create two empty branches from the lab, with distinct direct read/write compute endpoints. Keep both free of real application data. The second will be given the fictional label production by the smoke test.
2. Create a separate least-privileged login role (not the project owner) on each branch. Grant only CONNECT to the chosen empty database; do not grant table writes, schema creation, owner roles or superuser-equivalent permissions. Do not use inherited privileged roles. A connection may wake a suspended disposable compute.
3. Create a project-scoped Neon API key for this lab only; prefer read-only if the console offers it. The resolver uses only GET; a project-scoped key itself can have broader rights. Keep the key outside agents, logs, the repository and shared CI. Revoke it when the lab is finished.
4. From the console/API, record the immutable project ID, branch IDs, direct endpoint IDs and exact direct hostnames (no -pooler, no alias). List databases using GET https://console.neon.tech/api/v2/projects/{project_id}/branches/{branch_id}/databases. Record the numeric provider database ID for each database. The Neon API ID is not assumed to equal a PostgreSQL OID.
5. Independently enroll the PostgreSQL OID of each empty database using a trusted administrative session in the lab:

```sql
SELECT oid::text FROM pg_catalog.pg_database
WHERE datname = pg_catalog.current_database();
```

   This is a one-time operator enrollment, not an agent-supplied assertion. The SDK compares the live session to this value as well as the provider metadata. Do not enroll from an unverified connection.
6. Install PostgreSQL client/libpq 16 or newer from a trusted distribution, with SCRAM channel binding support. Find its absolute psql executable path. Use an operator-controlled system/public CA bundle file for Neon (on Windows provide the bundle explicitly). Calculate its SHA-256 using your OS tool, for example `sha256sum /absolute/path/to/ca-bundle.pem` or PowerShell `Get-FileHash -Algorithm SHA256 <path>`. Copy the lowercase digest. Do not disable hostname or certificate verification.
7. Copy `examples/phase02.targets.example.json` to `nexotarget.local.json` and replace every placeholder. The first entry is the intended target, the second is the wrong target. Copy `.env.example` to `.env.phase02` and fill the path, the two disposable passwords and the lab project API key. Set NEXOTARGET_DISPOSABLE_ONLY=YES only after verifying that these are disposable resources. Both local files are ignored. On Windows, escape backslashes in JSON or use forward slashes.
8. On a trusted workstation, at the repository root:

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
node --env-file=.env.phase02 examples/phase02-live.mjs
```

Expected: matchingTarget.decision=ALLOW, wrongTarget.decision=DENY, wrongTarget.reasonCode=TARGET_MISMATCH, and enforcement, executionPermitted and operationExecuted are false for both. A technical failure produces a nonzero exit status. Share only the sanitized JSON output and whether each test passed, never passwords or API keys.

9. Revoke the lab API key and dispose of the lab resources when no longer needed. Delete local secret files safely. Do not delete any existing shared or production resource.

## Optional local PostgreSQL

The CI fixtures already exercise the native PostgreSQL probe if the job succeeds. For a separate local test, replace the two Neon registrations with provider=postgresql records containing authorityId, endpointId, systemIdentifier, databaseOid, a dedicated per-cluster CA file and its digest. Remove projectId, branchId and providerDatabaseId. Use two independently initialized direct clusters, not replicas or physical clones. Grant EXECUTE on pg_catalog.pg_control_system() to the metadata-only role in the disposable database; do not grant broader administrative roles. Enroll the system identifier independently using `SELECT system_identifier::text FROM pg_catalog.pg_control_system();` and the database OID as above. TLS must verify the exact host, the CA must be dedicated to that instance, SCRAM must support channel binding, and the server-side session must report TLS and not be in recovery. A clone retaining the same identity or certificate must be re-enrolled under a new independently established identity; the resolver rejects known ambiguous registrations.

## Trust and limitations

The operator must own the registry, credentials, executable paths, CA roots, network allowlist and process environment. Neither an agent nor a requester can supply a connection string, registry, credential callback, command, SQL or clock. This in-process API is not a sandbox: a malicious process with access to the operator's trust material can bypass it. The native metadata transport invokes an absolute trusted psql binary with fixed arguments and a fixed read-only transaction, without a shell. Passwords are written only to a temporary private pgpass file and cleaned up after the probe; use an isolated operating-system account and filesystem (especially Windows ACLs). Never run the process alongside untrusted same-user code. Metadata probing closes the connection. Neon verifies provider metadata before and after the probe, the direct TLS host and the enrolled database OID; this is not a guarantee of immutable provider routing or same-session execution. No pooled endpoints, proxy aliases, PostgreSQL replicas or arbitrary SQL are supported. Later Phase 03 must establish independent artifact approval, pinned-session revalidation and enforceable execution.
