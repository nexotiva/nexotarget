# Phase 02 — Operator-side target resolvers

## Contract and architecture

No schema-version change. `createTargetResolver(registrations, credentialReader, ports, options)` creates an immutable registry snapshot. `resolve(actualHandle, signal?)` returns the existing Evidence union (verified, conflict, unavailable or unverified). Unknown handles fail before credential or network access. Actual handle is supplied independently by the trusted operator integration representing the configured connection, not inferred from the requested environment. `checkResolved(request, operatorContext, resolver, actualHandle, signal?)` preflights the request, grant and policy, resolves the actual target, rechecks freshness and evaluates the unchanged pure decision engine. The result is advisory only. The operator must authenticate the caller and provide policy/grant outside agent input.

| Source | Independent binding | Canonical identity |
|---|---|---|
| PostgreSQL | Operator-owned dedicated CA bytes pinned by SHA-256, exact direct host/port, SCRAM channel binding, TLS session, fixed read-only metadata, independently enrolled system ID and DB OID | authorityId / pg-systemIdentifier / endpointId / oid-databaseOid |
| Neon | Fixed HTTPS API origin and project-scoped credentials; endpoint/project/branch/DB record and exact direct TLS host; independently enrolled live DB OID; provider snapshot checked twice | projectId / branchId / endpointId / db-providerDatabaseId |
| Git | Trusted absolute Git binary and isolated local repository; read-only metadata, branch/HEAD/dirty state; reject external filter configs | Supplementary only; not included in trusted database identity |

Both database probes use a fixed `BEGIN READ ONLY` metadata SELECT and ROLLBACK; no SQL or shell command supplied by the requester is accepted. Use native libpq/psql 16+ for the internal lab preview; no new npm dependencies or changes to the canonical Zod contract. An operator-owned adapter interface is available for later native driver integration. The process is bounded by an overall cancellation/deadline, PostgreSQL statement/connect timeouts, bounded output, and short-lived evidence (maximum 30 seconds, issued before network work). All failures return sanitized evidence states. API requests use HTTPS GET, a fixed host, no redirects, bounded response bodies and no raw errors. CA file bytes are verified and copied to an isolated temporary directory; a private temporary pgpass file is used, not password command-line arguments.

## Threat model and limits

- Agent-controlled host, URL, registry, credentials, SQL, Git paths or trust state are outside the API's authority. An integration exposing these operator inputs to an agent is unsafe.
- PostgreSQL system IDs and OIDs can be cloned or reused. Dedicated trust roots and independent operator enrollment are required; registry conflicts are rejected. No replica support; certificate/CA re-use across clones invalidates the trust assumption. Physical clones are not automatically distinguishable when the operator reuses their trust roots. Re-enroll after topology changes.
- Neon DB API IDs are separate from PostgreSQL OIDs. Matching API IDs, exact direct endpoint TLS hostname and the enrolled OID are all required. Endpoint, branch or database changes between provider snapshots deny. Provider routing, CA trust, platform/API access and enrollment are trust dependencies, not proofs against a compromised provider.
- No pooled endpoints, custom host aliases, caller connection strings, unsafe TLS overrides, arbitrary execution, telemetry or production tests. Git is supplementary; repository configuration and working tree must be isolated from untrusted modification during the read, and Git status ignores submodule changes.
- Temporary secret files require OS isolation and reliable cleanup; a crash can leave files and an operator should clean them. Windows ACLs require special care.
- There is no same-session execution protection in Phase 02: a metadata session is closed before a decision is returned. Even ALLOW never authorizes or executes the migration. Phase 03 must use a same-session executor and an independently authenticated review/authorization mechanism.

References: [PostgreSQL connection verification](https://www.postgresql.org/docs/current/libpq-connect.html), [Neon secure connections](https://neon.com/docs/connect/connect-securely), [Neon compute details](https://neon.com/docs/reference/api/endpoints/get-project-endpoint), [Neon database listing](https://neon.com/docs/reference/api/branches/list-project-branch-databases).

See [disposable lab](../getting-started/phase02-lab.md) and [Phase 02 specification](../phase-02-specification.md). All live checks require actual CI or operator results; mock cases alone do not establish deployment readiness.
